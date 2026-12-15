import { createApp } from './app';
import { env } from './config/appConfig';
import { prisma } from './db/client';
import { validateCriticalSecuritySecrets } from './utils/securitySecrets';

validateCriticalSecuritySecrets();
const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`[Overthinker Image AI API] listening on http://localhost:${env.port}`);
  console.log(`[Storage Root] ${env.storageRoot}`);
});

let shuttingDown = false;
async function gracefulShutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[Overthinker Image AI API] received ${signal}, shutting down gracefully...`);

  const forceTimer = setTimeout(() => {
    console.error('[Overthinker Image AI API] forced shutdown after timeout');
    process.exit(1);
  }, 10_000);
  forceTimer.unref();

  server.close(async () => {
    try {
      await prisma.$disconnect();
    } finally {
      clearTimeout(forceTimer);
      process.exit(0);
    }
  });
}

process.on('SIGINT', () => { void gracefulShutdown('SIGINT'); });
process.on('SIGTERM', () => { void gracefulShutdown('SIGTERM'); });
