import assert from 'node:assert/strict';
import test from 'node:test';
import { prisma } from '../dist/db/client.js';
import { createContentCalendar, scheduleCalendarItem } from '../dist/modules/marketing/marketing.service.js';
import { MarketingToolsService } from '../dist/modules/marketing/marketingTools.service.js';

test('Pilar 6 (0501-0600): Copy Compliance Guard, Break-Even ROAS, Calendar CSV/ICS Export & KOL/Carousel Brief', async () => {
  const tools = new MarketingToolsService();

  // 1. Copy Compliance & Character Limit Guard
  const passAudit = tools.auditCopyCompliance({
    platform: 'X_TWITTER',
    text: 'Brand kit siap pakai dalam hitungan menit dengan OIA Studio.',
    isPaidAd: true,
  });
  assert.equal(passAudit.status, 'PASS');
  assert.equal(passAudit.withinLimit, true);

  const failAudit = tools.auditCopyCompliance({
    platform: 'X_TWITTER',
    text: `${'A'.repeat(290)} 100% GUARANTEED instant miracle!!!!`,
    isPaidAd: true,
  });
  assert.equal(failAudit.status, 'FAIL');
  assert.equal(failAudit.withinLimit, false);
  assert.ok(failAudit.warnings.some((w) => w.code === 'CHAR_LIMIT_EXCEEDED'));
  assert.ok(failAudit.warnings.some((w) => w.code === 'PROHIBITED_CLAIM'));

  // 2. Break-Even ROAS & Ad Profitability Calculator
  const roas = tools.calculateBreakEvenRoas({
    sellingPrice: 200000,
    cogs: 70000,
    paymentAndPlatformFeePct: 5,
    shippingCost: 10000,
    targetNetMarginPct: 20,
    currency: 'IDR',
  });
  // contributionMargin = 200000 - 70000 - 10000 - 10000 = 110000 (55%) => breakEvenRoas = 1.82
  assert.equal(roas.contributionMargin, 110000);
  assert.equal(roas.breakEvenRoas, 1.82);
  assert.equal(roas.maxAllowableCpa, 110000);
  assert.equal(roas.scenarios.length, 3);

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
      name: 'Pilar6 Test Brand',
      slug: `pilar6-test-${Date.now()}`,
      industry: 'D2C Skincare',
      status: 'ACTIVE',
    },
  });

  try {
    // 3. Content Calendar Export (CSV & ICS)
    const cal = await createContentCalendar(workspace.id, project.id, {
      name: 'Q1 Launch Calendar',
      timezone: 'Asia/Jakarta',
      viewMode: 'MONTHLY',
    });
    await scheduleCalendarItem(workspace.id, cal.id, {
      title: 'Teaser Reel',
      platform: 'INSTAGRAM',
      scheduledAt: '2026-12-20T09:00:00.000Z',
      notes: 'Use olive palette',
    });

    const csvOut = await tools.exportCalendar(workspace.id, project.id, cal.id, 'csv');
    assert.equal(csvOut.format, 'csv');
    assert.equal(csvOut.itemCount, 1);
    assert.ok(csvOut.content.includes('Teaser Reel'));

    const icsOut = await tools.exportCalendar(workspace.id, project.id, cal.id, 'ics');
    assert.equal(icsOut.format, 'ics');
    assert.ok(icsOut.content.includes('BEGIN:VCALENDAR'));
    assert.ok(icsOut.content.includes('BEGIN:VEVENT'));
    assert.ok(icsOut.content.includes('[INSTAGRAM] Teaser Reel'));

    // 4. Carousel & KOL Brief Generator
    const carousel = await tools.generateKolOrCarouselBrief(workspace.id, project.id, {
      mode: 'CAROUSEL',
      topic: 'Konsistensi Brand UMKM',
      platform: 'INSTAGRAM',
    });
    assert.equal(carousel.mode, 'CAROUSEL');
    assert.equal(carousel.slideCount, 6);

    const kol = await tools.generateKolOrCarouselBrief(workspace.id, project.id, {
      mode: 'KOL',
      topic: 'Unboxing Packaging Baru',
      platform: 'TIKTOK',
      creatorTier: 'Nano-KOL',
    });
    assert.equal(kol.mode, 'KOL');
    assert.ok(kol.deliverables.length >= 2);
    assert.ok(kol.mandatoryTags.includes('#Ad'));
  } finally {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
  }
});
