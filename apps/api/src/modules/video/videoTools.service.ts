import { prisma } from '../../db/client';
import { AppError } from '../../middleware/errorHandler';

export const OIA_MOTION_PRESETS = [
  {
    key: 'OIA_CRISP_EASE',
    label: 'OIA Crisp Ease',
    category: 'ENTRANCE',
    durationMs: 420,
    cubicBezier: [0.22, 1, 0.36, 1],
    cssTiming: 'cubic-bezier(0.22, 1, 0.36, 1)',
    gsapEase: 'power3.out',
    ffmpegFadeFrames: 10,
    useCase: 'UI cards, lower-thirds, and brand title reveals',
  },
  {
    key: 'EDITORIAL_DECEL',
    label: 'Editorial Deceleration',
    category: 'TYPOGRAPHY',
    durationMs: 650,
    cubicBezier: [0.16, 1, 0.3, 1],
    cssTiming: 'cubic-bezier(0.16, 1, 0.3, 1)',
    gsapEase: 'expo.out',
    ffmpegFadeFrames: 16,
    useCase: 'Headline slides and brand manifesto captions',
  },
  {
    key: 'LOGO_STROKE_DRAW',
    label: 'Logo Stroke Draw',
    category: 'LOGO',
    durationMs: 1200,
    cubicBezier: [0.4, 0, 0.2, 1],
    cssTiming: 'cubic-bezier(0.4, 0, 0.2, 1)',
    gsapEase: 'power2.inOut',
    ffmpegFadeFrames: 24,
    useCase: 'Deterministic SVG Ribbon Ligature reveal',
  },
  {
    key: 'CINEMATIC_DRIFT',
    label: 'Cinematic Slow Drift',
    category: 'CAMERA',
    durationMs: 4000,
    cubicBezier: [0.33, 0, 0.67, 1],
    cssTiming: 'cubic-bezier(0.33, 0, 0.67, 1)',
    gsapEase: 'sine.inOut',
    ffmpegFadeFrames: 30,
    useCase: 'Ken Burns zoompan on product mockups',
  },
] as const;

function formatSrtTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = Math.floor(safe % 60);
  const millis = Math.round((safe - Math.floor(safe)) * 1000);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')},${String(millis).padStart(3, '0')}`;
}

function formatVttTime(totalSeconds: number): string {
  return formatSrtTime(totalSeconds).replace(',', '.');
}

export class VideoToolsService {
  /** Fitur 80: Motion Preset Library */
  listMotionPresets() {
    return OIA_MOTION_PRESETS;
  }

  /** Fitur 76b: Standalone SRT Subtitle Generator */
  generateSrtFromSegments(segments: Array<{ startSec: number; endSec: number; text: string }>) {
    if (!Array.isArray(segments) || segments.length === 0) {
      throw new AppError(400, 'EMPTY_SEGMENTS', 'At least one subtitle segment is required.');
    }

    const blocks = segments.map((seg, idx) => {
      const start = formatSrtTime(seg.startSec);
      const end = formatSrtTime(Math.max(seg.endSec, seg.startSec + 0.5));
      const cleanText = String(seg.text || '').trim();
      return `${idx + 1}\n${start} --> ${end}\n${cleanText}`;
    });

    return {
      count: blocks.length,
      srtContent: `${blocks.join('\n\n')}\n`,
    };
  }

  /** Pilar 7 #608: Subtitle SRT/VTT Formatter & Overlap Validator */
  validateAndFormatSubtitles(
    segments: Array<{ startSec: number; endSec: number; text: string }>,
    options?: { format?: 'SRT' | 'VTT'; autoFixOverlaps?: boolean },
  ) {
    if (!Array.isArray(segments) || segments.length === 0) {
      throw new AppError(400, 'EMPTY_SEGMENTS', 'At least one subtitle segment is required.');
    }

    const format = options?.format === 'VTT' ? 'VTT' : 'SRT';
    const autoFix = Boolean(options?.autoFixOverlaps);
    const issues: Array<{ index: number; code: string; severity: 'WARN' | 'ERROR'; message: string }> = [];

    const normalized = segments.map((s) => ({
      startSec: Number(s.startSec),
      endSec: Number(s.endSec),
      text: String(s.text || '').trim(),
    }));

    for (let i = 0; i < normalized.length; i++) {
      const cur = normalized[i];
      if (cur.endSec <= cur.startSec) {
        issues.push({
          index: i,
          code: 'INVALID_DURATION',
          severity: 'ERROR',
          message: `Segment #${i + 1} has endSec (${cur.endSec}) <= startSec (${cur.startSec}).`,
        });
        if (autoFix) cur.endSec = Number((cur.startSec + 1.2).toFixed(3));
      }

      const dur = Math.max(0.1, cur.endSec - cur.startSec);
      const cps = cur.text.length / dur;
      if (cps > 25) {
        issues.push({
          index: i,
          code: 'FAST_READING_PACE',
          severity: 'WARN',
          message: `Segment #${i + 1} reading speed is ${cps.toFixed(1)} chars/sec (recommended <= 25).`,
        });
      }

      if (i > 0) {
        const prev = normalized[i - 1];
        if (cur.startSec < prev.endSec) {
          issues.push({
            index: i,
            code: 'TIME_OVERLAP',
            severity: 'ERROR',
            message: `Segment #${i + 1} starts at ${cur.startSec}s before segment #${i} ends at ${prev.endSec}s.`,
          });
          if (autoFix) {
            cur.startSec = prev.endSec;
            if (cur.endSec <= cur.startSec) {
              cur.endSec = Number((cur.startSec + 1.0).toFixed(3));
            }
          }
        }
      }
    }

    const content =
      format === 'VTT'
        ? `WEBVTT\n\n${normalized
            .map((s, i) => `${i + 1}\n${formatVttTime(s.startSec)} --> ${formatVttTime(s.endSec)}\n${s.text}`)
            .join('\n\n')}\n`
        : `${normalized
            .map((s, i) => `${i + 1}\n${formatSrtTime(s.startSec)} --> ${formatSrtTime(s.endSec)}\n${s.text}`)
            .join('\n\n')}\n`;

    return {
      format,
      autoFixed: autoFix,
      valid: !issues.some((x) => x.severity === 'ERROR') || autoFix,
      segmentCount: normalized.length,
      issues,
      segments: normalized,
      content,
    };
  }

  /** Pilar 7 #632: Platform Safe-Zone & Duration Spec */
  getPlatformSafeZones(platform?: string) {
    const specs = [
      {
        platform: 'TIKTOK',
        aspectRatio: '9:16',
        resolution: '1080x1920',
        maxDurationSec: 180,
        fpsRecommended: 30,
        safeMarginPct: { top: 12, bottom: 26, left: 6, right: 16 },
        notes: 'Keep captions above bottom 26% and away from right-side action buttons (16%).',
      },
      {
        platform: 'INSTAGRAM_REELS',
        aspectRatio: '9:16',
        resolution: '1080x1920',
        maxDurationSec: 90,
        fpsRecommended: 30,
        safeMarginPct: { top: 14, bottom: 24, left: 6, right: 14 },
        notes: 'Center kinetic typography inside middle 62% vertical band.',
      },
      {
        platform: 'YOUTUBE_SHORTS',
        aspectRatio: '9:16',
        resolution: '1080x1920',
        maxDurationSec: 60,
        fpsRecommended: 60,
        safeMarginPct: { top: 12, bottom: 22, left: 6, right: 14 },
        notes: 'Avoid placing logos in bottom-left channel handle area.',
      },
      {
        platform: 'YOUTUBE_LANDSCAPE',
        aspectRatio: '16:9',
        resolution: '1920x1080',
        maxDurationSec: 900,
        fpsRecommended: 30,
        safeMarginPct: { top: 6, bottom: 10, left: 5, right: 5 },
        notes: 'Keep lower-thirds inside bottom 10% title-safe boundary.',
      },
      {
        platform: 'SOCIAL_FEED_PORTRAIT',
        aspectRatio: '4:5',
        resolution: '1080x1350',
        maxDurationSec: 60,
        fpsRecommended: 30,
        safeMarginPct: { top: 6, bottom: 8, left: 6, right: 6 },
        notes: 'Ideal for paid social feed ads on Meta.',
      },
    ];

    if (platform?.trim()) {
      const key = platform.trim().toUpperCase();
      const matched = specs.filter((s) => s.platform === key || s.platform.includes(key));
      return matched.length > 0 ? matched : specs;
    }
    return specs;
  }

  /** Pilar 7 #643: Multi-Duration Cutdown Plan (6s Bumper, 15s Story, 30s Ad) */
  async generateDurationCutdowns(workspaceId: string, projectId: string, videoProjectId: string) {
    const vp = await prisma.videoProject.findFirst({
      where: { id: videoProjectId, workspaceId, projectId, deletedAt: null },
      include: {
        scripts: { orderBy: { createdAt: 'desc' }, take: 1 },
        storyboards: { include: { scenes: { orderBy: { sceneOrder: 'asc' } } }, orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
    if (!vp) {
      throw new AppError(404, 'VIDEO_PROJECT_NOT_FOUND', 'Video project not found in workspace.');
    }

    const scenes = vp.storyboards[0]?.scenes || [];
    const baseHook = vp.scripts[0]?.hook || `${vp.title} — Brand Hook`;
    const baseCta = vp.scripts[0]?.cta || 'Learn more today';

    const buildPlan = (targetSec: number, label: string, maxScenes: number) => {
      const selected = scenes.slice(0, maxScenes);
      const count = Math.max(1, selected.length);
      const perScene = Number((targetSec / count).toFixed(2));
      return {
        label,
        targetDurationSec: targetSec,
        aspectRatio: vp.aspectRatio,
        hookLine: baseHook,
        ctaLine: baseCta,
        ctaAtSec: Number(Math.max(0, targetSec - Math.min(2.5, targetSec * 0.25)).toFixed(2)),
        scenes:
          selected.length > 0
            ? selected.map((sc, idx) => ({
                order: idx + 1,
                title: sc.title,
                allocatedSec: perScene,
                motionStyle: sc.motionStyle,
              }))
            : [
                { order: 1, title: 'Hook & Brand Reveal', allocatedSec: Number((targetSec * 0.4).toFixed(2)), motionStyle: 'LOGO_STROKE_DRAW' },
                { order: 2, title: 'Core Value & CTA', allocatedSec: Number((targetSec * 0.6).toFixed(2)), motionStyle: 'OIA_CRISP_EASE' },
              ],
      };
    };

    return {
      videoProjectId: vp.id,
      title: vp.title,
      cutdowns: [
        buildPlan(6, '6s Bumper', 2),
        buildPlan(15, '15s Story / Reel', 4),
        buildPlan(30, '30s Full Ad', 6),
      ],
    };
  }

  /** Pilar 7 #644: Video Render File Size & Bitrate Estimator */
  estimateRenderOutput(params: {
    durationSec: number;
    resolution?: '480p' | '720p' | '1080p' | '4k';
    fps?: number;
    format?: 'MP4' | 'WEBM';
  }) {
    if (!(params.durationSec > 0)) {
      throw new AppError(400, 'INVALID_DURATION', 'durationSec must be greater than 0.');
    }

    const resolution = params.resolution || '1080p';
    const fps = Math.max(24, Math.min(120, Number(params.fps || 30)));
    const format = params.format === 'WEBM' ? 'WEBM' : 'MP4';

    const baseVideoBitrateKbps: Record<string, number> = {
      '480p': 1800,
      '720p': 4500,
      '1080p': 8500,
      '4k': 24000,
    };

    const fpsMultiplier = fps > 30 ? 1.35 : 1.0;
    const codecMultiplier = format === 'WEBM' ? 0.82 : 1.0;
    const videoBitrateKbps = Math.round((baseVideoBitrateKbps[resolution] ?? 8500) * fpsMultiplier * codecMultiplier);
    const audioBitrateKbps = 192;
    const totalBitrateKbps = videoBitrateKbps + audioBitrateKbps;

    const estimatedSizeKb = Math.round((totalBitrateKbps * params.durationSec) / 8);
    const estimatedSizeMb = Number((estimatedSizeKb / 1024).toFixed(2));

    return {
      durationSec: params.durationSec,
      resolution,
      fps,
      format,
      videoBitrateKbps,
      audioBitrateKbps,
      estimatedSizeKb,
      estimatedSizeMb,
      tierNote:
        resolution === '480p'
          ? 'Fast draft preview render'
          : resolution === '1080p'
            ? 'Standard commercial Full HD delivery'
            : resolution === '4k'
              ? 'Master archival / large display delivery'
              : 'Web-optimized HD delivery',
    };
  }
}
