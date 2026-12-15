import { prisma } from '../../db/client';
import { AppError } from '../../middleware/errorHandler';
import { ColorSystemService } from '../design-engine/colorSystem.service';
import { TypographySystemService } from '../design-engine/typographySystem.service';
import { BrandStrategyService } from './brandStrategy.service';
import { MarketResearchService } from './marketResearch.service';

const colorService = new ColorSystemService();
const typoService = new TypographySystemService();
const researchService = new MarketResearchService();
const strategyService = new BrandStrategyService();

export class StrategyToolsService {
  private async loadStrategyContext(workspaceId: string, projectId: string) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, workspaceId },
      include: {
        brandDnas: { include: { personality: true }, orderBy: [{ isApproved: 'desc' }, { version: 'desc' }], take: 1 },
      },
    });
    if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found in workspace.');

    const [competitors, personas, positionings] = await Promise.all([
      researchService.listCompetitors(workspaceId, projectId),
      researchService.listPersonas(workspaceId, projectId),
      strategyService.listPositionings(workspaceId, projectId),
    ]);

    return { project, competitors, personas, positionings };
  }

  /** Fitur 57: SWOT & Strategic Risk Matrix */
  async generateSwotAnalysis(workspaceId: string, projectId: string) {
    const { project, competitors, personas, positionings } = await this.loadStrategyContext(workspaceId, projectId);
    const pos = positionings[0];
    const dna = project.brandDnas[0];
    const competitorCount = competitors.length;
    const personaCount = personas.length;

    const strengths = [
      dna?.brandName ? `Clear brand identity anchored in ${dna.brandName}` : `Focused project scope for ${project.name}`,
      pos?.differentiation ? `Distinct positioning: ${pos.differentiation}` : 'Agile local-first & cloud-ready production workflow',
      personaCount > 0 ? `${personaCount} validated audience persona(s) mapped` : 'Direct alignment with niche creative workflows',
    ];

    const weaknesses = [
      competitorCount === 0 ? 'No benchmarked competitors logged yet — add 2–3 competitors for sharper differentiation' : 'Requires ongoing visual consistency audits across channels',
      !pos?.isApproved ? 'Brand positioning statement is still pending formal approval' : 'Need continuous content velocity to reinforce positioning',
    ];

    const opportunities = [
      `Expand ${project.industry || 'brand'} presence with consistent multi-platform visual kits`,
      'Leverage automated mockup & video templates to shorten campaign turnaround',
    ];

    const threats = [
      competitorCount > 0
        ? `Active market competition from ${competitors.slice(0, 3).map((c) => c.name).join(', ')}`
        : 'Generic AI-generated visuals diluting brand recognition in the market',
      'Inconsistent typography or color contrast across third-party publishing channels',
    ];

    const riskMitigations = [
      { risk: 'Visual drift across campaigns', mitigation: 'Enforce WCAG Contrast Guard and Brand Kit JSON tokens on all exports.' },
      { risk: 'Positioning overlap with competitors', mitigation: 'Review Competitor Matrix quarterly and highlight unique value pillars.' },
    ];

    return {
      projectId,
      brandName: dna?.brandName || project.name,
      strengths,
      weaknesses,
      opportunities,
      threats,
      riskMitigations,
      generatedAt: new Date().toISOString(),
    };
  }

  /** Fitur 58: Brand Voice & Messaging Guide */
  async generateMessagingGuide(workspaceId: string, projectId: string, toneOverride?: string) {
    const { project, positionings } = await this.loadStrategyContext(workspaceId, projectId);
    const dna = project.brandDnas[0];
    const pos = positionings[0];
    const brandName = dna?.brandName || project.name;
    const tone = toneOverride?.trim() || dna?.personality?.brandTone || 'Clear, Confident, Grounded';

    return {
      projectId,
      brandName,
      tonePillars: tone.split(',').map((s) => s.trim()).filter(Boolean),
      vocabularyRules: {
        useWords: ['precision', 'crafted', 'structured', 'local-first', 'transparent'],
        avoidWords: ['synergistic', 'magic', 'revolutionary', 'guaranteed', 'cheap'],
      },
      channelExamples: {
        websiteHero: pos?.positioningStmt || `${brandName} — Precision visual identity & creative production without the clutter.`,
        socialHook: `How ${brandName} turns raw brand ideas into production-ready visual systems.`,
        emailOpener: `Here is your updated ${brandName} brand package, ready for review.`,
        pitchSummary: `${brandName} serves ${project.industry || 'modern teams'} with cohesive design, strategy, and motion assets.`,
      },
      generatedAt: new Date().toISOString(),
    };
  }

  /** Fitur 60: Strategy-to-Design Sync */
  async syncStrategyToDesign(workspaceId: string, projectId: string, applyChanges = false) {
    const { project, positionings } = await this.loadStrategyContext(workspaceId, projectId);
    const pos = positionings[0];
    const industry = (project.industry || '').toLowerCase();

    let recommendedPrimary = '#394F29';
    let recommendedAccent = '#A7D487';
    let headingFont = 'Plus Jakarta Sans';
    let bodyFont = 'Inter';

    if (industry.includes('fintech') || industry.includes('finance') || industry.includes('legal')) {
      recommendedPrimary = '#0F172A';
      recommendedAccent = '#38BDF8';
      headingFont = 'IBM Plex Sans';
      bodyFont = 'Inter';
    } else if (industry.includes('luxury') || industry.includes('fashion') || industry.includes('editorial')) {
      recommendedPrimary = '#1C1917';
      recommendedAccent = '#D97706';
      headingFont = 'Playfair Display';
      bodyFont = 'Source Sans 3';
    }

    let appliedColorVersion: number | null = null;
    let appliedTypographyVersion: number | null = null;

    if (applyChanges) {
      const savedColor = await colorService.saveEditedColorSystem(projectId, {
        primary: [{ name: 'Strategy Primary', hex: recommendedPrimary }],
        secondary: [{ name: 'Strategy Secondary', hex: '#191D17' }],
        accent: [{ name: 'Strategy Accent', hex: recommendedAccent }],
        neutral: [
          { name: 'Neutral Light', hex: '#F4F7F1' },
          { name: 'Neutral Dark', hex: '#10120F' },
        ],
        lightBg: [{ name: 'Light Surface', hex: '#F4F7F1' }],
        darkBg: [{ name: 'Dark Surface', hex: '#10120F' }],
      });
      appliedColorVersion = savedColor.version;

      const savedTypo = await typoService.saveEditedTypographySystem(projectId, {
        display: { role: 'display', fontFamily: headingFont, fontSizePx: 48, fontWeight: 700, letterSpacingEm: -0.02, lineHeight: 1.1, source: 'google-fonts', license: 'SIL Open Font License 1.1', available: true },
        heading: { role: 'heading', fontFamily: headingFont, fontSizePx: 32, fontWeight: 700, letterSpacingEm: -0.015, lineHeight: 1.2, source: 'google-fonts', license: 'SIL Open Font License 1.1', available: true },
        subheading: { role: 'subheading', fontFamily: headingFont, fontSizePx: 20, fontWeight: 600, letterSpacingEm: 0, lineHeight: 1.35, source: 'google-fonts', license: 'SIL Open Font License 1.1', available: true },
        body: { role: 'body', fontFamily: bodyFont, fontSizePx: 16, fontWeight: 400, letterSpacingEm: 0, lineHeight: 1.6, source: 'google-fonts', license: 'SIL Open Font License 1.1', available: true },
        caption: { role: 'caption', fontFamily: bodyFont, fontSizePx: 12, fontWeight: 500, letterSpacingEm: 0.02, lineHeight: 1.4, source: 'google-fonts', license: 'SIL Open Font License 1.1', available: true },
      });
      appliedTypographyVersion = savedTypo.version;
    }

    return {
      projectId,
      positioningSource: pos?.positioningStmt || null,
      recommendations: {
        primaryHex: recommendedPrimary,
        accentHex: recommendedAccent,
        headingFont,
        bodyFont,
      },
      applied: applyChanges,
      appliedColorVersion,
      appliedTypographyVersion,
    };
  }

  /** Pilar 5 #431, #433, #450: Strategy Maturity Score, Gap Audit & 1-Page Executive Summary */
  async generateExecutiveSummaryAndGapAudit(workspaceId: string, projectId: string) {
    const { project, competitors, personas, positionings } = await this.loadStrategyContext(workspaceId, projectId);
    const [namingCandidates, taglineCandidates] = await Promise.all([
      prisma.brandNamingCandidate.findMany({ where: { workspaceId, projectId } }),
      prisma.brandTaglineCandidate.findMany({ where: { workspaceId, projectId } }),
    ]);

    const dna = project.brandDnas[0] || null;
    const activePositioning = positionings[0] || null;
    const approvedName = namingCandidates.find((n) => n.isApproved) || namingCandidates[0] || null;
    const approvedTagline = taglineCandidates.find((t) => t.isApproved) || taglineCandidates[0] || null;

    const dimensions = [
      {
        key: 'brandDna',
        label: 'Brand DNA',
        weight: 20,
        score: dna ? (dna.isApproved ? 20 : 14) : 0,
        status: dna ? (dna.isApproved ? 'COMPLETE' : 'DRAFT') : 'MISSING',
        detail: dna ? `${dna.brandName} (${dna.isApproved ? 'Approved' : 'Pending approval'})` : 'No Brand DNA created yet',
      },
      {
        key: 'competitors',
        label: 'Competitor Benchmark',
        weight: 20,
        score: Math.min(20, competitors.length * 10),
        status: competitors.length >= 2 ? 'COMPLETE' : competitors.length === 1 ? 'PARTIAL' : 'MISSING',
        detail: `${competitors.length} competitor(s) logged (target >= 2)`,
      },
      {
        key: 'personas',
        label: 'Audience Personas',
        weight: 20,
        score: Math.min(20, personas.length * 10),
        status: personas.length >= 2 ? 'COMPLETE' : personas.length === 1 ? 'PARTIAL' : 'MISSING',
        detail: `${personas.length} persona(s) mapped (target >= 2)`,
      },
      {
        key: 'positioning',
        label: 'Brand Positioning',
        weight: 20,
        score: activePositioning ? (activePositioning.isApproved ? 20 : 13) : 0,
        status: activePositioning ? (activePositioning.isApproved ? 'COMPLETE' : 'DRAFT') : 'MISSING',
        detail: activePositioning ? (activePositioning.isApproved ? 'Approved positioning statement' : 'Draft positioning pending sign-off') : 'No positioning statement generated',
      },
      {
        key: 'naming',
        label: 'Brand Naming',
        weight: 10,
        score: namingCandidates.some((n) => n.isApproved) ? 10 : namingCandidates.length > 0 ? 6 : 0,
        status: namingCandidates.some((n) => n.isApproved) ? 'COMPLETE' : namingCandidates.length > 0 ? 'DRAFT' : 'MISSING',
        detail: `${namingCandidates.length} naming candidate(s)`,
      },
      {
        key: 'taglines',
        label: 'Brand Tagline',
        weight: 10,
        score: taglineCandidates.some((t) => t.isApproved) ? 10 : taglineCandidates.length > 0 ? 6 : 0,
        status: taglineCandidates.some((t) => t.isApproved) ? 'COMPLETE' : taglineCandidates.length > 0 ? 'DRAFT' : 'MISSING',
        detail: `${taglineCandidates.length} tagline candidate(s)`,
      },
    ];

    const maturityScore = dimensions.reduce((sum, d) => sum + d.score, 0);
    const maturityTier =
      maturityScore >= 85
        ? 'Launch-Ready'
        : maturityScore >= 60
          ? 'Strong'
          : maturityScore >= 30
            ? 'Developing'
            : 'Initial';

    const gapChecklist = dimensions
      .filter((d) => d.status !== 'COMPLETE')
      .map((d) => ({
        dimension: d.label,
        status: d.status,
        gap: d.detail,
        recommendedAction:
          d.key === 'brandDna'
            ? 'Generate and approve Brand DNA before locking visual tokens.'
            : d.key === 'competitors'
              ? 'Add at least 2 competitors and run comparative analysis.'
              : d.key === 'personas'
                ? 'Generate or define at least 2 target audience personas.'
                : d.key === 'positioning'
                  ? 'Generate and approve a formal Brand Positioning statement.'
                  : d.key === 'naming'
                    ? 'Generate naming candidates and approve the final brand name.'
                    : 'Generate tagline candidates and approve the primary tagline.',
      }));

    const swot = await this.generateSwotAnalysis(workspaceId, projectId);
    const brandName = dna?.brandName || approvedName?.brandName || project.name;

    const executiveSummary = {
      headline: `${brandName} — Strategic Executive Brief`,
      industry: project.industry || 'Creative & Brand Studio',
      positioningStatement:
        activePositioning?.positioningStmt ||
        `${brandName} delivers structured visual identity and production-ready creative assets.`,
      approvedTagline: approvedTagline?.tagline || null,
      targetAudienceSnapshot:
        personas.length > 0
          ? personas.slice(0, 3).map((p) => p.personaName).join(', ')
          : 'Target audience personas pending definition',
      competitiveLandscape:
        competitors.length > 0
          ? competitors.slice(0, 4).map((c) => c.name).join(', ')
          : 'No competitors benchmarked yet',
      keyStrengths: swot.strengths.slice(0, 3),
      immediatePriorities:
        gapChecklist.length > 0
          ? gapChecklist.slice(0, 3).map((g) => g.recommendedAction)
          : ['All core strategy pillars are complete — proceed to campaign execution & brand book export.'],
    };

    return {
      projectId,
      brandName,
      maturityScore,
      maturityTier,
      dimensions,
      gapChecklist,
      executiveSummary,
      generatedAt: new Date().toISOString(),
    };
  }

  /** Pilar 5 #437: Export Competitor Matrix & SWOT as Markdown or CSV */
  async exportStrategyMatrix(
    workspaceId: string,
    projectId: string,
    format: 'markdown' | 'csv' = 'markdown',
  ) {
    const { project, competitors, personas, positionings } = await this.loadStrategyContext(workspaceId, projectId);
    const swot = await this.generateSwotAnalysis(workspaceId, projectId);
    const brandName = project.brandDnas[0]?.brandName || project.name;
    const slug = project.slug || project.id;

    const csvEscape = (value: unknown) => {
      const str = String(value ?? '').replace(/\r?\n/g, ' ');
      return /[",]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    };

    if (format === 'csv') {
      const lines: string[] = [];
      lines.push(['Section', 'Name / Category', 'Positioning / Summary', 'Strengths', 'Weaknesses / Threats'].map(csvEscape).join(','));

      if (competitors.length === 0) {
        lines.push(['Competitor', 'None logged', 'Add competitors for benchmark', '-', '-'].map(csvEscape).join(','));
      } else {
        for (const c of competitors) {
          lines.push(
            [
              'Competitor',
              c.name,
              c.positioning || c.website || '-',
              c.strengthsJson || '-',
              c.weaknessesJson || '-',
            ]
              .map(csvEscape)
              .join(','),
          );
        }
      }

      for (const s of swot.strengths) {
        lines.push(['SWOT - Strength', brandName, s, s, '-'].map(csvEscape).join(','));
      }
      for (const w of swot.weaknesses) {
        lines.push(['SWOT - Weakness', brandName, w, '-', w].map(csvEscape).join(','));
      }
      for (const o of swot.opportunities) {
        lines.push(['SWOT - Opportunity', brandName, o, o, '-'].map(csvEscape).join(','));
      }
      for (const t of swot.threats) {
        lines.push(['SWOT - Threat', brandName, t, '-', t].map(csvEscape).join(','));
      }

      return {
        format: 'csv' as const,
        mimeType: 'text/csv; charset=utf-8',
        filename: `${slug}-strategy-matrix.csv`,
        content: lines.join('\n'),
      };
    }

    const pos = positionings[0];
    const mdLines: string[] = [
      `# ${brandName} — Strategy & Competitor Matrix`,
      '',
      `- **Project**: ${project.name}`,
      `- **Industry**: ${project.industry || 'General'}`,
      `- **Positioning**: ${pos?.positioningStmt || '_Pending positioning statement_'}`,
      `- **Personas Mapped**: ${personas.length}`,
      '',
      '## Competitor Matrix',
      '',
      '| Competitor | Website / Positioning | Strengths | Weaknesses |',
      '| --- | --- | --- | --- |',
    ];

    if (competitors.length === 0) {
      mdLines.push('| _No competitors logged_ | - | - | - |');
    } else {
      for (const c of competitors) {
        const clean = (v: unknown) => String(v ?? '-').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
        mdLines.push(`| ${clean(c.name)} | ${clean(c.positioning || c.website)} | ${clean(c.strengthsJson)} | ${clean(c.weaknessesJson)} |`);
      }
    }

    mdLines.push(
      '',
      '## SWOT Analysis',
      '',
      '### Strengths',
      ...swot.strengths.map((s) => `- ${s}`),
      '',
      '### Weaknesses',
      ...swot.weaknesses.map((w) => `- ${w}`),
      '',
      '### Opportunities',
      ...swot.opportunities.map((o) => `- ${o}`),
      '',
      '### Threats',
      ...swot.threats.map((t) => `- ${t}`),
      '',
    );

    return {
      format: 'markdown' as const,
      mimeType: 'text/markdown; charset=utf-8',
      filename: `${slug}-strategy-matrix.md`,
      content: mdLines.join('\n'),
    };
  }
}
