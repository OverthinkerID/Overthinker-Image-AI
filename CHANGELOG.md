<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/brand/oia-lockup-horizontal-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/brand/oia-lockup-horizontal-light.svg" />
    <img src="docs/assets/brand/oia-lockup-horizontal-dark.svg" alt="OIA – Overthinker Image AI" width="380" />
  </picture>
</p>

<p align="center"><strong>📋 Changelog</strong> — Release history for OIA – Overthinker Image AI</p>

---

# Changelog — OIA – Overthinker Image AI

This project follows Keep a Changelog conventions and Semantic Versioning.

All notable changes to **OIA – Overthinker Image AI** are documented in this file.

## [Unreleased]
### Added
- **10-Pillar Studio & Infrastructure Hardening (Pilars 1–10)**:
  - **Pilar 1 (UI/UX & Overthinker Olive Design System)**: Semantic CSS tokens (`globals.css`, `tailwind.config.ts`), `StudioPreferencesContext`, `ToastContext` with Undo, `Breadcrumbs`, `SkeletonCard`, `EmptyState`, `QcBadge` + `ExecutionScopeBadge`, `KeyboardShortcutsModal` (`⌘K`), `ColorContrastPicker`, `BeforeAfterSlider`, `TwoStepDeleteModal`, `CloudConsentBanner`, and upgraded `AppShell` / `TopNavigation` / `settings`.
  - **Pilar 2 (Brand Identity & Vector Engine)**: `logoVaultTools.service.ts` (SVG inspection/sanitization, monochrome conversion, pattern tile generator) and `brandKitTools.service.ts` (color tokens, color-blindness simulator, brand identity health audit).
  - **Pilar 3 (Non-Destructive Image Editor)**: `imageEditorPresets.service.ts` (histogram/DPI inspection, operation graph runner, die-cut sticker generator, export size estimator) wired into `/projects/[id]/image-editor`.
  - **Pilar 4 (Mockup 3D, Packaging & Interactive Brand Book)**: `brandBookTools.service.ts` (HTML guidelines export, packaging dieline, 3D packaging spec, mockup contact sheet).
  - **Pilar 5 (AI Creative Director & Strategy)**: `directorTools.service.ts` (multi-perspective review panel, pitch script generator) and `strategyTools.service.ts` (6-dimension executive summary & gap audit, Markdown/CSV strategy matrix export).
  - **Pilar 6 (Marketing & Growth Studio)**: `marketingTools.service.ts` (ad copy compliance audit, break-even ROAS calculator, CSV/RFC 5545 `.ics` calendar export, KOL/carousel briefs).
  - **Pilar 7 (Video & Motion Studio)**: `videoTools.service.ts` (SRT/VTT subtitle validation & auto-fix, platform safe zones, 6s/15s/30s cutdown planner, render size estimator).
  - **Pilar 8 (Monorepo Architecture & Probes)**: `requestContext.ts` (`X-Request-Id`, structured JSON logs with field redaction), `ttlCache.ts`, `pagination.ts`, `/api/v1/health/live` & `/ready` probes, and `SIGINT`/`SIGTERM` graceful shutdown.
  - **Pilar 9 (Security & Multi-Tenant Hardening)**: `securityHeaders.ts` (CSP, HSTS, `nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`), `securityGuards.ts` (magic-byte image verification, SSRF webhook guard, anti-prototype-pollution), and `maskSecret`.
  - **Pilar 10 (Observability, CI/CD & Ecosystem Sync)**: `metrics.ts` + `GET /api/v1/health/metrics` (Prometheus), `ecosystemSync.service.ts` + `GET /api/v1/projects/:id/ecosystem-sync` (`OVERTHINKER_REELS`, `AI_THUMBNAIL_STUDIO`, `OVERTHINKER_VOICE_ENGINE`, `OVERNOTCH`), `.github/workflows/ci.yml`, and `npm run qa:release`.
- **Brand Assets & GitHub Docs**: Refined Ribbon Ligature `O(I.A)` SVGs (`r="154"` inner-ring breathing room), added `oia-github-social-preview.svg`, and updated all Markdown docs with `<picture>` dark/light mode support.
- UI/UX polish: shared icon, notification, mobile navigation, select, table, toast, access-restricted, and not-found components; A4 print rules; local documentation badge and architecture SVG suite.
- Security and runtime hardening for tenant-scoped asset reads, production secret validation, safer JSON handling, and credential-safe export requests.

## [1.0.0] - 2026-11-19
### Added
- **Phases 1–6**: Project & Immutable Logo Vault (SHA-256), Brand DNA Analyzer, 4 Brand Concepts, Fabric.js Design Engine (SVG/PNG/PDF), Smart Mockup Studio & Brand Guidelines/Presentations, Automation Engine & 14-Folder Commercial Export.
- **Phase 7**: Multi-Workspace SaaS & Local Edition (`LOCAL` / `SAAS`), RBAC, Client CRM & Portal, Collaboration Comments & Notifications, Usage & Billing Quotas, Local/S3 Storage Provider Abstraction.
- **Phase 8**: AI Creative Director Chat, Logo Intelligence, Design Critic, Brand Consistency Audit, Creative Briefs & Intelligence PDF Reports.
- **Phase 9**: Non-Destructive AI Image Editing Studio, Image Masks, Protected Logo Regions, Deterministic Logo Compositing, Upscale & Workflows.
- **Phase 10**: Market Research with Source Provenance, Competitor Comparison, Audience Segments & Personas, Brand Positioning, Naming/Tagline Candidates & 22-Section Strategy Reports (PDF/DOCX/JSON).
- **Phase 11**: AI Marketing & Brand Growth Studio (3-Mode Strategist, 6-Platform Social Studio, Copywriting Variants, Content Calendar, Ad Studio + Budget Estimator, 14-Stage Campaign ZIP, Sanitized Landing Pages, AES-256-GCM Platform Integrations, 7-Step Publishing Preflight, CSV Analytics & AI Performance Analyst).
- **Phase 12**: AI Brand Video & Motion Studio (12 Templates, Storyboard & Script Studio, Deterministic Logo Animation, Consent-Gated Voice Profiles & SRT Subtitles, 5-Track Timeline Editor, FFmpeg/Fallback MP4 & WebM Render + Editable Bundle, Video QC, System Diagnostics & SQLite Backup/Restore).
- **Overthinker Studio UI**: Olive-green header (`#394f29`), glass-pill navigation, solid black active pills (`#141812`), and `Plus Jakarta Sans` typography.
- **Release Packaging**: Windows x64 Local Edition package (`packaging/local-windows/`), Cloud Docker package (`packaging/cloud-docker/`), and GitHub Actions (`ci.yml`, `security.yml`, `release.yml`).

## [1.0.0-rc.1] - 2026-11-19
### Verified
- Release Candidate validation across all 12 phases (`17/17` API test suites passing, frontend TypeScript check passing, Local & Cloud packaging verified).
