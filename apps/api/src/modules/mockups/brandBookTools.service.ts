import { prisma } from '../../db/client';
import { AppError } from '../../middleware/errorHandler';
import { safeJsonParse } from '../../utils/safeJson';
import type { ColorSwatchSpec } from '../design-engine/colorSystem.service';
import type { TypographyRoleSpec } from '../design-engine/typographySystem.service';

function escHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export class BrandBookToolsService {
  /** Fitur 37 + Pilar 4 (#341, #342, #343, #347): Interactive Self-Contained HTML Brand Book */
  async exportGuidelinesHtml(projectId: string, guidelineId: string) {
    const guideline = await prisma.brandGuideline.findFirst({
      where: { id: guidelineId, projectId },
      include: {
        sections: { orderBy: { orderIndex: 'asc' } },
        project: {
          include: {
            colorSystems: { orderBy: [{ isActive: 'desc' }, { version: 'desc' }], take: 1 },
            typographySystems: { orderBy: [{ isActive: 'desc' }, { version: 'desc' }], take: 1 },
          },
        },
      },
    });
    if (!guideline) {
      throw new AppError(404, 'GUIDELINE_NOT_FOUND', 'Brand guideline not found.');
    }

    const activeColor = guideline.project.colorSystems[0];
    const palettes = activeColor
      ? safeJsonParse<Record<string, ColorSwatchSpec[]>>(activeColor.palettesJson, {})
      : {};
    const swatches = Object.values(palettes).flat();

    const activeTypo = guideline.project.typographySystems[0];
    const roles = activeTypo
      ? safeJsonParse<Record<string, TypographyRoleSpec>>(activeTypo.rolesJson, {})
      : {};
    const typoList = Object.values(roles);

    const swatchCards = swatches
      .map(
        (c) => `
      <button type="button" class="swatch" onclick="copyHex('${escHtml(c.hex)}', this)">
        <div class="swatch-chip" style="background:${escHtml(c.hex)}"></div>
        <div class="swatch-meta">
          <strong>${escHtml(c.name)}</strong>
          <span>${escHtml(c.hex)} · ${escHtml(c.group)}</span>
          <small class="copy-hint">Click to copy HEX</small>
        </div>
      </button>`,
      )
      .join('\n');

    const typoCards = typoList
      .map(
        (t) => `
      <div class="typo-row">
        <div class="typo-meta">${escHtml(t.role)} · ${escHtml(t.fontFamily)} (${t.fontSizePx}px / ${t.fontWeight})</div>
        <div class="typo-sample" style="font-family:'${escHtml(t.fontFamily)}',sans-serif;font-weight:${t.fontWeight};font-size:${Math.min(34, Math.max(14, t.fontSizePx))}px">
          The quick brown fox jumps over the lazy dog — ${escHtml(guideline.project.name)}
        </div>
      </div>`,
      )
      .join('\n');

    const sectionCards = guideline.sections
      .map(
        (sec) => `
      <section class="card" id="sec-${escHtml(sec.sectionKey)}">
        <div class="card-head">
          <h2>${escHtml(sec.title)}</h2>
          ${sec.isPlaceholder ? '<span class="badge-warn">Needs Input</span>' : '<span class="badge-ok">Ready</span>'}
        </div>
        <p>${escHtml(sec.content).replace(/\n/g, '<br/>')}</p>
      </section>`,
      )
      .join('\n');

    const html = `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(guideline.title)} — Interactive Brand Book</title>
  <style>
    :root { --bg:#10120F; --surface:#191D17; --olive:#394F29; --lime:#A7D487; --ivory:#F4F7F1; --muted:#A4AD9C; }
    [data-theme="light"] { --bg:#F5F7F2; --surface:#FFFFFF; --olive:#394F29; --lime:#394F29; --ivory:#141812; --muted:#56604E; }
    * { box-sizing: border-box; }
    body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:var(--bg); color:var(--ivory); line-height:1.6; transition:background 180ms, color 180ms; }
    header { padding:36px 24px; border-bottom:1px solid var(--olive); background:var(--surface); }
    .head-row { display:flex; justify-content:space-between; align-items:center; gap:16px; flex-wrap:wrap; }
    .wrap { max-width:960px; margin:0 auto; padding:24px; }
    h1 { margin:0 0 8px; font-size:2rem; }
    .sub { color:var(--muted); margin:0; font-size:0.95rem; }
    .theme-btn { border:1px solid var(--olive); background:transparent; color:var(--ivory); padding:8px 14px; border-radius:10px; cursor:pointer; font-weight:600; }
    .swatches { display:grid; grid-template-columns:repeat(auto-fill,minmax(180px,1fr)); gap:12px; margin:24px 0; }
    .swatch { text-align:left; cursor:pointer; padding:0; background:var(--surface); border:1px solid rgba(167,212,135,0.22); border-radius:12px; overflow:hidden; color:inherit; }
    .swatch-chip { height:64px; }
    .swatch-meta { padding:10px 12px; font-size:0.85rem; display:flex; flex-direction:column; gap:2px; }
    .swatch-meta span, .copy-hint { color:var(--muted); font-size:0.78rem; }
    .card { background:var(--surface); border:1px solid rgba(167,212,135,0.18); border-radius:14px; padding:20px 24px; margin-bottom:16px; }
    .card-head { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:10px; }
    .card h2 { margin:0; font-size:1.15rem; color:var(--lime); }
    .badge-ok { font-size:0.75rem; padding:3px 10px; border-radius:999px; background:rgba(167,212,135,0.15); color:var(--lime); }
    .badge-warn { font-size:0.75rem; padding:3px 10px; border-radius:999px; background:rgba(245,158,11,0.15); color:#FBBF24; }
    .typo-input { width:100%; padding:10px 14px; border-radius:10px; border:1px solid rgba(167,212,135,0.25); background:var(--bg); color:var(--ivory); margin-bottom:12px; }
    .typo-row { padding:12px 0; border-top:1px solid rgba(167,212,135,0.12); }
    .typo-meta { font-size:0.75rem; color:var(--muted); margin-bottom:4px; }
  </style>
</head>
<body>
  <header>
    <div class="wrap head-row">
      <div>
        <h1>${escHtml(guideline.title)}</h1>
        <p class="sub">Interactive Brand Book · Version v${guideline.currentVersion} · ${guideline.sections.length} Sections</p>
      </div>
      <button type="button" class="theme-btn" onclick="toggleTheme()">Toggle Light / Dark</button>
    </div>
  </header>
  <main class="wrap">
    ${swatches.length > 0 ? `<div class="swatches">${swatchCards}</div>` : ''}
    ${
      typoList.length > 0
        ? `<section class="card"><h2>Live Typography Specimen</h2><input class="typo-input" placeholder="Type custom text to test brand typography..." oninput="updateSamples(this.value)" />${typoCards}</section>`
        : ''
    }
    ${sectionCards}
  </main>
  <script>
    function toggleTheme() {
      var el = document.documentElement;
      el.setAttribute('data-theme', el.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
    }
    function copyHex(hex, btn) {
      if (navigator.clipboard) navigator.clipboard.writeText(hex);
      var hint = btn.querySelector('.copy-hint');
      if (hint) { hint.textContent = 'Copied ' + hex; setTimeout(function(){ hint.textContent = 'Click to copy HEX'; }, 1200); }
    }
    function updateSamples(val) {
      var text = val.trim() || 'The quick brown fox jumps over the lazy dog';
      document.querySelectorAll('.typo-sample').forEach(function(el){ el.textContent = text; });
    }
  </script>
</body>
</html>`;

    const safeSlug = (guideline.project.name || 'oia')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    return {
      filename: `${safeSlug || 'oia'}-brand-guidelines-v${guideline.currentVersion}.html`,
      html,
    };
  }

  /** Fitur 40: Auto Quality Control (QC) Audit for Mockups & Guidelines */
  async runBrandDeliverableQc(projectId: string) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        logos: true,
        logoVariations: true,
        colorSystems: true,
        typographySystems: true,
        mockupDocuments: true,
        brandGuidelines: { include: { sections: true }, orderBy: { updatedAt: 'desc' }, take: 1 },
      },
    });
    if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');

    const presentationCount = await prisma.brandPresentation.count({ where: { projectId } });
    const latestGuideline = project.brandGuidelines[0] || null;
    const placeholderCount = latestGuideline
      ? latestGuideline.sections.filter((s) => s.isPlaceholder).length
      : 0;
    const renderedMockups = project.mockupDocuments.filter((m) => Boolean(m.renderedPath)).length;

    const checks = [
      { key: 'original_logo', label: 'Original Logo in Vault', passed: project.logos.length > 0 },
      { key: 'logo_variations', label: 'Logo Lockup Variations (>= 3)', passed: project.logoVariations.length >= 3 },
      { key: 'color_system', label: 'Color System Defined', passed: project.colorSystems.length > 0 },
      { key: 'typography_system', label: 'Typography System Defined', passed: project.typographySystems.length > 0 },
      { key: 'rendered_mockups', label: 'Rendered Mockup Scenes (>= 1)', passed: renderedMockups >= 1 },
      { key: 'brand_guidelines', label: 'Brand Guidelines Generated', passed: Boolean(latestGuideline) },
      { key: 'guidelines_complete', label: 'Zero Unfilled Guideline Placeholders', passed: Boolean(latestGuideline) && placeholderCount === 0 },
      { key: 'presentation_deck', label: 'Brand Presentation Deck Generated', passed: presentationCount > 0 },
    ];

    const passedCount = checks.filter((c) => c.passed).length;
    const readinessScore = Math.round((passedCount / checks.length) * 100);

    return {
      projectId,
      readinessScore,
      passedCount,
      totalChecks: checks.length,
      placeholderSectionsRemaining: placeholderCount,
      checks,
      status: readinessScore >= 85 ? 'COMMERCIAL_READY' : readinessScore >= 50 ? 'IN_PROGRESS' : 'DRAFT',
    };
  }

  /** Pilar 4 (#337): Packaging Dieline SVG Guide Generator */
  async generatePackagingDieline(
    projectId: string,
    params?: { widthMm?: number; heightMm?: number; depthMm?: number; bleedMm?: number },
  ) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');

    const w = Math.min(400, Math.max(40, Number(params?.widthMm || 100)));
    const h = Math.min(400, Math.max(40, Number(params?.heightMm || 150)));
    const d = Math.min(200, Math.max(20, Number(params?.depthMm || 50)));
    const bleed = Math.min(10, Math.max(2, Number(params?.bleedMm || 3)));

    const pad = 20;
    const totalW = pad * 2 + w * 2 + d * 2 + 15;
    const totalH = pad * 2 + h + d * 2;

    const x0 = pad + 15;
    const y0 = pad + d;

    const svgContent = [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}mm" height="${totalH}mm" viewBox="0 0 ${totalW} ${totalH}" role="img" aria-label="${escHtml(project.name)} Packaging Dieline">`,
      `  <rect width="${totalW}" height="${totalH}" fill="#10120F" />`,
      `  <!-- Bleed Zone (${bleed}mm) -->`,
      `  <rect x="${x0 - bleed}" y="${y0 - bleed}" width="${w * 2 + d * 2 + bleed * 2}" height="${h + bleed * 2}" fill="none" stroke="#A7D487" stroke-width="0.6" stroke-dasharray="2,2" />`,
      `  <!-- Cut Outer Box -->`,
      `  <rect x="${pad}" y="${y0}" width="15" height="${h}" fill="none" stroke="#D46A5E" stroke-width="0.9" />`,
      `  <rect x="${x0}" y="${y0}" width="${w * 2 + d * 2}" height="${h}" fill="none" stroke="#D46A5E" stroke-width="0.9" />`,
      `  <rect x="${x0}" y="${y0 - d}" width="${w}" height="${d}" fill="none" stroke="#D46A5E" stroke-width="0.9" />`,
      `  <rect x="${x0}" y="${y0 + h}" width="${w}" height="${d}" fill="none" stroke="#D46A5E" stroke-width="0.9" />`,
      `  <!-- Fold / Crease Lines -->`,
      `  <line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 + h}" stroke="#6F97B2" stroke-width="0.8" stroke-dasharray="3,2" />`,
      `  <line x1="${x0 + w}" y1="${y0}" x2="${x0 + w}" y2="${y0 + h}" stroke="#6F97B2" stroke-width="0.8" stroke-dasharray="3,2" />`,
      `  <line x1="${x0 + w + d}" y1="${y0}" x2="${x0 + w + d}" y2="${y0 + h}" stroke="#6F97B2" stroke-width="0.8" stroke-dasharray="3,2" />`,
      `  <line x1="${x0 + w * 2 + d}" y1="${y0}" x2="${x0 + w * 2 + d}" y2="${y0 + h}" stroke="#6F97B2" stroke-width="0.8" stroke-dasharray="3,2" />`,
      `  <text x="${pad}" y="12" fill="#F4F7F1" font-family="Arial,sans-serif" font-size="6">${escHtml(project.name)} · Dieline ${w}x${h}x${d}mm (Bleed ${bleed}mm)</text>`,
      `</svg>`,
    ].join('\n');

    return {
      projectId,
      dimensionsMm: { widthMm: w, heightMm: h, depthMm: d, bleedMm: bleed },
      sheetSizeMm: { widthMm: totalW, heightMm: totalH },
      legend: { cut: '#D46A5E', crease: '#6F97B2', bleed: '#A7D487' },
      svgContent,
    };
  }

  /** Pilar 4 (#305, #306): 3D Packaging Scene Descriptor (Three.js / GLTF) */
  async get3dPackagingSpec(
    projectId: string,
    params?: { shape?: 'box' | 'bottle' | 'pouch' | 'can'; finish?: 'matte' | 'glossy' | 'foil' | 'embossed'; lighting?: 'warm_daylight' | 'cool_studio' | 'dramatic' },
  ) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        colorSystems: { orderBy: [{ isActive: 'desc' }, { version: 'desc' }], take: 1 },
      },
    });
    if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');

    const activeColor = project.colorSystems[0];
    const palettes = activeColor
      ? safeJsonParse<Record<string, ColorSwatchSpec[]>>(activeColor.palettesJson, {})
      : {};
    const primaryHex = palettes.primary?.[0]?.hex || '#394F29';
    const accentHex = palettes.accent?.[0]?.hex || '#A7D487';

    const finish = params?.finish || 'matte';
    const materialMap = {
      matte: { roughness: 0.78, metalness: 0.05 },
      glossy: { roughness: 0.16, metalness: 0.1 },
      foil: { roughness: 0.22, metalness: 0.88 },
      embossed: { roughness: 0.55, metalness: 0.18 },
    }[finish];

    return {
      projectId,
      shape: params?.shape || 'box',
      finish,
      lighting: params?.lighting || 'cool_studio',
      material: {
        baseColorHex: primaryHex,
        accentColorHex: accentHex,
        ...materialMap,
      },
      camera: { fov: 38, autoRotate: true, orbitControls: true },
    };
  }

  /** Pilar 4 (#334): Printable Mockup Contact Sheet HTML */
  async generateMockupContactSheet(projectId: string) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { mockupDocuments: { orderBy: { createdAt: 'desc' } } },
    });
    if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found.');

    const cards = project.mockupDocuments
      .map(
        (m, idx) => `
      <div class="cell">
        <div class="cell-num">#${idx + 1}</div>
        <div class="cell-title">${escHtml(m.title)}</div>
        <div class="cell-meta">Status: ${m.renderedPath ? 'Rendered' : 'Draft'} · ${escHtml(m.createdAt.toISOString().slice(0, 10))}</div>
      </div>`,
      )
      .join('\n');

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escHtml(project.name)} — Mockup Contact Sheet</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 24px; color: #111; }
    h1 { margin: 0 0 4px; font-size: 1.4rem; }
    .sub { color: #555; font-size: 0.85rem; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
    .cell { border: 1px solid #ddd; border-radius: 10px; padding: 14px; break-inside: avoid; }
    .cell-num { font-size: 0.75rem; color: #394F29; font-weight: 700; }
    .cell-title { font-weight: 600; margin: 4px 0; }
    .cell-meta { font-size: 0.78rem; color: #666; }
  </style>
</head>
<body>
  <h1>${escHtml(project.name)} — Mockup Contact Sheet</h1>
  <p class="sub">Total Mockups: ${project.mockupDocuments.length}</p>
  <div class="grid">${cards || '<p>No mockups created yet.</p>'}</div>
</body>
</html>`;

    return {
      projectId,
      mockupCount: project.mockupDocuments.length,
      html,
    };
  }
}
