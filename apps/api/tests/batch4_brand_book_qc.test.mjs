import assert from 'node:assert/strict';
import test from 'node:test';
import { prisma } from '../dist/db/client.js';
import { BrandGuidelinesService } from '../dist/modules/guidelines/guidelines.service.js';
import { BrandBookToolsService } from '../dist/modules/mockups/brandBookTools.service.js';

test('Batch 4 (Fitur 31-40): Interactive HTML Brand Book Export & Auto Deliverable QC Audit', async () => {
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
      name: 'Batch4 Test Brand',
      slug: `batch4-test-${Date.now()}`,
      industry: 'Creative Studio',
      description: 'Authentic olive-green creative AI studio.',
      status: 'ACTIVE',
    },
  });

  try {
    const guideline = await guidelines.generateGuidelines(project.id);
    assert.equal(guideline.sections.length, 20);

    // 1. Export Interactive HTML Brand Book
    const htmlOut = await tools.exportGuidelinesHtml(project.id, guideline.id);
    assert.ok(htmlOut.filename.endsWith('.html'));
    assert.ok(htmlOut.html.includes('Batch4 Test Brand Brand Guidelines'));
    assert.ok(htmlOut.html.includes('1. Cover'));
    assert.ok(htmlOut.html.includes('20. Brand Consistency Rules'));

    // 2. Run Auto Deliverable QC Audit
    const qc = await tools.runBrandDeliverableQc(project.id);
    assert.equal(qc.totalChecks, 8);
    assert.ok(qc.readinessScore >= 0 && qc.readinessScore <= 100);
    assert.equal(qc.checks.find((c) => c.key === 'brand_guidelines')?.passed, true);
  } finally {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
  }
});
