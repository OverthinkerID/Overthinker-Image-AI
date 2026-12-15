import { prisma } from '../../db/client';
import { AppError } from '../../middleware/errorHandler';
import { safeJsonParse } from '../../utils/safeJson';
import type { ColorSwatchSpec } from '../design-engine/colorSystem.service';
import type { TypographyRoleSpec } from '../design-engine/typographySystem.service';

export type EcosystemTarget = 'OVERTHINKER_REELS' | 'AI_THUMBNAIL_STUDIO' | 'OVERTHINKER_VOICE_ENGINE' | 'OVERNOTCH';

export class EcosystemSyncService {
  /** Pilar 10 #916–919: Export project Brand Kit to Overthinker Studio Ecosystem */
  async buildEcosystemSyncPayload(workspaceId: string, projectId: string, target?: EcosystemTarget) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, workspaceId },
      include: {
        brandDnas: { include: { personality: true, typography: true }, orderBy: [{ isApproved: 'desc' }, { version: 'desc' }], take: 1 },
        colorSystems: { orderBy: [{ isActive: 'desc' }, { version: 'desc' }], take: 1 },
        typographySystems: { orderBy: [{ isActive: 'desc' }, { version: 'desc' }], take: 1 },
        _count: { select: { logos: true, mockupDocuments: true, marketingCampaigns: true, videoProjects: true } },
      },
    });

    if (!project) {
      throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found in workspace.');
    }

    const dna = project.brandDnas[0] || null;
    const palettes = project.colorSystems[0]
      ? safeJsonParse<Record<string, ColorSwatchSpec[]>>(project.colorSystems[0].palettesJson, {})
      : {};
    const swatches = Object.values(palettes).flat();
    const roles = project.typographySystems[0]
      ? safeJsonParse<Record<string, TypographyRoleSpec>>(project.typographySystems[0].rolesJson, {})
      : {};

    const brandName = dna?.brandName || project.name;
    const primaryHex = swatches.find((s) => s.group === 'primary')?.hex || '#394F29';
    const accentHex = swatches.find((s) => s.group === 'accent')?.hex || '#A7D487';
    const darkHex = swatches.find((s) => s.group === 'darkBg')?.hex || '#10120F';
    const lightHex = swatches.find((s) => s.group === 'lightBg')?.hex || '#F4F7F1';
    const headingFont = roles.heading?.fontFamily || dna?.typography?.headingFont || 'Plus Jakarta Sans';
    const bodyFont = roles.body?.fontFamily || dna?.typography?.bodyFont || 'Inter';
    const brandTone = dna?.personality?.brandTone || 'Clear, Confident, Grounded';

    const bundles = {
      OVERTHINKER_REELS: {
        schema: 'oia-to-reels-v1',
        aspectRatio: '9:16',
        brandName,
        palette: { primaryHex, accentHex, darkHex, lightHex },
        typography: { headingFont, bodyFont },
        recommendedMotionPreset: 'OIA_CRISP_EASE',
      },
      AI_THUMBNAIL_STUDIO: {
        schema: 'oia-to-thumbnail-v1',
        dimensions: '1280x720',
        threeColorPalette: [lightHex, accentHex, primaryHex],
        headlineFont: headingFont,
        brandName,
      },
      OVERTHINKER_VOICE_ENGINE: {
        schema: 'oia-to-ove-v1',
        brandName,
        tone: brandTone,
        defaultLanguage: 'id-ID',
        pronunciationGlossary: [{ term: brandName, phoneticHint: brandName }],
      },
      OVERNOTCH: {
        schema: 'oia-to-overnotch-v1',
        projectId: project.id,
        projectName: brandName,
        status: project.status,
        counts: project._count,
      },
    };

    return {
      projectId: project.id,
      brandName,
      target: target || 'ALL',
      exportedAt: new Date().toISOString(),
      payload: target ? { [target]: bundles[target] } : bundles,
    };
  }
}
