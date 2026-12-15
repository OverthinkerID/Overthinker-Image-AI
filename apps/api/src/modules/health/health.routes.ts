import fs from 'node:fs';
import { Router } from 'express';
import { env } from '../../config/appConfig';
import { prisma } from '../../db/client';
import { formatPrometheusMetrics } from '../../utils/metrics';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
  let dbStatus: 'connected' | 'error' = 'connected';
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbStatus = 'error';
  }

  res.status(dbStatus === 'connected' ? 200 : 503).json({
    status: dbStatus === 'connected' ? 'ok' : 'degraded',
    service: 'overthinker-image-ai-api',
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

/** Pilar 8 #732: Liveness probe (process alive, no DB I/O) */
healthRouter.get('/live', (_req, res) => {
  res.json({
    status: 'alive',
    service: 'overthinker-image-ai-api',
    pid: process.pid,
    uptimeSec: Math.round(process.uptime()),
    memoryMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
    timestamp: new Date().toISOString(),
  });
});

/** Pilar 8 #732: Readiness probe (database + storage root reachable) */
healthRouter.get('/ready', async (_req, res) => {
  let dbReady = true;
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbReady = false;
  }

  const storageReady = fs.existsSync(env.storageRoot);
  const ready = dbReady && storageReady;

  res.status(ready ? 200 : 503).json({
    status: ready ? 'ready' : 'not_ready',
    checks: {
      database: dbReady ? 'ok' : 'error',
      storageRoot: storageReady ? 'ok' : 'missing',
    },
    timestamp: new Date().toISOString(),
  });
});

/** Pilar 10 #907: Prometheus text exposition metrics endpoint */
healthRouter.get('/metrics', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; version=0.0.4; charset=utf-8');
  res.send(formatPrometheusMetrics());
});
