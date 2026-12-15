import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { prisma } from '../dist/db/client.js';
import { BrandGuidelinesService } from '../dist/modules/guidelines/guidelines.service.js';
import { BrandBookToolsService } from '../dist/modules/mockups/brandBookTools.service.js';

test('Pilar 4: Interactive HTML Brand Book, Packaging Dieline SVG, 3D Packaging Spec & Contact Sheet', async () => {
  const guidelines = new BrandGuidelinesService();
  const tools = new BrandBookToolsService();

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
      name: 'Pilar 4 BrandBook Test',
      slug: `pilar4-brandbook-test-${Date.now()}`,
      industry: 'Packaging & Retail',
      status: 'ACTIVE',
    },
  });

  try {
    const g = await guidelines.generateGuidelines(project.id);
    const htmlBook = await tools.exportGuidelinesHtml(project.id, g.id);
    assert.ok(htmlBook.html.includes('toggleTheme()'));
    assert.ok(htmlBook.html.includes('copyHex('));
    assert.ok(htmlBook.html.includes('data-theme="dark"'));

    const dieline = await tools.generatePackagingDieline(project.id, {
      widthMm: 120,
      heightMm: 180,
      depthMm: 60,
      bleedMm: 3,
    });
    assert.equal(dieline.dimensionsMm.widthMm, 120);
    assert.ok(dieline.svgContent.includes('<svg'));
    assert.ok(dieline.svgContent.includes('#D46A5E'));

    const spec3d = await tools.get3dPackagingSpec(project.id, {
      shape: 'bottle',
      finish: 'foil',
      lighting: 'dramatic',
    });
    assert.equal(spec3d.shape, 'bottle');
    assert.equal(spec3d.finish, 'foil');
    assert.equal(spec3d.material.metalness, 0.88);

    const contactSheet = await tools.generateMockupContactSheet(project.id);
    assert.ok(contactSheet.html.includes('Mockup Contact Sheet'));
  } finally {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
    const projDir = path.resolve(process.cwd(), 'storage', 'projects', project.id);
    await fs.rm(projDir, { recursive: true, force: true }).catch(() => {});
  }
});
