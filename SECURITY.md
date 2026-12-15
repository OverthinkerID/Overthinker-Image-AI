<p align="center"><img src="docs/assets/svg/oia-docs-header.svg" alt="OIA documentation" width="100%"></p>

<p align="center"><strong>🛡️ Security Policy</strong> — Security architecture &amp; vulnerability reporting</p>

---

# Security Policy — OIA – Overthinker Image AI

## Supported Versions

| Version | Supported |
| --- | --- |
| `v1.0.x` | Yes |
| `< 1.0.0` | No |

## Security Architecture Summary
- **Local Edition (`APP_EDITION=LOCAL`)**: Binds to `localhost` by default, stores data in local SQLite (`apps/api/prisma/dev.db`) and local filesystem (`storage/`), and keeps AI execution local-first unless cloud providers are explicitly configured.
- **Cloud Edition (`APP_EDITION=SAAS`)**: Enforces Bearer/cookie session authentication (`scrypt` password hashing, timing-safe comparison, account lockout after failed attempts, optional TOTP 2FA) and strict workspace-level tenant isolation (`assertProjectTenantAccess`) + RBAC (`OWNER`, `ADMIN`, `DESIGNER`, `REVIEWER`, `CLIENT`).
- **HTTP & Input Hardening**: `securityHeaders.ts` enforces `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`, and `Strict-Transport-Security` (in production). `securityGuards.ts` validates uploaded image magic bytes (`verifyImageMagicBytes`), blocks SSRF targets on external webhooks (`validateExternalWebhookUrl`), and strips dangerous prototype-pollution keys (`stripDangerousObjectKeys`).
- **Credential Protection**: External platform OAuth tokens (Phase 11) are encrypted at rest using AES-256-GCM (`MARKETING_TOKEN_SECRET`), masked via `maskSecret`, redacted in structured logs via `redactSensitiveFields`, and never returned in API responses.
- **Landing Page Sanitization**: Generated HTML landing pages strip `<script>`, `<iframe>`, `on*=` event handlers, and `javascript:` URIs.
- **Original Asset Immutability**: Uploaded original logos are hashed (SHA-256) and never overwritten by downstream design, mockup, image editing, or video animation workflows.

## Reporting a Vulnerability
Please **do not** open a public GitHub issue for security vulnerabilities. Report vulnerabilities privately to the repository owner with:
1. Steps to reproduce and affected endpoint or module.
2. Impact assessment (e.g., tenant isolation bypass, credential exposure, XSS).
3. Suggested remediation if available.

## Production Deployment Checklist
- Set `APP_EDITION=SAAS` and `NODE_ENV=production` for multi-user deployments.
- Replace default `MARKETING_TOKEN_SECRET` and `SESSION_SECRET` with cryptographically random 32+ byte secrets.
- Serve behind a TLS/HTTPS reverse proxy (Nginx, Caddy, or Cloudflare) and restrict `CORS_ORIGIN` to your exact frontend origin.
- Never expose SQLite database files or `storage/` directories directly via a static web server.

## Secret handling

For production SaaS deployments, provide strong values for `SESSION_SECRET`, `MARKETING_TOKEN_SECRET`, and `STORAGE_SIGNING_SECRET` through the deployment secret manager. Do not commit real credentials. Development fallback behavior is not a production configuration.

## Review workflow

Report suspected vulnerabilities privately to the repository owner. Include the affected route or module, reproduction steps, and impact; avoid including real user data or credentials.
