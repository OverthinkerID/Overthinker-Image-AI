import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../dist/app.js';
import { AppError, errorHandler } from '../dist/middleware/errorHandler.js';
import { redactSensitiveFields, requestContextMiddleware } from '../dist/middleware/requestContext.js';
import { healthRouter } from '../dist/modules/health/health.routes.js';
import { buildPaginatedMeta, parsePaginationQuery } from '../dist/utils/pagination.js';
import { TtlCache } from '../dist/utils/ttlCache.js';

function createMockRes() {
  const headers = {};
  const listeners = {};
  return {
    statusCode: 200,
    body: undefined,
    headers,
    setHeader(k, v) {
      headers[String(k).toLowerCase()] = String(v);
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    on(event, fn) {
      listeners[event] = listeners[event] || [];
      listeners[event].push(fn);
    },
  };
}

test('Pilar 8 (0701-0800): Request Correlation ID, Redaction, TTL Cache, Pagination & Health Probes', async () => {
  // 1. Sensitive field redaction
  const redacted = redactSensitiveFields({
    user: 'andi',
    password: 'secret-password',
    nested: { apiKey: 'sk-1234', safeField: 'ok' },
  });
  assert.equal(redacted.user, 'andi');
  assert.equal(redacted.password, '[REDACTED]');
  assert.equal(redacted.nested.apiKey, '[REDACTED]');
  assert.equal(redacted.nested.safeField, 'ok');

  // 2. In-memory TTL cache
  const cache = new TtlCache(5000);
  let calls = 0;
  const v1 = await cache.getOrSet('k1', () => {
    calls++;
    return { ok: true };
  });
  const v2 = await cache.getOrSet('k1', () => {
    calls++;
    return { ok: false };
  });
  assert.equal(calls, 1);
  assert.deepEqual(v1, v2);
  assert.equal(cache.stats().hits, 1);
  assert.equal(cache.stats().misses, 1);

  // 3. Pagination helper
  const pg = parsePaginationQuery({ page: '2', limit: '25' });
  assert.deepEqual(pg, { page: 2, limit: 25, skip: 25 });
  const meta = buildPaginatedMeta(60, pg.page, pg.limit);
  assert.equal(meta.totalPages, 3);
  assert.equal(meta.hasNext, true);
  assert.equal(meta.hasPrev, true);

  // 4. Request Correlation ID + Error Handler integration
  const req = {
    method: 'GET',
    originalUrl: '/api/v1/health/live',
    header(name) {
      return name.toLowerCase() === 'x-request-id' ? 'req-pilar8-test' : undefined;
    },
  };
  const res = createMockRes();
  let nextCalled = false;
  requestContextMiddleware(req, res, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(req.requestId, 'req-pilar8-test');
  assert.equal(res.headers['x-request-id'], 'req-pilar8-test');

  const errRes = createMockRes();
  errorHandler(new AppError(400, 'BAD_INPUT', 'Invalid payload'), req, errRes, () => {});
  assert.equal(errRes.statusCode, 400);
  assert.equal(errRes.body.error.requestId, 'req-pilar8-test');

  // 5. Health Liveness & Readiness handlers + App creation
  const app = createApp();
  assert.ok(app);

  const liveLayer = healthRouter.stack.find((l) => l.route && l.route.path === '/live');
  const readyLayer = healthRouter.stack.find((l) => l.route && l.route.path === '/ready');
  assert.ok(liveLayer, '/live route should be registered');
  assert.ok(readyLayer, '/ready route should be registered');

  const liveRes = createMockRes();
  await liveLayer.route.stack[0].handle(req, liveRes);
  assert.equal(liveRes.statusCode, 200);
  assert.equal(liveRes.body.status, 'alive');

  const readyRes = createMockRes();
  await readyLayer.route.stack[0].handle(req, readyRes);
  assert.equal(readyRes.body.checks.database, 'ok');
});
