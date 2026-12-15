import fs from 'fs';
import os from 'os';
import path from 'path';
import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../db/client';
import { env } from '../../config/appConfig';
import { isSaasEdition, requirePlatformAdmin } from '../../middleware/tenantContext';
import { checkFfmpegAvailability, discoverVideoProviders } from '../video/videoProvider.adapter';
import { HybridRouterService } from '../ai/hybridRouter.service';

export const diagnosticsRouter = Router();
const hybridTools = new HybridRouterService();

const wrap = (fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => { fn(req, res, next).catch(next); };

function resolveSqliteDbPath(): string {
  const dbUrl = process.env.DATABASE_URL || 'file:./prisma/dev.db';
  const cleaned = dbUrl.replace(/^file:/, '');
  return path.isAbsolute(cleaned) ? cleaned : path.resolve(process.cwd(), cleaned);
}

diagnosticsRouter.get(
  '/system',
  wrap(async (_req: Request, res: Response) => {
    let dbHealthy = false;
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbHealthy = true;
    } catch {
      dbHealthy = false;
    }

    const [ffmpeg, videoProviders, activeVideoJobs, activeAiJobs] = await Promise.all([
      checkFfmpegAvailability(),
      discoverVideoProviders(),
      prisma.videoGenerationJob.count({ where: { status: { in: ['QUEUED', 'RUNNING'] } } }),
      prisma.aiJob.count({ where: { status: { in: ['QUEUED', 'RUNNING'] } } })
    ]);

    let storageWritable = false;
    try {
      fs.accessSync(env.storageRoot, fs.constants.W_OK);
      storageWritable = true;
    } catch {
      storageWritable = false;
    }

    res.json({
      status: dbHealthy ? 'HEALTHY' : 'DEGRADED',
      edition: process.env.APP_EDITION || 'LOCAL',
      database: { connected: dbHealthy },
      storage: { writable: storageWritable },
      system: {
        platform: process.platform,
        arch: process.arch,
        nodeVersion: process.version,
        cpus: os.cpus().length,
        totalMemoryMb: Math.round(os.totalmem() / (1024 * 1024)),
        freeMemoryMb: Math.round(os.freemem() / (1024 * 1024))
      },
      mediaTools: { ffmpeg },
      videoProviders,
      queues: { activeVideoJobs, activeAiJobs },
      securityAudit: {
        encryptedMarketingTokens: true,
        strictSaasAuth: isSaasEdition(),
        pathTraversalProtection: true,
      },
    });
  })
);

diagnosticsRouter.post(
  '/backup',
  requirePlatformAdmin,
  wrap(async (_req: Request, res: Response) => {
    const dbPath = resolveSqliteDbPath();
    if (!fs.existsSync(dbPath)) {
      res.status(404).json({ error: 'SQLite database file not found' });
      return;
    }
    const backupDir = path.join(env.storageRoot, '_backups');
    fs.mkdirSync(backupDir, { recursive: true });
    const backupFile = path.join(backupDir, `brandforge-backup-${Date.now()}.db`);
    const allowedRoot = path.resolve(backupDir);
    const resolvedBackup = path.resolve(backupFile);
    const relativeBackup = path.relative(allowedRoot, resolvedBackup);
    if (
      !/^brandforge-backup-\d+\.db$/.test(path.basename(resolvedBackup)) ||
      !relativeBackup || relativeBackup.includes(path.sep) || relativeBackup.startsWith(`..${path.sep}`) || path.isAbsolute(relativeBackup)
    ) {
      throw new Error('Generated SQLite backup path failed validation.');
    }
    // VACUUM INTO creates a consistent SQLite snapshot, including committed WAL data.
    const escapedBackupFile = resolvedBackup.replace(/'/g, "''");
    await prisma.$executeRawUnsafe(`VACUUM INTO '${escapedBackupFile}'`);

    res.status(201).json({
      status: 'BACKUP_CREATED',
      backupPath: backupFile,
      fileSize: fs.statSync(backupFile).size,
      createdAt: new Date().toISOString()
    });
  })
);

diagnosticsRouter.post(
  '/restore',
  requirePlatformAdmin,
  wrap(async (req: Request, res: Response) => {
    const body = z.object({ backupPath: z.string().min(1) }).parse(req.body);
    const resolvedBackup = path.resolve(body.backupPath);
    const allowedRoot = path.resolve(env.storageRoot, '_backups');
    const relativeBackup = path.relative(allowedRoot, resolvedBackup);
    if (!relativeBackup || relativeBackup.startsWith(`..${path.sep}`) || path.isAbsolute(relativeBackup) || !fs.existsSync(resolvedBackup)) {
      res.status(400).json({ error: 'Invalid or missing backup file inside _backups directory' });
      return;
    }
    const canonicalRoot = fs.realpathSync(allowedRoot);
    const canonicalBackup = fs.realpathSync(resolvedBackup);
    const canonicalRelative = path.relative(canonicalRoot, canonicalBackup);
    if (!fs.statSync(canonicalBackup).isFile() || canonicalRelative.includes(path.sep) || canonicalRelative.startsWith(`..${path.sep}`) || path.isAbsolute(canonicalRelative) || !canonicalRelative.endsWith('.db')) {
      res.status(400).json({ error: 'Backup must be a regular .db file directly inside _backups' });
      return;
    }
    const header = Buffer.alloc(16);
    const fd = fs.openSync(canonicalBackup, 'r');
    try {
      if (fs.readSync(fd, header, 0, header.length, 0) !== header.length || header.toString('utf8') !== 'SQLite format 3\u0000') {
        res.status(400).json({ error: 'Selected backup is not a valid SQLite database' });
        return;
      }
    } finally {
      fs.closeSync(fd);
    }
    const dbPath = resolveSqliteDbPath();
    const temporaryDb = `${dbPath}.restore-${Date.now()}`;
    fs.copyFileSync(canonicalBackup, temporaryDb);
    try {
      await prisma.$disconnect();
      for (const suffix of ['-wal', '-shm']) {
        if (fs.existsSync(`${dbPath}${suffix}`)) fs.rmSync(`${dbPath}${suffix}`);
      }
      fs.renameSync(temporaryDb, dbPath);
    } finally {
      if (fs.existsSync(temporaryDb)) fs.rmSync(temporaryDb);
    }
    res.json({ status: 'RESTORE_COMPLETED', restoredFrom: resolvedBackup, targetDb: dbPath });
  })
);

diagnosticsRouter.get('/backups', requirePlatformAdmin, (_req: Request, res: Response) => {
  res.json({ data: hybridTools.listBackups() });
});

diagnosticsRouter.get('/security-audit', requirePlatformAdmin, (_req: Request, res: Response) => {
  res.json({ data: hybridTools.runSecurityAudit() });
});
