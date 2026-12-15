import { AppError } from '../middleware/errorHandler';

const warnedSecrets = new Set<string>();

export function getSecuritySecret(name: string, localFallback: string): string {
  const configured = process.env[name];
  const isProductionSaas = process.env.NODE_ENV === 'production' && (process.env.APP_EDITION || 'LOCAL').toUpperCase() === 'SAAS';

  if (isProductionSaas && (!configured || configured.length < 32)) {
    throw new AppError(500, 'MISSING_SECURITY_SECRET', `${name} must be configured with at least 32 characters in production SaaS.`);
  }

  if (!configured || configured.length < 32) {
    if (!warnedSecrets.has(name)) {
      warnedSecrets.add(name);
      console.warn(`[Security] ${name} is missing or shorter than 32 characters; a local/test-compatible secret will be used.`);
    }
  }

  return configured || localFallback;
}

export function validateCriticalSecuritySecrets(): void {
  getSecuritySecret('MARKETING_TOKEN_SECRET', 'brandforge-local-marketing-key-v1');
  getSecuritySecret('STORAGE_SIGNING_SECRET', 'local-dev-storage-signing-key');
}

/** Pilar 9 #824: Mask API keys and tokens in responses/logs */
export function maskSecret(secret: string | null | undefined): string {
  if (!secret) return '';
  if (secret.length <= 8) return '****';
  return `${secret.slice(0, 4)}****${secret.slice(-4)}`;
}
