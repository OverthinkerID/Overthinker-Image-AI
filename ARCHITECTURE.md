<p align="center"><img src="docs/assets/svg/oia-docs-header.svg" alt="OIA documentation" width="100%"></p>

# OIA Architecture

OIA (**Overthinker Image AI**, `v1.0.0`) is a TypeScript npm-workspaces monorepo. `apps/web` contains the Next.js 14 App Router interface; `apps/api` contains Express 4 routes, services, Prisma schema, and SQLite migrations. `packaging/local-windows` provides local Windows launch assets, while `packaging/cloud-docker` contains Docker Compose deployment files. Documentation and visual assets live in `docs/`.

---

## 1. System Architecture

![OIA System Architecture](docs/assets/architecture/oia-architecture.svg)

- **Monorepo Workspaces:** `apps/web` (port `3000`) communicates with `apps/api` (port `4000`) over REST JSON APIs and static asset endpoints.
- **Persistence & Storage:** Prisma 5 manages SQLite (`apps/api/prisma/dev.db`) across both `LOCAL` and `SAAS` editions in `v1.0.0`. Binary assets (immutable logos, mockups, exports, video renders) live in local `./storage` or S3-compatible object storage.
- **AI & Media Runtimes:** Built-in deterministic Heuristic engine, optional local runtimes (Ollama `:11434`, LM Studio `:1234/v1`, ComfyUI `:8188`), consent-gated Cloud AI (OpenAI, Google Gemini), and optional `ffmpeg` binary for MP4/WebM video rendering.

---

## 2. Frontend Architecture (`apps/web`)

![OIA Frontend Architecture](docs/assets/architecture/oia-frontend-architecture.svg)

- **Framework & Styling:** Next.js `14.2.15` (App Router), React `18.3.1`, Tailwind CSS `3.4.14`, and Lucide React `0.454.0` using the Overthinker Studio olive-green design system (`#394F29`, `#A7D487`, dark `#10120F` / light `#F4F7F1`).
- **Shell & Shared Components:** `AppShell` coordinates the collapsible sidebar, top command/search bar, workspace switcher, and responsive drawer. Shared primitives (`DataTable`, `StatusBadge`, `EmptyState`, `ConfirmDialog`) enforce consistent UX and accessibility.
- **Interactive Studios:** Dedicated App Router pages under `/projects/[id]/*` (Design Studio with Fabric.js `6.4.3`, Image Editor, Mockups, Strategy, Marketing, Creative Director, Video Studio) and workspace pages (`/explore`, `/workspaces`, `/team`, `/portal`, `/billing`, `/providers`, `/settings`, `/admin`, `/monitor`).

---

## 3. Backend Architecture (`apps/api`)

![OIA Backend Architecture](docs/assets/architecture/oia-backend-architecture.svg)

- **HTTP Layer:** Express `4.21.1` with `requestContextMiddleware` (`X-Request-Id` correlation IDs, structured JSON logging with `redactSensitiveFields`, HTTP metrics), `securityHeadersMiddleware` (CSP, HSTS, `nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`), CORS, JSON/multipart (`multer`) parsing, and Zod `3.23.8` request validation.
- **Modular Services:** Domain modules (`auth`, `projects` + `ecosystemSync`, `logo` + `logoVaultTools`, `brandConcept`, `designEngine` + `brandKitTools`, `mockup` + `brandBookTools`, `automation`, `workspace` + `workspaceTools`, `creativeDirector` + `directorTools`, `imageEditor` + `imageEditorPresets`, `strategy` + `strategyTools`, `marketing` + `marketingTools`, `videoStudio` + `videoTools`, `providers` + `hybridRouter`, `diagnostics`, `health`) encapsulate business logic and enforce tenant/project authorization.
- **Observability & Resiliency:** `TtlCache<T>`, pagination helpers, `/api/v1/health/live`, `/api/v1/health/ready`, `/api/v1/health/metrics` (Prometheus), and `SIGINT`/`SIGTERM` graceful shutdown.
- **Media & Export Engines:** Sharp `0.33.5` for image transforms, Tesseract.js `5.1.1` for logo OCR, PDFKit `0.15.0` for brand/strategy PDFs, Archiver `7.0.1` for 14-folder commercial & campaign ZIP bundles, and optional `ffmpeg` for timeline rendering.

---

## 4. Database Architecture (Prisma + SQLite)

![OIA Database Architecture](docs/assets/architecture/oia-database-architecture.svg)

- **Engine:** Prisma `5.22.0` targeting SQLite (`provider = "sqlite"`, `apps/api/prisma/dev.db`) with 12 applied migrations. PostgreSQL and Redis are **not** used or supported in `v1.0.0`.
- **Core Entities:** `Workspace`, `User`, `WorkspaceMember`, `Session` (multi-tenancy & auth), `Project` & `LogoAsset` (immutable SHA-256 vault), `BrandConcept`, `DesignSystem`, `MockupAsset`, `ImageEditVersion`, `StrategyReport`, `MarketingCampaign`, `VideoProject`, `AiProviderConfig` (AES-256-GCM encrypted), and `AuditLog`.
- **Backup & Restore:** Managed via `/api/diagnostics/backup` and `/api/diagnostics/restore` writing timestamped SQLite snapshots to `storage/_backups`.

---

## 5. API Request Lifecycle

![OIA API Request Lifecycle](docs/assets/architecture/oia-api-request-lifecycle.svg)

Requests pass through Express middleware and module routers in sequence:
1. Security headers (`helmet`) & CORS validation.
2. Auth & tenant resolution (`requireAuth(req)`): resolves local owner in `LOCAL` mode or validates session token + workspace membership in `SAAS` mode.
3. Rate limiting (where configured) and Zod schema validation.
4. Service execution with explicit workspace/project scope checks and centralized error handling.

---

## 6. Authentication & Authorization Flow

![OIA Authentication Flow](docs/assets/architecture/oia-auth-flow.svg)

- **Local Edition (`APP_EDITION=LOCAL`):** Resolves automatically to `usr_local_owner` and `ws_local_default` for frictionless single-user studio operation.
- **Cloud Edition (`APP_EDITION=SAAS`):** Enforces email/password authentication, email verification, optional TOTP 2FA, HTTP session tokens, and strict RBAC roles (`OWNER`, `ADMIN`, `EDITOR`, `VIEWER`, `CLIENT`) checked at both route boundaries and service queries.

---

## 7. Edition Comparison & Deployment

![Edition Comparison](docs/assets/architecture/oia-editions-comparison.svg)

- **Local Windows:** Launched via `packaging/local-windows/start-oia.ps1` with local filesystem storage (`./storage`). See [Local Edition Guide](docs/LOCAL-EDITION.md).
- **Cloud Docker:** Deployed via `packaging/cloud-docker/docker-compose.yml` running `oia-api:4000` and `oia-web:3000` backed by `oia_db_data` and `oia_storage_data` volumes. See [Cloud Edition Guide](docs/CLOUD-EDITION.md).

---

## 8. Core Studio Workflows

### Hybrid AI Routing
![Hybrid AI workflow](docs/assets/architecture/oia-hybrid-ai-workflow.svg)

### Non-Destructive Image Editing
![Image editing workflow](docs/assets/architecture/oia-image-editing-workflow.svg)

### 12-Phase Brand Creation Pipeline
![Brand creation workflow](docs/assets/architecture/oia-brand-creation-workflow.svg)

---

## 9. Related Documentation

- [Documentation Hub & Visual Asset Index](docs/README.md)
- [AI Providers Setup](docs/AI-PROVIDERS.md)
- [Phase 7 SaaS Architecture](docs/PHASE7_SAAS_ARCHITECTURE.md)
- [Security Policy](SECURITY.md)
- [Backup & Restore](docs/BACKUP-RESTORE.md)
