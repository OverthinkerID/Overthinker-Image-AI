import archiver from 'archiver';
import sharp from 'sharp';
import { AppError } from '../../middleware/errorHandler';
import { ImageEditorService } from './imageEditor.service';

const editorService = new ImageEditorService();

export const SOCIAL_ASPECT_PRESETS = {
  IG_SQUARE: { width: 1080, height: 1080, label: 'Instagram Square (1:1)' },
  IG_PORTRAIT: { width: 1080, height: 1350, label: 'Instagram Portrait (4:5)' },
  IG_STORY: { width: 1080, height: 1920, label: 'Instagram / TikTok Story (9:16)' },
  YT_THUMBNAIL: { width: 1280, height: 720, label: 'YouTube Thumbnail (16:9)' },
  LINKEDIN_BANNER: { width: 1584, height: 396, label: 'LinkedIn Banner (4:1)' },
  X_HEADER: { width: 1500, height: 500, label: 'X / Twitter Header (3:1)' },
  WEB_HERO: { width: 1920, height: 1080, label: 'Web Hero Banner (16:9)' },
} as const;

export type SocialAspectPresetKey = keyof typeof SOCIAL_ASPECT_PRESETS;

export const COLOR_GRADE_PRESETS = [
  'OIA_OLIVE',
  'WARM_EDITORIAL',
  'CINEMATIC_DARK',
  'HIGH_CONTRAST_MONO',
  'CLEAN_STUDIO',
] as const;

export type ColorGradePresetKey = (typeof COLOR_GRADE_PRESETS)[number];

export class ImageEditorPresetsService {
  listPresets() {
    return {
      aspectPresets: SOCIAL_ASPECT_PRESETS,
      colorGrades: COLOR_GRADE_PRESETS,
    };
  }

  /** Fitur 22: Smart Crop & Social Aspect Ratio Presets */
  async applyAspectPreset(
    workspaceId: string,
    projectId: string,
    editingProjectId: string,
    params: { preset: SocialAspectPresetKey; fit?: 'cover' | 'contain'; version?: number },
  ) {
    const spec = SOCIAL_ASPECT_PRESETS[params.preset];
    if (!spec) {
      throw new AppError(400, 'INVALID_PRESET', `Unknown aspect preset "${params.preset}".`);
    }

    const { buffer } = await editorService.readVersionBuffer(
      workspaceId,
      projectId,
      editingProjectId,
      params.version,
    );

    const fitMode = params.fit === 'contain' ? 'contain' : 'cover';
    const outBuffer = await sharp(buffer)
      .resize(spec.width, spec.height, {
        fit: fitMode,
        position: sharp.strategy.attention,
        background: { r: 16, g: 18, b: 15, alpha: 1 },
      })
      .png()
      .toBuffer();

    return {
      preset: params.preset,
      label: spec.label,
      width: spec.width,
      height: spec.height,
      buffer: outBuffer,
      mimeType: 'image/png',
    };
  }

  /** Fitur 28: Brand Color Grading & LUT Presets */
  async applyBrandColorGrade(
    workspaceId: string,
    projectId: string,
    editingProjectId: string,
    params: { grade: ColorGradePresetKey; version?: number },
  ) {
    if (!COLOR_GRADE_PRESETS.includes(params.grade)) {
      throw new AppError(400, 'INVALID_GRADE', `Unknown color grade "${params.grade}".`);
    }

    const { buffer } = await editorService.readVersionBuffer(
      workspaceId,
      projectId,
      editingProjectId,
      params.version,
    );

    let pipeline = sharp(buffer);
    switch (params.grade) {
      case 'OIA_OLIVE':
        pipeline = pipeline.modulate({ saturation: 0.92, brightness: 0.98 }).tint({ r: 197, g: 221, b: 158 });
        break;
      case 'WARM_EDITORIAL':
        pipeline = pipeline.modulate({ saturation: 1.08, brightness: 1.03 }).tint({ r: 245, g: 228, b: 204 });
        break;
      case 'CINEMATIC_DARK':
        pipeline = pipeline.modulate({ saturation: 0.85, brightness: 0.9 }).linear(1.15, -12);
        break;
      case 'HIGH_CONTRAST_MONO':
        pipeline = pipeline.grayscale().linear(1.25, -18);
        break;
      case 'CLEAN_STUDIO':
      default:
        pipeline = pipeline.modulate({ saturation: 1.04, brightness: 1.05 }).sharpen();
        break;
    }

    const outBuffer = await pipeline.png().toBuffer();
    return {
      grade: params.grade,
      buffer: outBuffer,
      mimeType: 'image/png',
    };
  }

  /** Fitur 29: Batch Resize & Monochrome Watermark ZIP Packager */
  async batchResizeAndWatermark(
    workspaceId: string,
    projectId: string,
    editingProjectId: string,
    params: {
      presets?: SocialAspectPresetKey[];
      watermarkText?: string;
      watermarkOpacity?: number;
      version?: number;
    },
  ) {
    const { buffer } = await editorService.readVersionBuffer(
      workspaceId,
      projectId,
      editingProjectId,
      params.version,
    );

    const targetPresets: SocialAspectPresetKey[] =
      params.presets && params.presets.length > 0
        ? params.presets
        : ['IG_SQUARE', 'IG_STORY', 'YT_THUMBNAIL'];

    const wmText = (params.watermarkText || 'OIA STUDIO').replace(/[<>&"]/g, '').slice(0, 40);
    const opacity = Math.min(1, Math.max(0.05, params.watermarkOpacity ?? 0.35));

    const items = await Promise.all(
      targetPresets.map(async (presetKey) => {
        const spec = SOCIAL_ASPECT_PRESETS[presetKey];
        if (!spec) {
          throw new AppError(400, 'INVALID_PRESET', `Unknown preset "${presetKey}".`);
        }

        const wmWidth = Math.max(180, Math.round(spec.width * 0.28));
        const wmHeight = Math.max(40, Math.round(wmWidth * 0.22));
        const wmSvg = Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${wmWidth}" height="${wmHeight}">
            <rect width="${wmWidth}" height="${wmHeight}" rx="10" fill="#10120F" fill-opacity="${opacity}"/>
            <text x="${Math.round(wmWidth / 2)}" y="${Math.round(wmHeight * 0.65)}" text-anchor="middle" fill="#FFFFFF" fill-opacity="${Math.min(1, opacity + 0.3)}" font-family="Arial, sans-serif" font-size="${Math.round(wmHeight * 0.42)}" font-weight="bold" letter-spacing="2">${wmText}</text>
          </svg>`,
        );

        const outBuf = await sharp(buffer)
          .resize(spec.width, spec.height, { fit: 'cover', position: sharp.strategy.attention })
          .composite([{ input: wmSvg, gravity: 'southeast' }])
          .png()
          .toBuffer();

        return {
          filename: `${presetKey.toLowerCase()}-${spec.width}x${spec.height}.png`,
          buffer: outBuf,
        };
      }),
    );

    const zipBuffer = await new Promise<Buffer>((resolve, reject) => {
      const archive = archiver('zip', { zlib: { level: 9 } });
      const chunks: Buffer[] = [];
      archive.on('data', (c: Buffer) => chunks.push(c));
      archive.on('end', () => resolve(Buffer.concat(chunks)));
      archive.on('error', reject);
      for (const item of items) {
        archive.append(item.buffer, { name: item.filename });
      }
      void archive.finalize();
    });

    return {
      filename: `oia-batch-export-${targetPresets.length}x.zip`,
      count: items.length,
      zipBuffer,
    };
  }

  /** Pilar 3 (#217, #221): RGB Histogram & Print DPI Readiness Inspector */
  async inspectHistogramAndDpi(
    workspaceId: string,
    projectId: string,
    editingProjectId: string,
    version?: number,
  ) {
    const { buffer } = await editorService.readVersionBuffer(
      workspaceId,
      projectId,
      editingProjectId,
      version,
    );

    const meta = await sharp(buffer).metadata();
    const width = meta.width || 0;
    const height = meta.height || 0;
    const density = meta.density || 72;

    const { data } = await sharp(buffer)
      .resize(256, 256, { fit: 'inside' })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const bins = 16;
    const red = new Array<number>(bins).fill(0);
    const green = new Array<number>(bins).fill(0);
    const blue = new Array<number>(bins).fill(0);
    const luminance = new Array<number>(bins).fill(0);

    const totalPixels = Math.max(1, data.length / 3);
    for (let i = 0; i < data.length; i += 3) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = Math.min(255, Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b));
      red[Math.min(bins - 1, Math.floor(r / 16))]++;
      green[Math.min(bins - 1, Math.floor(g / 16))]++;
      blue[Math.min(bins - 1, Math.floor(b / 16))]++;
      luminance[Math.min(bins - 1, Math.floor(lum / 16))]++;
    }

    const toPct = (arr: number[]) => arr.map((v) => Number(((v / totalPixels) * 100).toFixed(2)));
    const maxPrintWidthMm300 = Math.round((width / 300) * 25.4);
    const maxPrintHeightMm300 = Math.round((height / 300) * 25.4);

    return {
      dimensions: { width, height },
      dpi: density,
      printReady300Dpi: density >= 300 || (width >= 2400 && height >= 2400),
      maxPrintSizeAt300DpiMm: { widthMm: maxPrintWidthMm300, heightMm: maxPrintHeightMm300 },
      hasExif: Boolean(meta.exif),
      histogram16Bins: {
        red: toPct(red),
        green: toPct(green),
        blue: toPct(blue),
        luminance: toPct(luminance),
      },
    };
  }

  /** Pilar 3 (#201, #214, #248): Non-Destructive JSON Operation Graph */
  async executeOperationGraph(
    workspaceId: string,
    projectId: string,
    editingProjectId: string,
    operations: Array<{
      op: 'rotate' | 'flip' | 'flop' | 'blur' | 'sharpen' | 'modulate' | 'gradientOverlay' | 'filmGrain';
      angle?: number;
      sigma?: number;
      brightness?: number;
      saturation?: number;
      opacity?: number;
      colorHex?: string;
    }>,
    version?: number,
  ) {
    const { buffer } = await editorService.readVersionBuffer(
      workspaceId,
      projectId,
      editingProjectId,
      version,
    );

    let pipeline = sharp(buffer);
    const meta = await pipeline.metadata();
    const w = meta.width || 512;
    const h = meta.height || 512;

    const applied: string[] = [];
    for (const step of operations) {
      switch (step.op) {
        case 'rotate':
          pipeline = pipeline.rotate(step.angle ?? 90);
          applied.push(`rotate(${step.angle ?? 90})`);
          break;
        case 'flip':
          pipeline = pipeline.flip();
          applied.push('flip');
          break;
        case 'flop':
          pipeline = pipeline.flop();
          applied.push('flop');
          break;
        case 'blur':
          pipeline = pipeline.blur(Math.min(50, Math.max(0.3, step.sigma ?? 3)));
          applied.push(`blur(${step.sigma ?? 3})`);
          break;
        case 'sharpen':
          pipeline = pipeline.sharpen(step.sigma ?? 1.2);
          applied.push('sharpen');
          break;
        case 'modulate':
          pipeline = pipeline.modulate({
            brightness: step.brightness ?? 1,
            saturation: step.saturation ?? 1,
          });
          applied.push('modulate');
          break;
        case 'gradientOverlay': {
          const op = Math.min(0.9, Math.max(0.1, step.opacity ?? 0.55));
          const hex = /^#[0-9A-Fa-f]{6}$/.test(step.colorHex || '') ? step.colorHex! : '#10120F';
          const gradSvg = Buffer.from(
            `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="${hex}" stop-opacity="0" />
                  <stop offset="100%" stop-color="${hex}" stop-opacity="${op}" />
                </linearGradient>
              </defs>
              <rect width="${w}" height="${h}" fill="url(#g)" />
            </svg>`,
          );
          pipeline = pipeline.composite([{ input: gradSvg, blend: 'over' }]);
          applied.push('gradientOverlay');
          break;
        }
        case 'filmGrain': {
          const grainBuf = Buffer.alloc(w * h * 4);
          for (let i = 0; i < grainBuf.length; i += 4) {
            const v = (i * 17) % 255;
            grainBuf[i] = v;
            grainBuf[i + 1] = v;
            grainBuf[i + 2] = v;
            grainBuf[i + 3] = 18;
          }
          const grainPng = await sharp(grainBuf, { raw: { width: w, height: h, channels: 4 } })
            .png()
            .toBuffer();
          pipeline = pipeline.composite([{ input: grainPng, blend: 'overlay' }]);
          applied.push('filmGrain');
          break;
        }
      }
    }

    const outBuffer = await pipeline.png().toBuffer();
    return {
      appliedOperations: applied,
      buffer: outBuffer,
      mimeType: 'image/png',
    };
  }

  /** Pilar 3 (#234, #239): Die-Cut Border & Editorial Frame Generator */
  async generateDieCutSticker(
    workspaceId: string,
    projectId: string,
    editingProjectId: string,
    params: { borderPx?: number; borderColor?: string; version?: number },
  ) {
    const { buffer } = await editorService.readVersionBuffer(
      workspaceId,
      projectId,
      editingProjectId,
      params.version,
    );
    const borderPx = Math.min(64, Math.max(8, params.borderPx ?? 20));
    const borderHex = /^#[0-9A-Fa-f]{6}$/.test(params.borderColor || '')
      ? params.borderColor!
      : '#FFFFFF';

    const outBuffer = await sharp(buffer)
      .extend({
        top: borderPx,
        bottom: borderPx,
        left: borderPx,
        right: borderPx,
        background: borderHex,
      })
      .png()
      .toBuffer();

    const meta = await sharp(outBuffer).metadata();
    return {
      borderPx,
      borderColor: borderHex,
      width: meta.width || 0,
      height: meta.height || 0,
      buffer: outBuffer,
      mimeType: 'image/png',
    };
  }

  /** Pilar 3 (#241): Export File Size Estimator (PNG, JPG, WebP) */
  async estimateExportSizes(
    workspaceId: string,
    projectId: string,
    editingProjectId: string,
    version?: number,
  ) {
    const { buffer } = await editorService.readVersionBuffer(
      workspaceId,
      projectId,
      editingProjectId,
      version,
    );

    const [png, jpg85, jpg70, webp85] = await Promise.all([
      sharp(buffer).png().toBuffer(),
      sharp(buffer).jpeg({ quality: 85 }).toBuffer(),
      sharp(buffer).jpeg({ quality: 70 }).toBuffer(),
      sharp(buffer).webp({ quality: 85 }).toBuffer(),
    ]);

    return {
      estimates: [
        { format: 'PNG', quality: 100, bytes: png.length },
        { format: 'JPG', quality: 85, bytes: jpg85.length },
        { format: 'JPG', quality: 70, bytes: jpg70.length },
        { format: 'WEBP', quality: 85, bytes: webp85.length },
      ],
    };
  }
}
