import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { prisma } from '../dist/db/client.js';
import { LogosService } from '../dist/modules/logos/logos.service.js';
import { LogoVaultToolsService } from '../dist/modules/logos/logoVaultTools.service.js';

test('Batch 1 (Fitur 1-10): Vault Integrity, Readability Checker, Clean SVG Vectorizer, Favicon ZIP & Version Compare', async () => {
  const logosService = new LogosService();
  const tools = new LogoVaultToolsService();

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
      name: 'Batch1 Test Brand',
      slug: `batch1-test-brand-${Date.now()}`,
      industry: 'AI Design',
      status: 'ACTIVE',
    },
  });

  try {
    const pngA = await sharp({
      create: { width: 128, height: 128, channels: 4, background: { r: 21, g: 26, b: 18, alpha: 1 } },
    })
      .composite([
        {
          input: Buffer.from(
            '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><circle cx="64" cy="64" r="42" fill="#FFFFFF"/><rect x="52" y="48" width="24" height="32" fill="#A7D487"/></svg>',
          ),
          top: 0,
          left: 0,
        },
      ])
      .png()
      .toBuffer();

    const pngB = await sharp(pngA).resize(256, 256).png().toBuffer();

    const logoA = await logosService.uploadOriginalLogo({
      projectId: project.id,
      file: {
        fieldname: 'file',
        originalname: 'brand-v1.png',
        encoding: '7bit',
        mimetype: 'image/png',
        buffer: pngA,
        size: pngA.length,
      },
      isPrimary: true,
    });

    const logoB = await logosService.uploadOriginalLogo({
      projectId: project.id,
      file: {
        fieldname: 'file',
        originalname: 'brand-v2.png',
        encoding: '7bit',
        mimetype: 'image/png',
        buffer: pngB,
        size: pngB.length,
      },
      isPrimary: false,
    });

    // 1. Vault SHA-256 Integrity Check
    const integrity = await tools.verifyLogoIntegrity(project.id, logoA.id);
    assert.equal(integrity.intact, true);
    assert.equal(integrity.storedSha256, integrity.computedSha256);

    // 2. Readability & Clear Space 1x Check
    const readability = await tools.checkLogoReadability(project.id, logoA.id);
    assert.equal(readability.dimensions.width, 128);
    assert.equal(readability.scaleChecks.length, 3);
    assert.ok(readability.clearSpace.recommendedMarginPx >= 8);

    // 3. Clean Semantic SVG Vectorizer
    const vec = await tools.vectorizeLogoToSvg(project.id, logoA.id);
    assert.ok(vec.svgContent.includes('role="img"'));
    assert.ok(vec.svgContent.includes('<g id="logo-icon">'));
    assert.equal(vec.asset.assetType, 'SVG');

    // 4. Favicon & App Icon ZIP Packager
    const fav = await tools.generateFaviconPackage(project.id, logoA.id);
    assert.ok(fav.filename.endsWith('-favicon-pack.zip'));
    assert.ok(fav.zipBuffer.length > 500);

    // 5. Versioned Brand Snapshot Comparison
    const diff = await tools.compareLogoVersions(project.id, logoA.id, logoB.id);
    assert.equal(diff.identicalHash, false);
    assert.equal(diff.left.width, 128);
    assert.equal(diff.right.width, 256);
  } finally {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
    const projDir = path.resolve(process.cwd(), 'storage', 'projects', project.id);
    await fs.rm(projDir, { recursive: true, force: true }).catch(() => {});
  }
});
