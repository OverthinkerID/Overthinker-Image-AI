import assert from 'node:assert/strict';
import test from 'node:test';
import { prisma } from '../dist/db/client.js';
import { DirectorToolsService } from '../dist/modules/creative-director/directorTools.service.js';
import { StrategyToolsService } from '../dist/modules/strategy/strategyTools.service.js';

test('Pilar 5 (0401-0500): Perspective Panel, 5-Min Pitch Script, Executive Summary & Matrix Export', async () => {
  const directorTools = new DirectorToolsService();
  const strategyTools = new StrategyToolsService();

  const owner = await prisma.user.upsert({
    where: { id: 'usr_local_owner' },
    update: {},
    create: { id: 'usr_local_owner', email: 'local@oia.studio', name: 'Local Owner', passwordHash: 'local' },
  });

  const workspace = await prisma.workspace.upsert({
    where: { id: 'ws_local_default' },
    update: {},
    create: { id: 'ws_local_default', name: 'Local Default', slug: 'local-default', ownerId: owner.id },
  });

  const project = await prisma.project.create({
    data: {
      workspaceId: workspace.id,
      name: 'Pilar5 Test Brand',
      slug: `pilar5-test-${Date.now()}`,
      industry: 'Specialty Coffee & Packaging',
      status: 'ACTIVE',
    },
  });

  try {
    // 1. Multi-Perspective Critique Panel (4 roles)
    const panel = await directorTools.runPerspectivePanel(workspace.id, project.id, {
      concept: 'Minimalist olive aluminum coffee tin with embossed ribbon mark',
      channel: 'Retail Packaging & Instagram',
      language: 'id',
    });
    assert.equal(panel.perspectives.length, 4);
    assert.deepEqual(
      panel.perspectives.map((p) => p.role),
      ['Desainer', 'Marketer', 'Klien', 'Konsumen'],
    );
    assert.ok(panel.overallScore >= 60 && panel.overallScore <= 100);
    assert.equal(panel.topPriorities.length, 4);

    // 2. 5-Minute Client Pitch Script
    const pitch = await directorTools.generatePitchScript(workspace.id, project.id, {
      clientName: 'Bapak Andi',
      durationMinutes: 5,
      language: 'id',
    });
    assert.equal(pitch.estimatedMinutes, 5);
    assert.equal(pitch.beats.length, 5);
    assert.ok(pitch.totalWordCount > 80);
    assert.ok(pitch.fullScript.includes('Bapak Andi'));

    // 3. Executive Summary & Strategy Maturity / Gap Audit
    const summary = await strategyTools.generateExecutiveSummaryAndGapAudit(workspace.id, project.id);
    assert.equal(summary.dimensions.length, 6);
    assert.ok(summary.maturityScore >= 0 && summary.maturityScore <= 100);
    assert.ok(summary.gapChecklist.length >= 1);
    assert.ok(summary.executiveSummary.headline.includes('Pilar5 Test Brand'));

    // 4. Strategy Matrix Export (Markdown & CSV)
    const mdExport = await strategyTools.exportStrategyMatrix(workspace.id, project.id, 'markdown');
    assert.equal(mdExport.format, 'markdown');
    assert.ok(mdExport.content.includes('## Competitor Matrix'));
    assert.ok(mdExport.content.includes('## SWOT Analysis'));

    const csvExport = await strategyTools.exportStrategyMatrix(workspace.id, project.id, 'csv');
    assert.equal(csvExport.format, 'csv');
    assert.ok(csvExport.content.startsWith('Section,Name / Category,'));
    assert.ok(csvExport.content.includes('SWOT - Strength'));
  } finally {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
  }
});
