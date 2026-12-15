import assert from 'node:assert/strict';
import test from 'node:test';
import { prisma } from '../dist/db/client.js';
import { MarketingToolsService } from '../dist/modules/marketing/marketingTools.service.js';
import { recordManualAnalytics } from '../dist/modules/marketing/publishingAnalytics.service.js';

test('Batch 7 (Fitur 61-70): UTM Link Builder & Campaign Channel Winner Evaluator', async () => {
  const tools = new MarketingToolsService();

  // 1. UTM Link Builder
  const utm = tools.buildUtmLinks({
    baseUrl: 'https://example.com/launch',
    campaignName: 'OIA Launch Q1',
    channels: ['instagram', 'google_ads', 'email'],
    contentVariant: 'hero_a',
  });
  assert.equal(utm.campaign, 'oia_launch_q1');
  assert.equal(utm.links.length, 3);
  assert.ok(utm.links[0].url.includes('utm_source=instagram'));
  assert.ok(utm.links[1].url.includes('utm_medium=cpc'));
  assert.ok(utm.links[2].url.includes('utm_medium=email'));

  // 2. Campaign Channel & ROAS Winner Evaluator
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
      name: 'Batch7 Test Brand',
      slug: `batch7-test-${Date.now()}`,
      industry: 'SaaS',
      status: 'ACTIVE',
    },
  });

  try {
    await recordManualAnalytics(workspace.id, project.id, {
      platform: 'INSTAGRAM',
      periodDate: '2026-12-10',
      impressions: 10000,
      reach: 8000,
      clicks: 450,
      engagements: 900,
      conversions: 25,
      spendCents: 10000,
      revenueCents: 45000,
    });
    await recordManualAnalytics(workspace.id, project.id, {
      platform: 'TIKTOK',
      periodDate: '2026-12-10',
      impressions: 12000,
      reach: 10000,
      clicks: 240,
      engagements: 600,
      conversions: 10,
      spendCents: 10000,
      revenueCents: 18000,
    });

    const evalOut = await tools.evaluateCampaignWinner(workspace.id, project.id);
    assert.equal(evalOut.channelsEvaluated, 2);
    assert.equal(evalOut.winner?.platform, 'INSTAGRAM');
    assert.equal(evalOut.winner?.roas, 4.5);
  } finally {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
  }
});
