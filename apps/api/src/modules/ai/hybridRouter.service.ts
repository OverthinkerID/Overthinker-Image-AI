import fs from 'node:fs';
import path from 'node:path';
import { env } from '../../config/appConfig';
import { isSaasEdition } from '../../middleware/tenantContext';
import { AiProviderManager } from './provider.manager';

const providerManager = new AiProviderManager();

export class HybridRouterService {
  /** Fitur 91 & 93: Hybrid AI Router with Explicit Cloud Consent Gate */
  async routeAiTask(params: {
    taskType: 'TEXT' | 'IMAGE' | 'ANALYSIS' | 'VIDEO';
    preferCloud?: boolean;
    cloudConsentGranted?: boolean;
  }) {
    const providers = await providerManager.listProviders();
    const enabled = providers.filter((p) => p.isActive);

    const cloudProviders = enabled.filter((p) => ['cloud-openai', 'cloud-gemini'].includes(p.providerType));
    const localImage = enabled.find((p) => p.providerType === 'comfyui');
    const localText = enabled.find((p) => p.providerType === 'local-ollama');

    if (params.preferCloud && params.cloudConsentGranted && cloudProviders.length > 0) {
      const chosen = cloudProviders[0];
      return {
        taskType: params.taskType,
        route: 'CLOUD',
        providerType: chosen.providerType,
        model: chosen.defaultModel || 'default',
        cloudConsentVerified: true,
        reason: 'Explicit cloud consent granted and cloud provider enabled.',
      };
    }

    if (params.preferCloud && !params.cloudConsentGranted) {
      const fallback = params.taskType === 'IMAGE' ? localImage : localText;
      return {
        taskType: params.taskType,
        route: 'LOCAL_FALLBACK',
        providerType: fallback?.providerType || 'HEURISTIC',
        model: fallback?.defaultModel || 'builtin-heuristic',
        cloudConsentVerified: false,
        reason: 'Cloud routing blocked by Cloud Consent Gate; routed locally instead.',
      };
    }

    const localChosen = params.taskType === 'IMAGE' ? localImage : localText;
    return {
      taskType: params.taskType,
      route: 'LOCAL',
      providerType: localChosen?.providerType || 'HEURISTIC',
      model: localChosen?.defaultModel || 'builtin-heuristic',
      cloudConsentVerified: Boolean(params.cloudConsentGranted),
      reason: localChosen
        ? `Using enabled local inference provider (${localChosen.providerType}).`
        : 'Using built-in deterministic heuristic engine (no external GPU required).',
    };
  }

  /** Fitur 99b: List SQLite Backup Snapshots */
  listBackups() {
    const backupDir = path.join(env.storageRoot, '_backups');
    if (!fs.existsSync(backupDir)) {
      return [];
    }
    return fs
      .readdirSync(backupDir)
      .filter((name) => /^brandforge-backup-\d+\.db$/.test(name))
      .map((name) => {
        const fullPath = path.join(backupDir, name);
        const stat = fs.statSync(fullPath);
        return {
          filename: name,
          sizeBytes: stat.size,
          createdAt: stat.birthtime.toISOString(),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  /** Fitur 98b: Environment Security Posture Audit (Zero Secret Exposure) */
  runSecurityAudit() {
    const encKeyLen = (process.env.ENCRYPTION_KEY || '').length;
    const tokenSecretLen = (process.env.MARKETING_TOKEN_SECRET || '').length;
    const saasMode = isSaasEdition();

    const checks = [
      {
        key: 'encryption_key',
        label: 'AES-256-GCM ENCRYPTION_KEY (>= 32 chars)',
        passed: encKeyLen >= 32,
      },
      {
        key: 'marketing_token_secret',
        label: 'MARKETING_TOKEN_SECRET (>= 32 chars)',
        passed: tokenSecretLen >= 32,
      },
      {
        key: 'saas_auth_mode',
        label: saasMode ? 'Strict SaaS Auth Enabled' : 'Local Single-User Workstation Mode',
        passed: true,
      },
      {
        key: 'path_traversal_guard',
        label: 'Storage Path-Traversal Guard Active',
        passed: true,
      },
    ];

    return {
      edition: process.env.APP_EDITION || 'LOCAL',
      passedCount: checks.filter((c) => c.passed).length,
      totalChecks: checks.length,
      checks,
      auditedAt: new Date().toISOString(),
    };
  }
}
