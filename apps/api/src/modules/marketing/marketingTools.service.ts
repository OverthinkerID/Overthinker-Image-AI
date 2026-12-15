import { prisma } from '../../db/client';
import { AppError } from '../../middleware/errorHandler';

export class MarketingToolsService {
  /** Fitur 69b: Standardized UTM Link & Campaign Tracking Builder */
  buildUtmLinks(params: {
    baseUrl: string;
    campaignName: string;
    channels?: string[];
    contentVariant?: string;
    term?: string;
  }) {
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(params.baseUrl);
    } catch {
      throw new AppError(400, 'INVALID_URL', 'Invalid baseUrl provided for UTM builder.');
    }
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw new AppError(400, 'INVALID_URL_PROTOCOL', 'Only http and https URLs are supported.');
    }

    const slugCampaign = params.campaignName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'oia_campaign';

    const targetChannels =
      params.channels && params.channels.length > 0
        ? params.channels
        : ['instagram', 'tiktok', 'linkedin', 'x', 'email', 'google_ads'];

    const links = targetChannels.map((ch) => {
      const source = ch.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_');
      const medium = source === 'email' ? 'email' : source.includes('ads') ? 'cpc' : 'social';
      const u = new URL(parsedUrl.toString());
      u.searchParams.set('utm_source', source);
      u.searchParams.set('utm_medium', medium);
      u.searchParams.set('utm_campaign', slugCampaign);
      if (params.contentVariant?.trim()) {
        u.searchParams.set('utm_content', params.contentVariant.trim());
      }
      if (params.term?.trim()) {
        u.searchParams.set('utm_term', params.term.trim());
      }
      return {
        channel: source,
        medium,
        url: u.toString(),
      };
    });

    return {
      campaign: slugCampaign,
      baseUrl: parsedUrl.toString(),
      links,
    };
  }

  /** Fitur 70b: Campaign Channel & ROAS Winner Evaluator */
  async evaluateCampaignWinner(workspaceId: string, projectId: string) {
    const project = await prisma.project.findFirst({ where: { id: projectId, workspaceId } });
    if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found in workspace.');

    const rows = await prisma.marketingAnalytics.findMany({
      where: { workspaceId, projectId },
      orderBy: { periodDate: 'desc' },
    });

    if (rows.length === 0) {
      return {
        projectId,
        channelsEvaluated: 0,
        winner: null,
        leaderboard: [],
        recommendation: 'Import analytics CSV or record manual metrics first to evaluate channel winners.',
      };
    }

    const byPlatform = new Map<
      string,
      { impressions: number; clicks: number; conversions: number; spendCents: number; revenueCents: number }
    >();

    for (const r of rows) {
      const cur = byPlatform.get(r.platform) || {
        impressions: 0,
        clicks: 0,
        conversions: 0,
        spendCents: 0,
        revenueCents: 0,
      };
      cur.impressions += r.impressions;
      cur.clicks += r.clicks;
      cur.conversions += r.conversions;
      cur.spendCents += r.spendCents;
      cur.revenueCents += r.revenueCents;
      byPlatform.set(r.platform, cur);
    }

    const leaderboard = Array.from(byPlatform.entries())
      .map(([platform, m]) => {
        const ctrPct = m.impressions > 0 ? Number(((m.clicks / m.impressions) * 100).toFixed(2)) : 0;
        const roas = m.spendCents > 0 ? Number((m.revenueCents / m.spendCents).toFixed(2)) : 0;
        const cpaCents = m.conversions > 0 ? Math.round(m.spendCents / m.conversions) : null;
        return {
          platform,
          ...m,
          ctrPct,
          roas,
          cpaCents,
        };
      })
      .sort((a, b) => b.roas - a.roas || b.ctrPct - a.ctrPct);

    const winner = leaderboard[0] || null;
    return {
      projectId,
      channelsEvaluated: leaderboard.length,
      winner,
      leaderboard,
      recommendation: winner
        ? `Scale budget toward ${winner.platform} (ROAS ${winner.roas}x, CTR ${winner.ctrPct}%).`
        : 'No channel winner identified.',
    };
  }

  /** Pilar 6 #522 & #537: Social Post Character Limit & Ad Compliance Guard */
  auditCopyCompliance(params: { platform: string; text: string; isPaidAd?: boolean }) {
    const platform = (params.platform || 'INSTAGRAM').trim().toUpperCase();
    const text = params.text || '';
    const charLimits: Record<string, number> = {
      X_TWITTER: 280,
      X: 280,
      INSTAGRAM: 2200,
      TIKTOK: 2200,
      LINKEDIN: 3000,
      YOUTUBE: 5000,
      FACEBOOK: 63206,
    };

    const maxChars = charLimits[platform] ?? 2200;
    const charCount = text.length;
    const withinLimit = charCount <= maxChars;
    const warnings: Array<{ code: string; severity: 'WARN' | 'FAIL'; message: string; suggestion: string }> = [];

    if (!withinLimit) {
      warnings.push({
        code: 'CHAR_LIMIT_EXCEEDED',
        severity: 'FAIL',
        message: `Text length (${charCount}) exceeds ${platform} limit (${maxChars} chars).`,
        suggestion: `Trim ${charCount - maxChars} character(s) or split into a thread/carousel.`,
      });
    }

    const riskyClaims = [
      { pattern: /\b100%\s*(guaranteed|dijamin|ampuh|pasti)\b/i, label: 'Absolute guarantee claim' },
      { pattern: /\b(instant miracle|get rich quick|cepat kaya|tanpa risiko|zero risk)\b/i, label: 'Unrealistic outcome claim' },
      { pattern: /\b(cure all|menyembuhkan semua)\b/i, label: 'Prohibited medical/miracle claim' },
    ];

    for (const rule of riskyClaims) {
      if (rule.pattern.test(text)) {
        warnings.push({
          code: 'PROHIBITED_CLAIM',
          severity: params.isPaidAd ? 'FAIL' : 'WARN',
          message: `${rule.label} detected — high risk of ad rejection.`,
          suggestion: 'Replace absolute guarantees with specific, verifiable product benefits.',
        });
      }
    }

    const uppercaseWords = text.match(/\b[A-Z]{5,}\b/g) || [];
    if (uppercaseWords.length >= 3) {
      warnings.push({
        code: 'EXCESSIVE_CAPS',
        severity: 'WARN',
        message: `Detected ${uppercaseWords.length} all-caps words (${uppercaseWords.slice(0, 3).join(', ')}).`,
        suggestion: 'Use sentence case for better readability and ad policy compliance.',
      });
    }

    const exclamationCount = (text.match(/!/g) || []).length;
    if (exclamationCount >= 4) {
      warnings.push({
        code: 'EXCESSIVE_PUNCTUATION',
        severity: 'WARN',
        message: `Detected ${exclamationCount} exclamation marks.`,
        suggestion: 'Limit exclamation marks to 1–2 to avoid spam-filter triggers.',
      });
    }

    const hasFail = warnings.some((w) => w.severity === 'FAIL');
    const status = hasFail ? 'FAIL' : warnings.length > 0 ? 'WARN' : 'PASS';

    return {
      platform,
      isPaidAd: Boolean(params.isPaidAd),
      charCount,
      maxChars,
      remainingChars: maxChars - charCount,
      withinLimit,
      status,
      warnings,
    };
  }

  /** Pilar 6 #533: Break-Even ROAS & Ad Profitability Calculator */
  calculateBreakEvenRoas(params: {
    sellingPrice: number;
    cogs: number;
    paymentAndPlatformFeePct?: number;
    shippingCost?: number;
    targetNetMarginPct?: number;
    currency?: string;
  }) {
    if (!(params.sellingPrice > 0)) {
      throw new AppError(400, 'INVALID_PRICE', 'sellingPrice must be greater than 0.');
    }
    if (params.cogs < 0) {
      throw new AppError(400, 'INVALID_COGS', 'cogs cannot be negative.');
    }

    const feePct = Math.max(0, Math.min(50, Number(params.paymentAndPlatformFeePct ?? 3)));
    const shipping = Math.max(0, Number(params.shippingCost ?? 0));
    const targetNetMarginPct = Math.max(0, Math.min(80, Number(params.targetNetMarginPct ?? 20)));
    const currency = params.currency?.trim() || 'IDR';

    const feeAmount = (params.sellingPrice * feePct) / 100;
    const contributionMargin = params.sellingPrice - params.cogs - feeAmount - shipping;
    if (contributionMargin <= 0) {
      throw new AppError(400, 'NON_POSITIVE_MARGIN', 'Unit contribution margin must be positive to compute break-even ROAS.');
    }

    const contributionMarginRatio = contributionMargin / params.sellingPrice;
    const breakEvenRoas = Number((1 / contributionMarginRatio).toFixed(2));
    const maxAllowableCpa = Number(contributionMargin.toFixed(2));

    const targetProfitPerUnit = (params.sellingPrice * targetNetMarginPct) / 100;
    const allowableAdSpendForTarget = contributionMargin - targetProfitPerUnit;
    const targetRoas =
      allowableAdSpendForTarget > 0
        ? Number((params.sellingPrice / allowableAdSpendForTarget).toFixed(2))
        : null;

    return {
      currency,
      sellingPrice: params.sellingPrice,
      cogs: params.cogs,
      feePct,
      shippingCost: shipping,
      contributionMargin: Number(contributionMargin.toFixed(2)),
      contributionMarginPct: Number((contributionMarginRatio * 100).toFixed(2)),
      breakEvenRoas,
      maxAllowableCpa,
      targetNetMarginPct,
      targetRoas,
      scenarios: [
        { label: 'Break-Even', roas: breakEvenRoas, netProfitPerUnit: 0 },
        {
          label: 'Target Profit',
          roas: targetRoas ?? Number((breakEvenRoas * 1.4).toFixed(2)),
          netProfitPerUnit: Number(targetProfitPerUnit.toFixed(2)),
        },
        {
          label: 'Aggressive Scale',
          roas: Number((breakEvenRoas * 1.8).toFixed(2)),
          netProfitPerUnit: Number((contributionMargin - params.sellingPrice / (breakEvenRoas * 1.8)).toFixed(2)),
        },
      ],
    };
  }

  /** Pilar 6 #535: Content Calendar Export (CSV & iCalendar .ics) */
  async exportCalendar(
    workspaceId: string,
    projectId: string,
    calendarId: string,
    format: 'csv' | 'ics' = 'csv',
  ) {
    const calendar = await prisma.contentCalendar.findFirst({
      where: { id: calendarId, workspaceId, projectId },
      include: { items: { orderBy: { scheduledAt: 'asc' } } },
    });
    if (!calendar) {
      throw new AppError(404, 'CALENDAR_NOT_FOUND', 'Content calendar not found in project.');
    }

    const safeSlug = calendar.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'calendar';

    if (format === 'ics') {
      const toIcsUtc = (d: Date) =>
        d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
      const escIcs = (s: string) =>
        s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

      const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Overthinker Image AI//Marketing Calendar//EN',
        `X-WR-CALNAME:${escIcs(calendar.name)}`,
        `X-WR-TIMEZONE:${calendar.timezone || 'Asia/Jakarta'}`,
      ];

      for (const item of calendar.items) {
        const start = new Date(item.scheduledAt);
        const end = new Date(start.getTime() + 30 * 60 * 1000);
        lines.push(
          'BEGIN:VEVENT',
          `UID:${item.id}@oia.studio`,
          `DTSTAMP:${toIcsUtc(new Date())}`,
          `DTSTART:${toIcsUtc(start)}`,
          `DTEND:${toIcsUtc(end)}`,
          `SUMMARY:${escIcs(`[${item.platform}] ${item.title}`)}`,
          `DESCRIPTION:${escIcs(item.notes || `Status: ${item.status}`)}`,
          `STATUS:${item.status === 'PUBLISHED' ? 'CONFIRMED' : 'TENTATIVE'}`,
          'END:VEVENT',
        );
      }

      lines.push('END:VCALENDAR');
      return {
        format: 'ics' as const,
        mimeType: 'text/calendar; charset=utf-8',
        filename: `${safeSlug}.ics`,
        itemCount: calendar.items.length,
        content: lines.join('\r\n'),
      };
    }

    const csvEscape = (v: unknown) => {
      const str = String(v ?? '').replace(/\r?\n/g, ' ');
      return /[",]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    };

    const csvLines = [
      ['ID', 'Title', 'Platform', 'ScheduledAt', 'Timezone', 'Status', 'Notes'].map(csvEscape).join(','),
      ...calendar.items.map((item) =>
        [
          item.id,
          item.title,
          item.platform,
          new Date(item.scheduledAt).toISOString(),
          item.timezone || calendar.timezone,
          item.status,
          item.notes || '',
        ]
          .map(csvEscape)
          .join(','),
      ),
    ];

    return {
      format: 'csv' as const,
      mimeType: 'text/csv; charset=utf-8',
      filename: `${safeSlug}.csv`,
      itemCount: calendar.items.length,
      content: csvLines.join('\n'),
    };
  }

  /** Pilar 6 #519 & #532: Carousel / Thread Script & KOL Brief Generator */
  async generateKolOrCarouselBrief(
    workspaceId: string,
    projectId: string,
    params: { mode: 'CAROUSEL' | 'KOL'; topic: string; platform?: string; creatorTier?: string },
  ) {
    if (!params?.topic?.trim()) {
      throw new AppError(400, 'MISSING_TOPIC', 'Field "topic" is required.');
    }
    const project = await prisma.project.findFirst({
      where: { id: projectId, workspaceId },
      include: { brandDnas: { orderBy: [{ isApproved: 'desc' }, { version: 'desc' }], take: 1 } },
    });
    if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found in workspace.');

    const brandName = project.brandDnas[0]?.brandName || project.name;
    const topic = params.topic.trim();
    const platform = (params.platform || 'INSTAGRAM').trim().toUpperCase();

    if (params.mode === 'KOL') {
      const tier = params.creatorTier?.trim() || 'Micro-KOL (10k–100k followers)';
      return {
        mode: 'KOL' as const,
        projectId,
        brandName,
        platform,
        creatorTier: tier,
        topic,
        keyMessages: [
          `Show how ${brandName} solves "${topic}" in an everyday, authentic setting.`,
          'Highlight tangible before/after or practical workflow benefits within the first 3 seconds.',
        ],
        deliverables: [
          `1x ${platform} short-form video (30–45s) with clear verbal + on-screen hook`,
          '3x story frames with tracked UTM link / promo code',
        ],
        dos: [
          'Use natural lighting and genuine creator voice.',
          `Mention ${brandName} clearly in the first 5 seconds and caption.`,
        ],
        donts: [
          'Do not make unverified 100% guarantee claims.',
          'Do not crop or recolor the official brand logo.',
        ],
        mandatoryTags: [`#${brandName.toLowerCase().replace(/[^a-z0-9]+/g, '')}`, '#Ad', '#Partner'],
        generatedAt: new Date().toISOString(),
      };
    }

    const slides = [
      { slide: 1, role: 'Cover Hook', headline: `${topic}: Yang Perlu Anda Tahu`, visualNote: 'Bold typographic cover with brand accent highlight' },
      { slide: 2, role: 'Problem', headline: 'Kenapa Banyak Tim Terhambat?', visualNote: 'Clean contrast card showing common friction' },
      { slide: 3, role: 'Insight 1', headline: 'Standarisasi Token & Aset Sejak Awal', visualNote: 'Palette + logo grid preview' },
      { slide: 4, role: 'Insight 2', headline: 'Uji Keterbacaan & Kontras Lintas Kanal', visualNote: 'WCAG AA badge & mobile preview' },
      { slide: 5, role: 'Solution', headline: `Alur Terstruktur Bersama ${brandName}`, visualNote: 'Product mockup showcase' },
      { slide: 6, role: 'CTA', headline: 'Simpan & Terapkan di Proyek Anda', visualNote: 'Clear CTA button + handle' },
    ];

    return {
      mode: 'CAROUSEL' as const,
      projectId,
      brandName,
      platform,
      topic,
      slideCount: slides.length,
      slides,
      generatedAt: new Date().toISOString(),
    };
  }
}
