import assert from 'node:assert/strict';
import test from 'node:test';
import { prisma } from '../dist/db/client.js';
import { EcosystemSyncService } from '../dist/modules/projects/ecosystemSync.service.js';
import { formatPrometheusMetrics, getMetricsSnapshot, recordHttpMetric } from '../dist/utils/metrics.js';

test('Pilar 10 (0901-1000): Prometheus Metrics & Overthinker Ecosystem Sync Exporter', async () => {
  // 1. Prometheus Metrics Collector & Formatter
  recordHttpMetric(200, 14);
  recordHttpMetric(500, 46);
  const snap = getMetricsSnapshot();
  assert.ok(snap.httpRequestsTotal >= 2);
  assert.ok(snap.httpRequestsErrorsTotal >= 1);
  assert.ok(snap.httpDurationAvgMs >= 0);

  const promText = formatPrometheusMetrics();
  assert.ok(promText.includes('oia_http_requests_total'));
  assert.ok(promText.includes('process_resident_memory_bytes'));

  // 2. Ecosystem Sync Exporter (Reels, Thumbnail Studio, Voice Engine, OverNotch)
  const sync = new EcosystemSyncService();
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
      name: 'Pilar10 Test Brand',
      slug: `pilar10-test-${Date.now()}`,
      industry: 'AI Creative Studio',
      status: 'ACTIVE',
    },
  });

  try {
    const allSync = await sync.buildEcosystemSyncPayload(workspace.id, project.id);
    assert.equal(allSync.target, 'ALL');
    assert.equal(allSync.payload.OVERTHINKER_REELS.schema, 'oia-to-reels-v1');
    assert.equal(allSync.payload.AI_THUMBNAIL_STUDIO.dimensions, '1280x720');
    assert.equal(allSync.payload.OVERTHINKER_VOICE_ENGINE.defaultLanguage, 'id-ID');
    assert.equal(allSync.payload.OVERNOTCH.projectId, project.id);

    const reelsOnly = await sync.buildEcosystemSyncPayload(workspace.id, project.id, 'OVERTHINKER_REELS');
    assert.equal(reelsOnly.target, 'OVERTHINKER_REELS');
    assert.ok(reelsOnly.payload.OVERTHINKER_REELS);
    assert.equal(reelsOnly.payload.OVERNOTCH, undefined);
  } finally {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
  }
});
