import assert from 'node:assert/strict';
import test from 'node:test';
import { HybridRouterService } from '../dist/modules/ai/hybridRouter.service.js';

test('Batch 10 (Fitur 91-100): Hybrid AI Router Consent Gate, Backup Listing & Security Audit', async () => {
  const service = new HybridRouterService();

  // 1. Cloud Consent Gate blocks cloud when consent is false
  const blocked = await service.routeAiTask({
    taskType: 'TEXT',
    preferCloud: true,
    cloudConsentGranted: false,
  });
  assert.equal(blocked.route, 'LOCAL_FALLBACK');
  assert.equal(blocked.cloudConsentVerified, false);

  // 2. Local routing works cleanly
  const local = await service.routeAiTask({
    taskType: 'ANALYSIS',
    preferCloud: false,
  });
  assert.equal(local.route, 'LOCAL');

  // 3. Backup list returns array without throwing
  const backups = service.listBackups();
  assert.ok(Array.isArray(backups));

  // 4. Security posture audit returns structured checks without leaking secrets
  const audit = service.runSecurityAudit();
  assert.equal(audit.totalChecks, 4);
  assert.ok(audit.passedCount >= 2);
});
