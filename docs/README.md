<p align="center">
  <img src="assets/svg/oia-docs-header.svg" alt="OIA Documentation Hub" width="100%" />
</p>

# OIA Documentation Hub & Visual Asset Index

Welcome to the central documentation hub for **OIA – Overthinker Image AI** (`v1.0.0`). Every guide, architecture diagram, badge, brand mark, and icon listed here reflects the verified `v1.0.0` implementation.

---

## 1. Documentation Guides

| Category | Document | Scope |
| --- | --- | --- |
| **Overview** | [Project README](../README.md) | Product overview, Phases 1–12 capabilities, quick start, roadmap |
| **Architecture** | [System Architecture](../ARCHITECTURE.md) | Monorepo structure, frontend/backend/DB architecture, request & auth flows |
| **Architecture** | [Phase 7 SaaS Architecture](PHASE7_SAAS_ARCHITECTURE.md) | Multi-workspace isolation, RBAC, client CRM, billing quotas |
| **Setup** | [Installation Guide](INSTALLATION.md) | Local Node.js setup, Prisma migrations, verification |
| **Setup** | [Configuration Reference](CONFIGURATION.md) | Environment variables for API, Web, AI, and storage |
| **Deployment** | [Local Edition Guide](LOCAL-EDITION.md) | Single-user workstation mode & Windows x64 launcher |
| **Deployment** | [Cloud Edition Guide](CLOUD-EDITION.md) | Docker Compose (`oia-api`, `oia-web`) & HTTPS reverse proxy |
| **AI & Data** | [AI Providers Setup](AI-PROVIDERS.md) | Heuristic, Ollama, LM Studio, ComfyUI & consent-gated Cloud AI |
| **Operations** | [Backup & Restore](BACKUP-RESTORE.md) | SQLite snapshot backup & restore endpoints (`storage/_backups`) |
| **Operations** | [Troubleshooting](TROUBLESHOOTING.md) | Common runtime, Prisma, FFmpeg, and provider fixes |
| **Security** | [Security Policy](../SECURITY.md) | AES-256-GCM secret encryption, RBAC, path-traversal & XSS protections |
| **Brand & UI** | [Brand Identity System](BRAND-IDENTITY.md) | Logo marks, Overthinker Olive palette & typography |
| **Brand & UI** | [Brand Logo Package](BRAND-LOGO-PACKAGE.md) | Ribbon Ligature `O(I.A)` SVG package, GitHub assets & export guide |
| **Roadmap** | [10-Pillar Improvement Roadmap](ROADMAP-1000-IMPROVEMENTS.md) | 1,000-item roadmap across Pilars 1–10 (Core Pilars 1–10 implemented) |
| **Audit** | [600-Item Bug/UX Audit](AUDIT-600-BUG-FITUR-UIUX.md) | Historical UI/UX & engineering audit checklist |
| **Brand & UI** | [Design System](DESIGN-SYSTEM.md) | Design tokens, layout grid, dark/light theme & shared UI components |
| **Brand & UI** | [Brand Asset Guidelines](BRAND-ASSET-GUIDELINES.md) | Clear space, minimum sizing, contrast & usage rules |
| **Product** | [Product Presentation](PRODUCT-PRESENTATION.md) | Studio pillars and workflow positioning |
| **Product** | [Explore Gallery](EXPLORE-GALLERY.md) | Explore page layout and curated workflow scope |
| **Release** | [Phase 14 QA Report](PHASE14_QA_REPORT.md) | Test suite verification and release readiness |
| **Release** | [Release Notes v1.0.0](RELEASE_NOTES_v1.0.0.md) | `v1.0.0` feature summary |
| **Release** | [Release Production Guide](RELEASE_PRODUCTION_GUIDE.md) | Production checklist and secret validation |

---

## 2. Brand Identity SVG Assets

| Asset | Preview | File |
| --- | :---: | --- |
| **Docs Header** | <img src="assets/svg/oia-docs-header.svg" alt="Docs Header" width="220" /> | `docs/assets/svg/oia-docs-header.svg` |
| **Dark Mark** | <img src="assets/brand/oia-mark-dark.svg" alt="Dark Mark" width="44" /> | `docs/assets/brand/oia-mark-dark.svg` |
| **Light Mark** | <img src="assets/brand/oia-mark-light.svg" alt="Light Mark" width="44" /> | `docs/assets/brand/oia-mark-light.svg` |
| **Favicon** | <img src="assets/brand/oia-favicon.svg" alt="Favicon" width="32" /> | `docs/assets/brand/oia-favicon.svg` |
| **Primary Vector** | <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/oia-lockup-horizontal-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="assets/brand/oia-lockup-horizontal-light.svg" />
    <img src="assets/brand/oia-lockup-horizontal-dark.svg" alt="OIA – Overthinker Image AI" width="380" />
  </picture> | `docs/assets/oia-logo.svg` |

---

## 3. Technology Badges (Verified Stack)

| Badge | Label | File |
| :---: | --- | --- |
| <img src="assets/badges/badge-version.svg" alt="Version" /> | Release `v1.0.0` | `docs/assets/badges/badge-version.svg` |
| <img src="assets/badges/badge-edition.svg" alt="Edition" /> | Local & Cloud Editions | `docs/assets/badges/badge-edition.svg` |
| <img src="assets/badges/badge-phases.svg" alt="Phases" /> | Phases 1–12 | `docs/assets/badges/badge-phases.svg` |
| <img src="assets/badges/badge-typescript.svg" alt="TypeScript" /> | TypeScript 5.6 | `docs/assets/badges/badge-typescript.svg` |
| <img src="assets/badges/badge-nodejs.svg" alt="Node.js" /> | Node.js >= 18.17 | `docs/assets/badges/badge-nodejs.svg` |
| <img src="assets/badges/badge-nextjs.svg" alt="Next.js" /> | Next.js 14 | `docs/assets/badges/badge-nextjs.svg` |
| <img src="assets/badges/badge-react.svg" alt="React" /> | React 18 | `docs/assets/badges/badge-react.svg` |
| <img src="assets/badges/badge-tailwind.svg" alt="Tailwind CSS" /> | Tailwind CSS 3.4 | `docs/assets/badges/badge-tailwind.svg` |
| <img src="assets/badges/badge-express.svg" alt="Express" /> | Express 4 | `docs/assets/badges/badge-express.svg` |
| <img src="assets/badges/badge-prisma-sqlite.svg" alt="Prisma + SQLite" /> | Prisma 5 + SQLite | `docs/assets/badges/badge-prisma-sqlite.svg` |
| <img src="assets/badges/badge-docker.svg" alt="Docker" /> | Docker Compose | `docs/assets/badges/badge-docker.svg` |
| <img src="assets/badges/badge-ffmpeg.svg" alt="FFmpeg" /> | FFmpeg (Optional) | `docs/assets/badges/badge-ffmpeg.svg` |
| <img src="assets/badges/badge-hybrid-ai.svg" alt="Hybrid AI" /> | Local + Cloud Hybrid AI | `docs/assets/badges/badge-hybrid-ai.svg` |
| <img src="assets/badges/badge-security.svg" alt="Security" /> | AES-256-GCM & RBAC | `docs/assets/badges/badge-security.svg` |
| <img src="assets/badges/badge-theme.svg" alt="Theme" /> | Dark & Light Themes | `docs/assets/badges/badge-theme.svg` |
| <img src="assets/badges/badge-tests.svg" alt="Tests" /> | 32 Suites + QA Release | `docs/assets/badges/badge-tests.svg` |
| <img src="assets/badges/badge-license.svg" alt="License" /> | License Pending Review | `docs/assets/badges/badge-license.svg` |

---

## 4. SVG Icon System (26 Icons, 4 Categories)

All icons live in `docs/assets/icons/` using a uniform `24x24` viewBox, `1.75px` stroke weight, and OIA olive accents (`#A7D487`, `#F4F7F1`).

### Software Architecture
- `frontend.svg`, `backend.svg`, `database.svg`, `api.svg`, `server.svg`, `storage.svg`, `auth.svg`, `rbac.svg`, `middleware.svg`

### Development
- `typescript.svg`, `git.svg`, `testing.svg`, `build.svg`, `package.svg`, `config.svg`

### Infrastructure
- `docker.svg`, `deployment.svg`, `monitoring.svg`, `cloud.svg`, `local-runtime.svg`

### Application Features
- `ai.svg`, `automation.svg`, `security.svg`, `media.svg`, `video.svg`, `image.svg`

---

## 5. Architecture Diagrams (10 SVGs)

| # | Diagram | Description | File |
| :---: | --- | --- | --- |
| 1 | **System Architecture** | End-to-end overview of Web, API, SQLite, Storage, and AI providers | [oia-architecture.svg](assets/architecture/oia-architecture.svg) |
| 2 | **Frontend Architecture** | Next.js 14 App Router, `AppShell`, shared UI & Fabric.js studios | [oia-frontend-architecture.svg](assets/architecture/oia-frontend-architecture.svg) |
| 3 | **Backend Architecture** | Express 4 routers, domain services, Sharp/PDFKit/Archiver/FFmpeg | [oia-backend-architecture.svg](assets/architecture/oia-backend-architecture.svg) |
| 4 | **Database Architecture** | Prisma 5 SQLite schema, tenant, brand, marketing & video models | [oia-database-architecture.svg](assets/architecture/oia-database-architecture.svg) |
| 5 | **API Request Lifecycle** | Middleware chain from Helmet/CORS to `requireAuth` & Zod validation | [oia-api-request-lifecycle.svg](assets/architecture/oia-api-request-lifecycle.svg) |
| 6 | **Authentication Flow** | `LOCAL` auto-owner vs. `SAAS` session, 2FA, and RBAC enforcement | [oia-auth-flow.svg](assets/architecture/oia-auth-flow.svg) |
| 7 | **Hybrid AI Workflow** | Routing across Heuristic, Ollama, LM Studio, ComfyUI & Cloud AI | [oia-hybrid-ai-workflow.svg](assets/architecture/oia-hybrid-ai-workflow.svg) |
| 8 | **Image Editing Workflow** | Non-destructive versioned pipeline, masks, and protected logo regions | [oia-image-editing-workflow.svg](assets/architecture/oia-image-editing-workflow.svg) |
| 9 | **Brand Creation Workflow** | 12-phase studio pipeline from immutable logo vault to video render | [oia-brand-creation-workflow.svg](assets/architecture/oia-brand-creation-workflow.svg) |
| 10 | **Editions Comparison** | Side-by-side `APP_EDITION=LOCAL` vs `APP_EDITION=SAAS` capabilities | [oia-editions-comparison.svg](assets/architecture/oia-editions-comparison.svg) |
