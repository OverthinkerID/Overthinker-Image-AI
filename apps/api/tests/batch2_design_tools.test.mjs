import assert from 'node:assert/strict';
import test from 'node:test';
import { prisma } from '../dist/db/client.js';
import { BrandKitToolsService } from '../dist/modules/design-engine/brandKitTools.service.js';
import { computeWcagContrast } from '../dist/modules/design-engine/colorSystem.service.js';

test('Batch 2 (Fitur 11-20): WCAG 2.1 Contrast Guard & Brand Kit JSON Import/Export', async () => {
  const tools = new BrandKitToolsService();

  assert.equal(computeWcagContrast('#FFFFFF', '#000000').ratio, 21);
  assert.ok(computeWcagContrast('#F4F7F1', '#10120F').ratio >= 15);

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

  const ts = Date.now();
  const sourceProject = await prisma.project.create({
    data: { workspaceId: workspace.id, name: 'Batch2 Source', slug: `batch2-src-${ts}`, industry: 'AI', status: 'ACTIVE' },
  });
  const targetProject = await prisma.project.create({
    data: { workspaceId: workspace.id, name: 'Batch2 Target', slug: `batch2-tgt-${ts}`, industry: 'AI', status: 'ACTIVE' },
  });

  try {
    const imported = await tools.importBrandKitJson(sourceProject.id, {
      schema: 'oia-brandkit-v1',
      colors: [
        { group: 'primary', name: 'OIA Olive', hex: '#394F29' },
        { group: 'accent', name: 'OIA Lime', hex: '#A7D487' },
        { group: 'darkBg', name: 'Obsidian', hex: '#10120F' },
        { group: 'lightBg', name: 'Ivory', hex: '#F4F7F1' },
      ],
      typography: [
        { role: 'heading', fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSizePx: 32, lineHeight: 1.2 },
        { role: 'body', fontFamily: 'Inter', fontWeight: 400, fontSizePx: 16, lineHeight: 1.5 },
      ],
    });
    assert.equal(imported.importedColors, 4);
    assert.equal(imported.importedTypography, 2);

    const audit = await tools.auditColorSystemContrast(sourceProject.id);
    assert.equal(audit.overallStatus, 'AUDITED');
    assert.ok(audit.pairsChecked >= 4);
    assert.ok(audit.passingAA >= 2);

    const exported = await tools.exportBrandKitJson(sourceProject.id);
    assert.equal(exported.schema, 'oia-brandkit-v1');
    assert.equal(exported.colors.length, 4);
    assert.equal(exported.typography.length, 2);

    const reimported = await tools.importBrandKitJson(targetProject.id, exported);
    assert.equal(reimported.importedColors, 4);
    assert.equal(reimported.importedTypography, 2);
  } finally {
    await prisma.project.delete({ where: { id: sourceProject.id } }).catch(() => {});
    await prisma.project.delete({ where: { id: targetProject.id } }).catch(() => {});
  }
});
