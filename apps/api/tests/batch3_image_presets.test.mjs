import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { prisma } from '../dist/db/client.js';
import { ImageEditorService } from '../dist/modules/image-editor/imageEditor.service.js';
import { ImageEditorPresetsService } from '../dist/modules/image-editor/imageEditorPresets.service.js';

test('Batch 3 (Fitur 21-30): Smart Aspect Presets, Brand Color Grading & Batch Resize + Watermark ZIP', async () => {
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
      name: 'Batch3 Test Brand',
      slug: `batch3-test-${Date.now()}`,
      industry: 'Design',
      status: 'ACTIVE',
    },
  });

  try {
    const samplePng = await sharp({
      create: { width: 400, height: 300, channels: 4, background: { r: 57, g: 79, b: 41, alpha: 1 } },
    })
      .png()
      .toBuffer();

    const editingProject = await editor.createFromUpload(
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
      'Batch3 Sample',
    );

    // 1. Smart Crop & Social Aspect Preset
    const aspectOut = await presets.applyAspectPreset(workspace.id, project.id, editingProject.id, {
      preset: 'IG_SQUARE',
    });
    const aspectMeta = await sharp(aspectOut.buffer).metadata();
    assert.equal(aspectMeta.width, 1080);
    assert.equal(aspectMeta.height, 1080);

    // 2. Brand Color Grading Preset
    const gradeOut = await presets.applyBrandColorGrade(workspace.id, project.id, editingProject.id, {
      grade: 'OIA_OLIVE',
    });
    assert.ok(gradeOut.buffer.length > 100);

    // 3. Batch Resize + Monochrome Watermark ZIP
    const zipOut = await presets.batchResizeAndWatermark(workspace.id, project.id, editingProject.id, {
      presets: ['IG_SQUARE', 'YT_THUMBNAIL'],
      watermarkText: 'OIA STUDIO',
      watermarkOpacity: 0.4,
    });
    assert.equal(zipOut.count, 2);
    assert.ok(zipOut.filename.endsWith('.zip'));
    assert.ok(zipOut.zipBuffer.length > 1000);
  } finally {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
    const projDir = path.resolve(process.cwd(), 'storage', 'projects', project.id);
    await fs.rm(projDir, { recursive: true, force: true }).catch(() => {});
  }
});
