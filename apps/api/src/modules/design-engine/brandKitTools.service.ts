import { z } from 'zod';
import { prisma } from '../../db/client';
import { AppError } from '../../middleware/errorHandler';
import { safeJsonParse } from '../../utils/safeJson';
import {
  ColorSystemService,
  type ColorSwatchSpec,
  computeWcagContrast,
} from './colorSystem.service';
import {
  TypographySystemService,
  type TypographyRoleSpec,
} from './typographySystem.service';

const colorService = new ColorSystemService();
const typoService = new TypographySystemService();

const ImportBrandKitSchema = z.object({
  schema: z.literal('oia-brandkit-v1').optional(),
  colors: z
    .array(
      z.object({
        group: z.enum(['primary', 'secondary', 'accent', 'neutral', 'lightBg', 'darkBg']),
        name: z.string().min(1).default('Imported Color'),
        hex: z.string().regex(/^#[0-9A-Fa-f]{3,6}$/),
      }),
    )
    .min(1),
  typography: z
    .array(
      z.object({
        role: z.enum(['display', 'heading', 'subheading', 'body', 'caption']),
        fontFamily: z.string().min(1),
        fontSizePx: z.number().int().positive().default(16),
        fontWeight: z.number().int().positive().default(600),
        letterSpacingEm: z.number().default(0),
        lineHeight: z.number().positive().default(1.5),
      }),
    )
    .optional(),
});

export class BrandKitToolsService {
  /** Fitur 14: WCAG 2.1 Contrast Guard */
  async auditColorSystemContrast(projectId: string) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');

    const active = await prisma.colorSystem.findFirst({
      where: { projectId },
      orderBy: [{ isActive: 'desc' }, { version: 'desc' }],
    });

    if (!active) {
      return {
        projectId,
        version: 0,
        pairsChecked: 0,
        passingAA: 0,
        passingAAA: 0,
        overallStatus: 'NO_COLORS',
        matrix: [],
      };
    }

    const palettes = safeJsonParse<Record<string, ColorSwatchSpec[]>>(active.palettesJson, {});
    const allSwatches = Object.values(palettes).flat();
    const bgSwatches = [...(palettes.lightBg || []), ...(palettes.darkBg || [])];
    const backgrounds = bgSwatches.length > 0 ? bgSwatches : allSwatches.slice(0, 2);

    const matrix: Array<{
      foregroundGroup: string;
      foregroundName: string;
      foregroundHex: string;
      backgroundGroup: string;
      backgroundName: string;
      backgroundHex: string;
      contrastRatio: number;
      aaNormal: boolean;
      aaLarge: boolean;
      aaaNormal: boolean;
      recommendation: string;
    }> = [];

    for (const fg of allSwatches) {
      for (const bg of backgrounds) {
        if (fg.hex.toUpperCase() === bg.hex.toUpperCase() && fg.group === bg.group) continue;
        const check = computeWcagContrast(fg.hex, bg.hex);
        matrix.push({
          foregroundGroup: fg.group,
          foregroundName: fg.name,
          foregroundHex: check.foreground,
          backgroundGroup: bg.group,
          backgroundName: bg.name,
          backgroundHex: check.background,
          contrastRatio: check.ratio,
          aaNormal: check.aaNormal,
          aaLarge: check.aaLarge,
          aaaNormal: check.aaaNormal,
          recommendation: check.aaNormal
            ? 'Pass WCAG AA normal text'
            : check.aaLarge
              ? 'Use for large headings (>=18pt) or UI borders only'
              : 'Increase luminance separation or pair with #FFFFFF / #10120F',
        });
      }
    }

    const passingAA = matrix.filter((m) => m.aaNormal).length;
    const passingAAA = matrix.filter((m) => m.aaaNormal).length;

    return {
      projectId,
      version: active.version,
      pairsChecked: matrix.length,
      passingAA,
      passingAAA,
      overallStatus: passingAA > 0 ? 'AUDITED' : 'NEEDS_CONTRAST_TUNING',
      matrix,
    };
  }

  /** Fitur 20a: Export Brand Kit JSON */
  async exportBrandKitJson(projectId: string) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        brandDnas: { orderBy: [{ isApproved: 'desc' }, { version: 'desc' }], take: 1 },
        colorSystems: { orderBy: [{ isActive: 'desc' }, { version: 'desc' }], take: 1 },
        typographySystems: { orderBy: [{ isActive: 'desc' }, { version: 'desc' }], take: 1 },
        _count: { select: { graphicElements: true, logoVariations: true, designDocuments: true } },
      },
    });
    if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');

    const dna = project.brandDnas[0] || null;
    const activeColor = project.colorSystems[0] || null;
    const activeTypo = project.typographySystems[0] || null;

    const palettes = activeColor
      ? safeJsonParse<Record<string, ColorSwatchSpec[]>>(activeColor.palettesJson, {})
      : {};
    const roles = activeTypo
      ? safeJsonParse<Record<string, TypographyRoleSpec>>(activeTypo.rolesJson, {})
      : {};

    return {
      schema: 'oia-brandkit-v1',
      exportedAt: new Date().toISOString(),
      project: {
        id: project.id,
        name: project.name,
        industry: project.industry,
      },
      brandDna: dna
        ? {
            brandName: dna.brandName,
            industry: dna.industry,
            version: dna.version,
            status: dna.status,
          }
        : null,
      colors: Object.values(palettes)
        .flat()
        .map((c) => ({ group: c.group, name: c.name, hex: c.hex, cmyk: c.cmyk })),
      typography: Object.values(roles).map((t) => ({
        role: t.role,
        fontFamily: t.fontFamily,
        fontSizePx: t.fontSizePx,
        fontWeight: t.fontWeight,
        letterSpacingEm: t.letterSpacingEm,
        lineHeight: t.lineHeight,
      })),
      counts: project._count,
    };
  }

  /** Fitur 20b: Import Brand Kit JSON */
  async importBrandKitJson(projectId: string, rawPayload: unknown) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');

    const parsed = ImportBrandKitSchema.safeParse(rawPayload);
    if (!parsed.success) {
      throw new AppError(400, 'INVALID_BRAND_KIT', 'Invalid Brand Kit JSON payload.');
    }

    const data = parsed.data;
    const grouped: Record<ColorSwatchSpec['group'], Array<{ name: string; hex: string }>> = {
      primary: [],
      secondary: [],
      accent: [],
      neutral: [],
      lightBg: [],
      darkBg: [],
    };
    for (const c of data.colors) {
      grouped[c.group].push({ name: c.name, hex: c.hex });
    }

    const savedColors = await colorService.saveEditedColorSystem(projectId, grouped);

    let typographyVersion: number | null = null;
    if (data.typography && data.typography.length > 0) {
      const rolesMap: Record<string, TypographyRoleSpec> = {};
      for (const t of data.typography) {
        rolesMap[t.role] = {
          role: t.role,
          fontFamily: t.fontFamily,
          fontSizePx: t.fontSizePx,
          fontWeight: t.fontWeight,
          letterSpacingEm: t.letterSpacingEm,
          lineHeight: t.lineHeight,
          source: 'google-fonts',
          license: 'SIL Open Font License 1.1',
          available: true,
        };
      }
      const savedTypo = await typoService.saveEditedTypographySystem(projectId, rolesMap);
      typographyVersion = savedTypo.version;
    }

    return {
      projectId,
      importedColors: data.colors.length,
      importedTypography: data.typography?.length || 0,
      colorVersion: savedColors.version,
      typographyVersion,
    };
  }

  /** Pilar 2 (#111, #112, #115): 10-Step Shade Ramp, CMYK & CSS/Tailwind/Figma Token Exporter */
  async generateBrandColorTokens(projectId: string, primaryHexOverride?: string) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');

    let baseHex = '#394F29';
    if (primaryHexOverride && /^#[0-9A-Fa-f]{6}$/.test(primaryHexOverride)) {
      baseHex = primaryHexOverride.toUpperCase();
    } else {
      const active = await prisma.colorSystem.findFirst({
        where: { projectId },
        orderBy: [{ isActive: 'desc' }, { version: 'desc' }],
      });
      if (active) {
        const palettes = safeJsonParse<Record<string, ColorSwatchSpec[]>>(active.palettesJson, {});
        const firstPrimary = palettes.primary?.[0]?.hex;
        if (firstPrimary && /^#[0-9A-Fa-f]{6}$/.test(firstPrimary)) {
          baseHex = firstPrimary.toUpperCase();
        }
      }
    }

    const r = parseInt(baseHex.slice(1, 3), 16);
    const g = parseInt(baseHex.slice(3, 5), 16);
    const b = parseInt(baseHex.slice(5, 7), 16);

    const mix = (target: [number, number, number], weight: number) => {
      const nr = Math.round(r * (1 - weight) + target[0] * weight);
      const ng = Math.round(g * (1 - weight) + target[1] * weight);
      const nb = Math.round(b * (1 - weight) + target[2] * weight);
      return `#${[nr, ng, nb].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    };

    const scale: Record<string, string> = {
      '50': mix([255, 255, 255], 0.92),
      '100': mix([255, 255, 255], 0.82),
      '200': mix([255, 255, 255], 0.65),
      '300': mix([255, 255, 255], 0.45),
      '400': mix([255, 255, 255], 0.22),
      '500': baseHex,
      '600': mix([0, 0, 0], 0.16),
      '700': mix([0, 0, 0], 0.34),
      '800': mix([0, 0, 0], 0.54),
      '900': mix([0, 0, 0], 0.72),
      '950': mix([0, 0, 0], 0.85),
    };

    const rf = r / 255;
    const gf = g / 255;
    const bf = b / 255;
    const k = 1 - Math.max(rf, gf, bf);
    const cmyk =
      k >= 1
        ? { c: 0, m: 0, y: 0, k: 100 }
        : {
            c: Math.round(((1 - rf - k) / (1 - k)) * 100),
            m: Math.round(((1 - gf - k) / (1 - k)) * 100),
            y: Math.round(((1 - bf - k) / (1 - k)) * 100),
            k: Math.round(k * 100),
          };

    const cssVariables = [
      ':root {',
      ...Object.entries(scale).map(([step, hex]) => `  --brand-primary-${step}: ${hex};`),
      '}',
    ].join('\n');

    const tailwindTheme = {
      theme: {
        extend: {
          colors: {
            brand: scale,
          },
        },
      },
    };

    const figmaTokensJson = Object.fromEntries(
      Object.entries(scale).map(([step, hex]) => [
        `brand-primary-${step}`,
        { value: hex, type: 'color' },
      ]),
    );

    return {
      projectId,
      baseHex,
      cmyk,
      scale,
      cssVariables,
      tailwindTheme,
      figmaTokensJson,
    };
  }

  /** Pilar 2 (#109): Color Blindness Simulator (Protanopia, Deuteranopia, Tritanopia) */
  async simulateColorBlindness(projectId: string, customHexes?: string[]) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');

    let hexes = (customHexes || []).filter((h) => /^#[0-9A-Fa-f]{6}$/.test(h)).map((h) => h.toUpperCase());
    if (hexes.length === 0) {
      const active = await prisma.colorSystem.findFirst({
        where: { projectId },
        orderBy: [{ isActive: 'desc' }, { version: 'desc' }],
      });
      if (active) {
        const palettes = safeJsonParse<Record<string, ColorSwatchSpec[]>>(active.palettesJson, {});
        hexes = Object.values(palettes)
          .flat()
          .map((c) => c.hex.toUpperCase())
          .slice(0, 12);
      }
    }
    if (hexes.length === 0) hexes = ['#394F29', '#A7D487', '#10120F', '#F4F7F1'];

    const transformHex = (hex: string, m: number[][]): string => {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      const nr = Math.min(255, Math.max(0, Math.round(m[0][0] * r + m[0][1] * g + m[0][2] * b)));
      const ng = Math.min(255, Math.max(0, Math.round(m[1][0] * r + m[1][1] * g + m[1][2] * b)));
      const nb = Math.min(255, Math.max(0, Math.round(m[2][0] * r + m[2][1] * g + m[2][2] * b)));
      return `#${[nr, ng, nb].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    };

    const matrices = {
      protanopia: [
        [0.567, 0.433, 0.0],
        [0.558, 0.442, 0.0],
        [0.0, 0.242, 0.758],
      ],
      deuteranopia: [
        [0.625, 0.375, 0.0],
        [0.7, 0.3, 0.0],
        [0.0, 0.3, 0.7],
      ],
      tritanopia: [
        [0.95, 0.05, 0.0],
        [0.0, 0.433, 0.567],
        [0.0, 0.475, 0.525],
      ],
    };

    const simulations = hexes.map((hex) => ({
      original: hex,
      protanopia: transformHex(hex, matrices.protanopia),
      deuteranopia: transformHex(hex, matrices.deuteranopia),
      tritanopia: transformHex(hex, matrices.tritanopia),
    }));

    return {
      projectId,
      colorsEvaluated: simulations.length,
      simulations,
    };
  }

  /** Pilar 2 (#139, #149): Brand Identity Health Score (0-100) */
  async auditBrandIdentityHealth(projectId: string) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        logos: true,
        brandDnas: { orderBy: { version: 'desc' }, take: 1 },
        colorSystems: { orderBy: { version: 'desc' }, take: 1 },
        typographySystems: { orderBy: { version: 'desc' }, take: 1 },
        brandGuidelines: { orderBy: { createdAt: 'desc' }, take: 1 },
        brandAssets: { where: { assetType: 'SVG' }, take: 1 },
      },
    });
    if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');

    const hasPrimaryLogo = project.logos.some((l) => l.isPrimary) || project.logos.length > 0;
    const hasSvgVector =
      project.logos.some((l) => l.mimeType === 'image/svg+xml') || project.brandAssets.length > 0;
    const hasBrandDna = project.brandDnas.length > 0;
    const hasColorSystem = project.colorSystems.length > 0;
    const hasTypography = project.typographySystems.length > 0;
    const hasGuidelines = project.brandGuidelines.length > 0;

    const checks = [
      { key: 'primaryLogo', label: 'Primary Logo Vaulted', passed: hasPrimaryLogo, weight: 20 },
      { key: 'svgVector', label: 'Vector SVG Master Available', passed: hasSvgVector, weight: 15 },
      { key: 'brandDna', label: 'Brand DNA Profiled', passed: hasBrandDna, weight: 20 },
      { key: 'colorSystem', label: 'Color System Defined', passed: hasColorSystem, weight: 15 },
      { key: 'typography', label: 'Typography Hierarchy Defined', passed: hasTypography, weight: 15 },
      { key: 'guidelines', label: 'Brand Guidelines Generated', passed: hasGuidelines, weight: 15 },
    ];

    const score = checks.reduce((sum, c) => sum + (c.passed ? c.weight : 0), 0);
    const recommendations = checks
      .filter((c) => !c.passed)
      .map((c) => `Complete "${c.label}" (+${c.weight} pts) before final Brand Guidelines export.`);

    return {
      projectId,
      score,
      grade: score >= 85 ? 'EXCELLENT' : score >= 60 ? 'GOOD' : 'NEEDS_WORK',
      checks,
      recommendations,
    };
  }
}
