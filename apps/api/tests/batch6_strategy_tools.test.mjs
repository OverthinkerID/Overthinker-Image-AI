import assert from 'node:assert/strict';
import test from 'node:test';
import { prisma } from '../dist/db/client.js';
import { StrategyToolsService } from '../dist/modules/strategy/strategyTools.service.js';

test('Batch 6 (Fitur 51-60): SWOT Strategist, Brand Messaging Guide & Strategy-to-Design Sync', async () => {
  const tools = new StrategyToolsService();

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
      name: 'Batch6 Test Brand',
      slug: `batch6-test-${Date.now()}`,
      industry: 'Fintech AI',
      status: 'ACTIVE',
    },
  });

  try {
    // 1. SWOT Analysis
    const swot = await tools.generateSwotAnalysis(workspace.id, project.id);
    assert.equal(swot.brandName, 'Batch6 Test Brand');
    assert.ok(swot.strengths.length >= 3);
    assert.ok(swot.riskMitigations.length >= 2);

    // 2. Brand Voice & Messaging Guide
    const guide = await tools.generateMessagingGuide(workspace.id, project.id, 'Authoritative, Crisp');
    assert.deepEqual(guide.tonePillars, ['Authoritative', 'Crisp']);
    assert.ok(guide.vocabularyRules.useWords.length >= 3);

    // 3. Strategy-to-Design Sync (with applyChanges = true)
    const synced = await tools.syncStrategyToDesign(workspace.id, project.id, true);
    assert.equal(synced.applied, true);
    assert.equal(synced.recommendations.primaryHex, '#0F172A');
    assert.ok((synced.appliedColorVersion || 0) >= 1);
    assert.ok((synced.appliedTypographyVersion || 0) >= 1);
  } finally {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
  }
});
