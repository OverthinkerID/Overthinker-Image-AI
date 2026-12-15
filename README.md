<p align="center">
  <img src="docs/assets/svg/oia-docs-header.svg" alt="OIA – Overthinker Image AI" width="100%" />
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/brand/oia-lockup-horizontal-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/brand/oia-lockup-horizontal-light.svg" />
    <img src="docs/assets/brand/oia-lockup-horizontal-dark.svg" alt="OIA Studio Lockup" width="380" />
  </picture>
</p>

<p align="center">
  <img src="docs/assets/badges/badge-version.svg" alt="Version v1.0.0" />
  <img src="docs/assets/badges/badge-edition.svg" alt="Local and Cloud editions" />
  <img src="docs/assets/badges/badge-phases.svg" alt="Platform phases 1 to 12" />
  <img src="docs/assets/badges/badge-typescript.svg" alt="TypeScript 5.6" />
  <img src="docs/assets/badges/badge-nodejs.svg" alt="Node.js 18.17+" />
  <img src="docs/assets/badges/badge-nextjs.svg" alt="Next.js 14" />
  <img src="docs/assets/badges/badge-react.svg" alt="React 18" />
  <img src="docs/assets/badges/badge-tailwind.svg" alt="Tailwind CSS 3.4" />
  <img src="docs/assets/badges/badge-express.svg" alt="Express 4" />
  <img src="docs/assets/badges/badge-prisma-sqlite.svg" alt="Prisma and SQLite" />
  <img src="docs/assets/badges/badge-docker.svg" alt="Docker Compose" />
  <img src="docs/assets/badges/badge-ffmpeg.svg" alt="FFmpeg Optional" />
  <img src="docs/assets/badges/badge-hybrid-ai.svg" alt="Local and cloud hybrid AI" />
  <img src="docs/assets/badges/badge-security.svg" alt="AES-256-GCM and RBAC" />
  <img src="docs/assets/badges/badge-theme.svg" alt="Dark and light themes" />
  <img src="docs/assets/badges/badge-tests.svg" alt="32 test suites and QA release verified" />
  <img src="docs/assets/badges/badge-license.svg" alt="License owner review pending" />
</p>

## 1. Product Overview

**OIA – Overthinker Image AI** (`v1.0.0`) is a local-first and cloud-ready AI Brand Identity, Design, Strategy, Marketing, and Motion Studio built as a TypeScript npm-workspaces monorepo (`apps/api` Express 4 + Prisma 5 + SQLite, `apps/web` Next.js 14 + React 18 + Tailwind CSS 3 + Fabric.js 6 with the **Overthinker Studio** olive-green interface).

---

## 2. Key Capabilities (Phases 1–12)

| Phase | Module | Highlights |
| :---: | --- | --- |
| 1 | **Project & Immutable Logo Vault** | Create brand projects and store original logos with SHA-256 hashing and immutable paths. |
| 2 | **Logo Analyzer & Brand DNA** | Extract dimensions, aspect ratio, dominant colors, transparency, OCR text (Tesseract.js), typography confidence, and Brand Personality. |
| 3 | **Brand Concepts & Hybrid AI Engine** | Generate 4 distinct brand concept directions with revision history and ComfyUI / Local / Cloud adapters. |
| 4 | **Design Engine & Fabric.js Studio** | Logo variations, CMYK/WCAG color systems, typography systems, graphic elements, templates, and SVG/PNG/PDF exports. |
| 5 | **Smart Mockup Studio & Guidelines** | Categorized mockup library (Stationery, Packaging, Environment, Merchandise, Digital, Retail), Brand Guidelines & Presentations. |
| 6 | **Automation, Batch & Export** | Automatic, Semi-Automatic, and Manual workflows, sequential batch generation, QC checks, and 14-folder commercial ZIP export. |
| 7 | **Multi-Workspace, Clients & SaaS** | `LOCAL` & `SAAS` editions, RBAC, Client CRM, Client Portal, Comments/Notifications, Billing/Usage quotas, Local/S3 storage. |
| 8 | **AI Creative Director** | Context-aware Creative Director chat, Logo Intelligence, Design Critic, Brand Consistency audit, Creative Briefs & PDF reports. |
| 9 | **AI Image Editing Studio** | Non-destructive versioned editing (crop, resize, rotate, flip, adjust, upscale, bg remove/replace), masks, protected logo regions. |
| 10 | **Market Research & Brand Strategy** | Source-grounded research, competitor comparison, personas, brand positioning, naming/taglines & 22-section reports (PDF/DOCX/JSON). |
| 11 | **AI Marketing & Growth Studio** | 3-mode Strategist, 6-platform Social Studio, Copywriting A/B/C, Calendar, Ad Studio + Budget Estimator, 14-stage Campaign ZIP, sanitized Landing Pages, AES-256-GCM Integrations, 7-step Publishing Preflight, CSV Analytics. |
| 12 | **AI Brand Video & Motion + Hardening** | 12 Video Templates, Storyboard & Script Studio, deterministic Logo Animation, consent-gated Voice Profiles & SRT, 5-track Timeline Editor, MP4/WebM render + editable ZIP, Video QC, Diagnostics & SQLite Backup/Restore. |

---

## 3. Feature Showcase & Screenshots

Live application screenshots are tracked in [docs/assets/screenshots/README.md](docs/assets/screenshots/README.md) (`NOT CAPTURED / NOT TESTED` in headless-browser-free environments — no fictional mockups are included).

---

## 4. Architecture & Workflows

<p align="center">
  <img src="docs/assets/architecture/oia-architecture.svg" alt="OIA System Architecture" width="100%" />
</p>

<details>
<summary>View Frontend, Backend, Database, Lifecycle, Auth, and Workflow Diagrams</summary>

- **Frontend Architecture:** ![Frontend Architecture](docs/assets/architecture/oia-frontend-architecture.svg)
- **Backend Architecture:** ![Backend Architecture](docs/assets/architecture/oia-backend-architecture.svg)
- **Database Architecture:** ![Database Architecture](docs/assets/architecture/oia-database-architecture.svg)
- **API Request Lifecycle:** ![API Request Lifecycle](docs/assets/architecture/oia-api-request-lifecycle.svg)
- **Authentication Flow:** ![Authentication Flow](docs/assets/architecture/oia-auth-flow.svg)
- **Hybrid AI Routing:** ![Hybrid AI Workflow](docs/assets/architecture/oia-hybrid-ai-workflow.svg)
- **Non-Destructive Image Editing:** ![Image Editing Workflow](docs/assets/architecture/oia-image-editing-workflow.svg)
- **12-Phase Brand Creation Pipeline:** ![Brand Creation Workflow](docs/assets/architecture/oia-brand-creation-workflow.svg)
- **Local vs. Cloud Editions:** ![Edition Comparison](docs/assets/architecture/oia-editions-comparison.svg)

</details>

For component-level explanations and data flow details, see [ARCHITECTURE.md](ARCHITECTURE.md).

---

## 5. Local Edition vs. Cloud Edition

| Capability | Local Edition (`APP_EDITION=LOCAL`) | Cloud Edition (`APP_EDITION=SAAS`) |
| --- | --- | --- |
| **Authentication** | Automatic local owner context (`usr_local_owner`) | Strict session auth, email verification, optional TOTP 2FA |
| **Multi-Tenancy & RBAC** | Single default workspace (`ws_local_default`) | Strict workspace isolation & role-based permissions |
| **Database (`v1.0.0`)** | SQLite (`apps/api/prisma/dev.db`) | SQLite in persistent Docker volume (`apps/api/prisma/dev.db`) |
| **Storage** | Local filesystem (`./storage`) | Local volume or S3-compatible object storage |
| **AI Execution** | Heuristic / Ollama / LM Studio / ComfyUI | Hybrid Local + Cloud (OpenAI / Gemini) with consent gate |

> **Database Transparency Note:** Both Local Edition and Cloud Edition in `v1.0.0` use SQLite via Prisma (`provider = "sqlite"`). PostgreSQL and Redis are not bundled or supported in `v1.0.0`.

---

## 6. System Requirements

- **Node.js**: `>= 18.17.0` (Node 20 LTS recommended)
- **npm**: `>= 9.x`
- **OS**: macOS, Linux, or Windows x64 (`packaging/local-windows/`)
- **Optional Media & AI Tools**: `ffmpeg` in `PATH` for MP4/WebM rendering, plus Ollama, LM Studio, or ComfyUI for local AI inference.

---

## 7. Quick Start Installation

```bash
# 1. Install workspace dependencies
npm install

# 2. Copy environment template
cp .env.example apps/api/.env

# 3. Generate Prisma client & apply all 12 database migrations
npm run db:generate
cd apps/api && npx prisma migrate deploy && cd ../..

# 4. Start API (port 4000) and Web UI (port 3000)
npm run dev

# 5. Run full Release QA gate (API build + Web build + Pilar 2–10 tests)
npm run qa:release
```

Open `http://localhost:3000` in your browser. Press `Ctrl+C` to stop both servers gracefully.

---

## 8. AI Provider Configuration

- **Local Providers:** Configure Heuristic (built-in), Ollama (`http://localhost:11434`), LM Studio (`http://localhost:1234/v1`), or ComfyUI (`http://localhost:8188`).
- **Cloud Providers:** Configure OpenAI or Google Gemini in **AI Provider Manager** (`/providers`); API keys are encrypted with AES-256-GCM and guarded by explicit Cloud Consent.
- Full details: [AI Providers Setup](docs/AI-PROVIDERS.md).

---

## 9. Packaging & Deployment

- **Windows Local Edition:** Guided installer and launcher scripts in `packaging/local-windows/` (`start-oia.ps1`). See [Local Edition Guide](docs/LOCAL-EDITION.md).
- **Docker Cloud Edition:** Production `Dockerfile` and `docker-compose.yml` in `packaging/cloud-docker/` (`oia-api:4000`, `oia-web:3000`) with persistent SQLite & storage volumes (`oia_db_data`, `oia_storage_data`). See [Cloud Edition Guide](docs/CLOUD-EDITION.md).

---

## 10. Security Overview

- Encrypted integration & AI provider secrets using `AES-256-GCM` (`ENCRYPTION_KEY`).
- Path-traversal protection on local file downloads/storage and sanitized HTML export for landing pages.
- Strict RBAC and workspace isolation in `SAAS` mode. See [Security Policy](SECURITY.md).

---

## 11. Backup & Restore

Create and restore timestamped SQLite database snapshots inside `storage/_backups` via **Studio Settings** (`/settings`) or the `/api/diagnostics/backup` and `/api/diagnostics/restore` endpoints. See [Backup & Restore](docs/BACKUP-RESTORE.md).

---

## 12. Documentation Index

Browse the complete **[Documentation Hub & Visual Asset Index](docs/README.md)** or jump directly to a guide:

| Guide | Description |
| --- | --- |
| [Documentation Hub](docs/README.md) | Central index for guides, brand marks, badges, icons & diagrams |
| [Architecture](ARCHITECTURE.md) | Monorepo, editions, database, request lifecycle, auth & AI adapters |
| [Installation Guide](docs/INSTALLATION.md) | Step-by-step local setup and verification |
| [Local Edition Guide](docs/LOCAL-EDITION.md) | Single-user workstation mode & Windows x64 launcher |
| [Cloud Edition Guide](docs/CLOUD-EDITION.md) | Docker Compose deployment & HTTPS reverse proxy |
| [AI Providers Setup](docs/AI-PROVIDERS.md) | Heuristic, Ollama, LM Studio, ComfyUI & Cloud AI setup |
| [Configuration Reference](docs/CONFIGURATION.md) | Environment variables reference |
| [Backup & Restore](docs/BACKUP-RESTORE.md) | SQLite snapshot backup & restore endpoints |
| [Brand Identity System](docs/BRAND-IDENTITY.md) | OIA logo system, olive color tokens & typography |
| [Product Presentation](docs/PRODUCT-PRESENTATION.md) | Product positioning, studio pillars & diagrams |
| [Brand Asset Guidelines](docs/BRAND-ASSET-GUIDELINES.md) | Clear space, contrast & usage rules |
| [Design System](docs/DESIGN-SYSTEM.md) | Olive tokens, layout and shared components |
| [Explore Gallery](docs/EXPLORE-GALLERY.md) | Gallery behavior and current scope |
| [Phase 14 QA Report](docs/PHASE14_QA_REPORT.md) | Automated tests & release validation results |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Common issues and quick fixes |
| [Security Policy](SECURITY.md) | Security architecture & vulnerability reporting |
| [Changelog](CHANGELOG.md) | Release history (`v1.0.0-rc.1`, `v1.0.0`) |

---

## 13. Known Limitations

- Both editions use SQLite in `v1.0.0`; PostgreSQL and Redis are not supported by this release.
- Screenshot coverage is documented as pending in [the screenshot index](docs/assets/screenshots/README.md).
- Release QA (`npm run qa:release`) verifies API build, Next.js build (`17/17` routes), and Pilar 2–10 test suites alongside the 32 API test files in `apps/api/tests/`.

---

## 14. Roadmap

- **`v1.0.0` (Current):** Full 12-phase creative studio, Overthinker Studio Olive UI, SQLite persistence, Local Windows & Docker Cloud packaging.
- **`v1.1.0` (Planned):** Optional PostgreSQL migration adapter for multi-instance Cloud deployments and automated Playwright screenshot CI capture.
- **`v1.2.0` (Planned):** Extended local video/image model adapters and expanded social analytics connectors.

---

## 15. Contributing & License Status

- **Contributing:** See [CONTRIBUTING.md](CONTRIBUTING.md) for branch, build, and verification guidelines.
- **License:** *Owner review pending — no license file has been selected or published yet for `v1.0.0`.*
