import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { prisma } from '../dist/db/client.js';
import { ImageEditorService } from '../dist/modules/image-editor/imageEditor.service.js';
import { ImageEditorPresetsService } from '../dist/modules/image-editor/imageEditorPresets.service.js';

test('Pilar 3: RGB Histogram/DPI, Operation Graph, Die-Cut Sticker & Export Size Estimator', async () => {
  const editor = new ImageEditorService();
  const presets = new ImageEditorPresetsService();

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
      name: 'Pilar 3 Editor Test',
      slug: `pilar3-editor-test-${Date.now()}`,
      industry: 'Photography',
      status: 'ACTIVE',
    },
  });

  try {
    const samplePng = await sharp({
      create: { width: 200, height: 150, channels: 4, background: { r: 57, g: 79, b: 41, alpha: 1 } },
    })
      .png()
      .toBuffer();

    const editingProj = await editor.createFromUpload(
      workspace.id,
      project.id,
      owner.id,
      {
        fieldname: 'file',
        originalname: 'sample.png',
        encoding: '7bit',
        mimetype: 'image/png',
        buffer: samplePng,
        size: samplePng.length,
      },
      'Pilar 3 Test Canvas',
    );

    // 1. Histogram RGB & DPI Inspector
    const hist = await presets.inspectHistogramAndDpi(workspace.id, project.id, editingProj.id);
    assert.equal(hist.dimensions.width, 200);
    assert.equal(hist.dimensions.height, 150);
    assert.equal(hist.histogram16Bins.red.length, 16);
    assert.equal(hist.histogram16Bins.luminance.length, 16);
    assert.ok(hist.maxPrintSizeAt300DpiMm.widthMm > 0);

    // 2. Non-Destructive Operation Graph
    const graphOut = await presets.executeOperationGraph(
      workspace.id,
      project.id,
      editingProj.id,
      [
        { op: 'modulate', brightness: 1.05, saturation: 1.1 },
        { op: 'gradientOverlay', opacity: 0.5, colorHex: '#10120F' },
        { op: 'filmGrain' },
        { op: 'sharpen' },
      ],
    );
    assert.equal(graphOut.appliedOperations.length, 4);
    assert.ok(graphOut.buffer.length > 0);

    // 3. Die-Cut Border Sticker
    const sticker = await presets.generateDieCutSticker(workspace.id, project.id, editingProj.id, {
      borderPx: 16,
      borderColor: '#FFFFFF',
    });
    assert.equal(sticker.width, 232);
    assert.equal(sticker.height, 182);

    // 4. Export Size Estimator
    const estimates = await presets.estimateExportSizes(workspace.id, project.id, editingProj.id);
    assert.equal(estimates.estimates.length, 4);
    assert.ok(estimates.estimates.every((e) => e.bytes > 0));
  } finally {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
    const projDir = path.resolve(process.cwd(), 'storage', 'projects', project.id);
    await fs.rm(projDir, { recursive: true, force: true }).catch(() => {});
  }
});
