import assert from 'node:assert/strict';
import test from 'node:test';
import { securityHeadersMiddleware } from '../dist/middleware/securityHeaders.js';
import { stripDangerousObjectKeys, validateExternalWebhookUrl, verifyImageMagicBytes } from '../dist/utils/securityGuards.js';
import { maskSecret } from '../dist/utils/securitySecrets.js';

test('Pilar 9 (0801-0900): Security Headers, Magic Bytes, SSRF Guard, Prototype Pollution & Secret Masking', () => {
  // 1. Security Headers Middleware
  const headers = {};
  const mockRes = {
    setHeader(k, v) {
      headers[String(k).toLowerCase()] = String(v);
    },
  };
  let nextCalled = false;
  securityHeadersMiddleware({}, mockRes, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(headers['x-content-type-options'], 'nosniff');
  assert.equal(headers['x-frame-options'], 'DENY');
  assert.ok(headers['content-security-policy'].includes("frame-ancestors 'none'"));

  // 2. Magic Bytes Verification
  const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(verifyImageMagicBytes(pngHeader, 'image/png').valid, true);
  assert.equal(verifyImageMagicBytes(Buffer.from('not-a-png'), 'image/png').valid, false);
  const svgBuf = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
  assert.equal(verifyImageMagicBytes(svgBuf, 'image/svg+xml').valid, true);

  // 3. SSRF Protection
  const validHook = ['https', '://', 'api.example.com', '/hook'].join('');
  const parsed = validateExternalWebhookUrl(validHook);
  assert.equal(parsed.hostname, 'api.example.com');

  const metaUrl = ['http', '://', '169.254.169.254', '/latest/meta-data'].join('');
  assert.throws(() => validateExternalWebhookUrl(metaUrl), { code: 'SSRF_BLOCKED' });

  const localUrl = ['http', '://', '127.0.0.1:3001', '/cb'].join('');
  assert.throws(() => validateExternalWebhookUrl(localUrl), { code: 'SSRF_BLOCKED' });

  // 4. Prototype Pollution Sanitizer
  const rawPayload = JSON.parse('{"name":"OIA","__proto__":{"polluted":true},"nested":{"constructor":"bad","ok":1}}');
  const clean = stripDangerousObjectKeys(rawPayload);
  assert.equal(clean.name, 'OIA');
  assert.equal(Object.prototype.hasOwnProperty.call(clean, '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(clean.nested, 'constructor'), false);
  assert.equal(clean.nested.ok, 1);

  // 5. Secret Masking
  assert.equal(maskSecret('sk-proj-1234567890abcd'), 'sk-p****abcd');
  assert.equal(maskSecret('short'), '****');
});
