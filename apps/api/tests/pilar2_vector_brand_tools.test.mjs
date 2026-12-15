import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { prisma } from '../dist/db/client.js';
import { LogosService } from '../dist/modules/logos/logos.service.js';
import { LogoVaultToolsService } from '../dist/modules/logos/logoVaultTools.service.js';
import { BrandKitToolsService } from '../dist/modules/design-engine/brandKitTools.service.js';

test('Pilar 2: SVG Inspector/Sanitizer, Monochrome Converter, Pattern Tile, Color Tokens, Colorblind Sim & Brand Health', async () => {
  const logosService = new LogosService();
  const vaultTools = new LogoVaultToolsService();
  const brandKitTools = new BrandKitToolsService();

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
      name: 'Pilar 2 Brand Test',
      slug: `pilar2-brand-test-${Date.now()}`,
      industry: 'Creative Tech',
      status: 'ACTIVE',
    },
  });

  try {
    // Upload an SVG with metadata + unsafe script/handler to verify inspector & sanitizer
    const dirtySvg = Buffer.from(
      `<!-- editor comment --><svg viewBox="0 0 100 100" width="100" height="100"><script>alert(1)</script><circle cx="50" cy="50" r="40" fill="#394F29" onclick="evil()" /><path d="M10 10 L90 90" stroke="#A7D487" /></svg>`,
      'utf8',
    );

    const svgLogo = await logosService.uploadOriginalLogo({
      projectId: project.id,
      file: {
        fieldname: 'file',
        originalname: 'dirty-logo.svg',
        encoding: '7bit',
        mimetype: 'image/svg+xml',
        buffer: dirtySvg,
        size: dirtySvg.length,
      },
      isPrimary: true,
    });

    const pngBuf = await sharp({
      create: { width: 96, height: 96, channels: 4, background: { r: 57, g: 79, b: 41, alpha: 1 } },
    })
      .png()
      .toBuffer();

    const pngLogo = await logosService.uploadOriginalLogo({
      projectId: project.id,
      file: {
        fieldname: 'file',
        originalname: 'emblem.png',
        encoding: '7bit',
        mimetype: 'image/png',
        buffer: pngBuf,
        size: pngBuf.length,
      },
      isPrimary: false,
    });

    // 1. SVG Metadata & Security Sanitizer
    const svgAudit = await vaultTools.inspectAndSanitizeSvg(project.id, svgLogo.id);
    assert.equal(svgAudit.metadata.viewBox, '0 0 100 100');
    assert.equal(svgAudit.metadata.elementCounts.circle, 1);
    assert.equal(svgAudit.metadata.elementCounts.path, 1);
    assert.equal(svgAudit.security.isClean, false);
    assert.ok(svgAudit.security.findings.length >= 2);
    assert.ok(!svgAudit.sanitizedSvg.includes('<script'));
    assert.ok(!svgAudit.sanitizedSvg.includes('onclick='));

    // 2. Monochrome Dark & Light Converter
    const monoDark = await vaultTools.convertLogoMonochrome(project.id, pngLogo.id, 'dark');
    assert.equal(monoDark.hex, '#111827');
    assert.equal(monoDark.asset.assetType, 'PNG');

    const monoLight = await vaultTools.convertLogoMonochrome(project.id, pngLogo.id, 'light');
    assert.equal(monoLight.hex, '#FFFFFF');

    // 3. Seamless Brand Pattern Tile
    const pattern = await vaultTools.generateBrandPatternTile(project.id, svgLogo.id, {
      bgHex: '#10120F',
      fgHex: '#A7D487',
      tileSize: 80,
    });
    assert.ok(pattern.svgContent.includes('<pattern id="oia-brand-tile"'));
    assert.equal(pattern.tileSize, 80);

    // 4. 10-Step Brand Color Tokens & CMYK
    const tokens = await brandKitTools.generateBrandColorTokens(project.id, '#394F29');
    assert.equal(tokens.scale['500'], '#394F29');
    assert.equal(Object.keys(tokens.scale).length, 11);
    assert.ok(tokens.cssVariables.includes('--brand-primary-500: #394F29;'));
    assert.ok(tokens.cmyk.k >= 0);

    // 5. Color Blindness Simulator
    const cb = await brandKitTools.simulateColorBlindness(project.id, ['#394F29', '#A7D487']);
    assert.equal(cb.colorsEvaluated, 2);
    assert.ok(/^#[0-9A-F]{6}$/.test(cb.simulations[0].protanopia));
    assert.ok(/^#[0-9A-F]{6}$/.test(cb.simulations[0].deuteranopia));
    assert.ok(/^#[0-9A-F]{6}$/.test(cb.simulations[0].tritanopia));

    // 6. Brand Identity Health Score
    const health = await brandKitTools.auditBrandIdentityHealth(project.id);
    assert.ok(health.score >= 35); // Primary logo (20) + SVG vector (15)
    assert.equal(health.checks.length, 6);
    assert.ok(health.recommendations.length > 0);
  } finally {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
    const projDir = path.resolve(process.cwd(), 'storage', 'projects', project.id);
    await fs.rm(projDir, { recursive: true, force: true }).catch(() => {});
  }
});
