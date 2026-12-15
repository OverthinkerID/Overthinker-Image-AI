import assert from 'node:assert/strict';
import test from 'node:test';
import { prisma } from '../dist/db/client.js';
import { createVideoProject, generateVideoScriptAndStoryboard } from '../dist/modules/video/videoStudio.service.js';
import { VideoToolsService } from '../dist/modules/video/videoTools.service.js';

test('Pilar 7 (0601-0700): Subtitle Validator, Safe-Zones, Duration Cutdowns & Render Estimator', async () => {
  const tools = new VideoToolsService();

  // 1. Subtitle Overlap Validator & VTT Formatter
  const overlapResult = tools.validateAndFormatSubtitles(
    [
      { startSec: 0, endSec: 2.5, text: 'First line.' },
      { startSec: 2.0, endSec: 4.0, text: 'Overlapping line.' },
    ],
    { format: 'VTT', autoFixOverlaps: true },
  );
  assert.equal(overlapResult.format, 'VTT');
  assert.equal(overlapResult.autoFixed, true);
  assert.ok(overlapResult.issues.some((i) => i.code === 'TIME_OVERLAP'));
  assert.equal(overlapResult.segments[1].startSec, 2.5);
  assert.ok(overlapResult.content.startsWith('WEBVTT'));

  // 2. Platform Safe-Zones
  const allZones = tools.getPlatformSafeZones();
  assert.ok(allZones.length >= 4);
  const tiktok = tools.getPlatformSafeZones('TIKTOK');
  assert.equal(tiktok[0].platform, 'TIKTOK');
  assert.equal(tiktok[0].aspectRatio, '9:16');

  // 3. Render Size & Bitrate Estimator
  const est1080 = tools.estimateRenderOutput({ durationSec: 30, resolution: '1080p', fps: 30, format: 'MP4' });
  const est480 = tools.estimateRenderOutput({ durationSec: 30, resolution: '480p', fps: 30, format: 'MP4' });
  assert.ok(est1080.estimatedSizeMb > est480.estimatedSizeMb);
  assert.equal(est1080.videoBitrateKbps, 8500);

  // 4. Multi-Duration Cutdowns (6s, 15s, 30s)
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
      name: 'Pilar7 Test Brand',
      slug: `pilar7-test-${Date.now()}`,
      industry: 'Creative Tech',
      status: 'ACTIVE',
    },
  });

  try {
    const vp = await createVideoProject(workspace.id, project.id, owner.id, {
      title: 'Brand Launch Teaser',
      aspectRatio: '9:16',
      durationSec: 30,
    });
    await generateVideoScriptAndStoryboard(workspace.id, project.id, vp.id, {
      language: 'id-ID',
      topic: 'Peluncuran Produk Baru',
    });

    const cutdowns = await tools.generateDurationCutdowns(workspace.id, project.id, vp.id);
    assert.equal(cutdowns.cutdowns.length, 3);
    assert.deepEqual(
      cutdowns.cutdowns.map((c) => c.targetDurationSec),
      [6, 15, 30],
    );
  } finally {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
  }
});
