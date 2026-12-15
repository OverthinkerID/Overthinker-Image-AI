import assert from 'node:assert/strict';
import test from 'node:test';
import { prisma } from '../dist/db/client.js';
import { DirectorToolsService } from '../dist/modules/creative-director/directorTools.service.js';

test('Batch 5 (Fitur 41-50): Art Direction Moodboard, Design Rationale Writer & Image Prompt Refiner', async () => {
  const tools = new DirectorToolsService();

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
      name: 'Batch5 Test Brand',
      slug: `batch5-test-${Date.now()}`,
      industry: 'AI Creative Studio',
      status: 'ACTIVE',
    },
  });

  try {
    // 1. Art Direction Moodboard
    const moodboard = await tools.generateMoodboard(workspace.id, project.id, 'Editorial Olive Minimalism');
    assert.equal(moodboard.brandName, 'Batch5 Test Brand');
    assert.ok(moodboard.palette.length >= 4);
    assert.ok(moodboard.texturesAndMaterials.length >= 3);

    // 2. Design Rationale Writer (ID & EN)
    const rationaleId = await tools.writeDesignRationale(workspace.id, project.id, { language: 'id', focus: 'Ribbon Ligature' });
    assert.equal(rationaleId.language, 'id');
    assert.equal(rationaleId.sections.length, 3);
    assert.ok(rationaleId.sections[0].body.includes('Ribbon Ligature'));

    // 3. Prompt Refiner for Image AI
    const refined = await tools.refineImagePrompt(workspace.id, project.id, {
      idea: 'product bottle on dark basalt stone',
      target: 'FLUX',
      aspectRatio: '16:9',
    });
    assert.equal(refined.target, 'FLUX');
    assert.ok(refined.positivePrompt.includes('product bottle on dark basalt stone'));
    assert.ok(refined.negativePrompt.includes('watermark'));
  } finally {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
  }
});
