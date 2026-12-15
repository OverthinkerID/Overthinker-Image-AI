# OIA — CODEX MASTER PROMPT: UI/UX ARCHITECTURE, ANTI-SLOP POLISH, DOCUMENTATION & SVG BADGE SUITE

> **Target Repository:** `OverthinkerID/Overthinker-Image-AI`  
> **Product:** OIA – Overthinker Image AI (`v1.0.0`, Local Edition + Cloud/SaaS Edition)  
> **Standards Applied:** Overthinker Web UI Engineer + Overthinker Web UI Architect (Anti-AI-Slop / Unslop) + Overthinker Studio Brand Identity  
> **Source of Truth:** Actual repository codebase (`apps/web`, `apps/api`, `docs/`, `packaging/`, `.github/workflows/`)

---

## 0. MISSION & STRICT GUARDRAILS

You are a Principal UI/UX Engineer, Design Systems Architect, and Technical Documentation Lead. Your mission is to elevate **OIA – Overthinker Image AI** to world-class SaaS visual and engineering quality (inspired by Linear, Vercel, Stripe, Notion, Apple, Figma, and Gradio) while strictly preserving **Overthinker Studio's** olive-green identity, anti-AI-slop discipline, and 100% of existing functionality.

### Mandatory Rules
1. **Create a dedicated branch** from the current active branch:
   ```bash
   git checkout -b chore/oia-ui-ux-docs-polish
   ```
2. **DO NOT** push directly to `main`, **DO NOT** force push, **DO NOT** change repository visibility, and **DO NOT** publish a GitHub Release.
3. **DO NOT** rebuild the app from scratch, **DO NOT** replace Next.js/Tailwind/Express/Prisma/SQLite, **DO NOT** remove any Phases 1–12 features or routes, and **DO NOT** claim PostgreSQL support in `v1.0.0` (both Local and Cloud Editions use SQLite via Prisma).
4. **DO NOT** invent a software license or fabricate fake screenshots/metrics. Mark license as `Owner review pending` unless a `LICENSE` file actually exists.
5. **Preserve the exact original Overthinker logo geometry** (`apps/web/public/overthinker-logo-white.png` and `overthinker-logo-dark.png`) without wrapping it in decorative boxes.

---

## PHASE 1 — PRODUCT DIRECTION & ANTI-AI-SLOP DISCIPLINE (UNSLOP REDLINE)

Establish and enforce the **5 Pillars of Product Direction** and **Quiet Chrome + One Bright Moment** across every page:

1. **Product:** Local-first and cloud-ready AI Creative Studio for brand identity, image generation, non-destructive editing, strategy, marketing, and motion video.
2. **Character:** `tenang, presisi, editorial` (avoid cliché buzzwords).
3. **World:** Modern dark-olive creative studio workstation with tactile flat-surface hierarchy.
4. **Moments:** The active creative canvas, example gallery previews, and primary visual output hold visual richness; surrounding navigation chrome stays quiet.
5. **Signature:** Floating Gradio-style top navigation pill with grouped dropdowns, `⌘K` keycap shortcut, and crisp olive hairline framing.

### Strict Anti-AI-Slop Rules (Zero Exceptions)
- **No Slop Decorations:** Remove all violet-to-blue gradients, gradient text, colored drop-shadow glows (`drop-shadow-[0_0_...]`), neon borders, glossy orbs/blobs, and generic hype badges (`New ✨`, `PRO`, `Beta 🚀`).
- **No Emojis as UI Icons:** Replace any emoji in buttons, headers, labels, or cards with a centralized `AppIcon` wrapper around `lucide-react` (`size={16}` or `18`, `strokeWidth={1.5}`, `currentColor`).
- **Crisp Sentence-Case Copywriting:** Use natural sentence case for labels and headings (avoid `ALL CAPS` with wide tracking on body/form labels), remove unnecessary exclamation marks (`!`), remove cliché greetings (`Welcome back!`), remove trailing periods on short titles/labels, and eliminate hype words (*supercharge, seamless, unlock, magic, revolutionize*).
- **4px Grid Rhythm & Controlled Typography:**
  - All margins, padding, gaps, and control heights must follow a `4px` scale (`p-4`, `p-5`, `p-6`, `gap-2`, `gap-4`, `space-y-6`).
  - Use `Plus Jakarta Sans` (primary) and `font-mono tabular-nums` for KPI numbers, dimensions, file sizes, versions, and table pagination.
  - Favor weights `400` and `500` (`600` for headings/emphasis); avoid excessive `font-extrabold`/`font-black` on small UI elements.
- **Disciplined Motion:** Never use `transition-all` or animate `width`/`height`/`margin`. Use specific `transition-colors`, `transition-opacity`, or `transition-transform` (`duration-150`–`200`). Never use infinite `animate-pulse` or `animate-ping` on static elements (only on true loading skeletons).

---

## PHASE 2 — DESIGN SYSTEM ENGINE & COLOR TOKENS

Refine `apps/web/src/app/globals.css` so Light Mode and Dark Mode both maintain WCAG `>= 4.5:1` contrast with hairline borders (`6%–10%` opacity):

### Core OIA Olive Palette (Preserve)
- **Primary Olive:** `#394F29`
- **Primary Light:** `#A7D487`
- **Dark Background:** `#10120F`
- **Dark Surface:** `#191D17`
- **Dark Active:** `#141812`
- **Primary Text:** `#F4F7F1`
- **Secondary Text:** `#A4AD9C`
- **Accent:** `#C5DD9E`

### Selective Complementary Creative Tokens (For Illustrations & Preview Accents Only)
- Warm Cream `#F3E8D2` · Muted Orange `#D9824B` · Soft Yellow `#E5C663` · Dusty Blue `#6F97B2` · Muted Coral `#D46A5E`

### Nested Radius & Uniform Grid Rules
- Controls/inputs: `8px–10px` (`rounded-lg` / `rounded-xl`)
- Cards: `12px–16px` (`rounded-2xl`)
- All multi-column card grids must use `items-stretch`, `h-full flex flex-col`, and `mt-auto` on card footers/actions so every card in a row has identical height.

---

## PHASE 3 — MODULAR UI COMPONENTS & CONSISTENT NAVIGATION

Audit and upgrade `apps/web/src/components/` to guarantee reusable modular components across all pages:

1. **Centralized `AppIcon` (`apps/web/src/components/ui/AppIcon.tsx`):** Standardizes `lucide-react` sizing (`16`/`18px`) and `strokeWidth={1.5}`.
2. **Consistent Gradio-Style Top Navigation (`apps/web/src/components/layout/TopNavigation.tsx` & `AppShell.tsx`):**
   - Rendered consistently across **every** route inside `max-w-[1360px]` centered layout.
   - Floating pill on scroll (`sticky top-0` transitioning smoothly to centered `rounded-2xl` pill).
   - Exact original Overthinker logo (`overthinker-logo-white.png` in dark mode, `overthinker-logo-dark.png` in light mode) with **no wrapper box** and **no colored glow**.
   - Consolidated dropdown menus beneath the header:
     - `Explore` (`/`)
     - `Create ▾` (Image Generator, AI Image Editor, Image Enhancement, Video & Motion Studio)
     - `Brand ▾` (Brand DNA & Projects, Mockup Studio, AI Creative Director, Market & Strategy, Marketing Studio, Automation & Export)
     - `Workspace ▾` (My Creations, Workspaces, Clients, Team, Client Portal, Usage & Billing)
     - `System ▾` (AI Provider Manager, System Monitor, Settings, Studio Account)
   - Right utilities: `Search ⌘K` command palette trigger, `NotificationCenter` bell, and Light/Dark theme toggle.
   - Delete orphaned unused layout files (`AppHeader.tsx`, `AppSidebar.tsx`, `Header.tsx`, `ExploreNavigation.tsx`) once verified zero imports remain.
3. **Mobile 5-Slot Bottom Navigation & Safe Area:**
   - Add a clean floating mobile bottom navigation bar (`md:hidden`, `rounded-[28px]`, max 5 slots: Explore, Create, Brand, Creations, Menu/Settings) with `paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))'`.
   - Apply `pb-28 md:pb-8` to `<main>` in `AppShell.tsx` so content is never obscured on mobile.
   - Ensure all interactive touch targets on mobile are at least `44px` (`min-h-[44px]`).
4. **Standardized Primitives (`apps/web/src/components/studio/StudioPrimitives.tsx`):**
   - `PageHeader` (contextual title, concise subtitle without trailing period, breadcrumb, 1 primary CTA + optional secondary CTA).
   - `KpiCard` / `StatCard` (crisp `font-mono tabular-nums`, quiet border, clear delta/subtext).
   - `CustomSelect` (themed dropdown replacing inconsistent native `<select>` across filters and forms).
   - `DataTable` component with built-in **Search Bar**, **Pagination** (`tabular-nums`, rows-per-page selector), and `overflow-x-auto` wrapper for projects, clients, team, billing, and monitor tables.
   - `ToastContext` + `NotificationCenter` for non-blocking success/error feedback.
   - `EmptyState`, `LoadingSkeleton`, and accessible `Modal`/`Dialog` (`Escape` close, backdrop click, visible focus ring).
5. **Fallback Pages & Print/Export Support:**
   - Create themed `apps/web/src/app/not-found.tsx` (`404`) and access-restricted (`403`) state component matching OIA Olive tokens.
   - Add `print:hidden` to `TopNavigation` and mobile bottom bar, plus clean `@media print` A4 rules in `globals.css`.

---

## PHASE 4 — COMPLETE SVG ASSET & BADGE SUITE

Generate clean, self-hosted, offline-safe SVG assets (no external `img.shields.io` CDN dependencies) using OIA's Olive palette (`#10120F`, `#141812`, `#191D17`, `#394F29`, `#A7D487`, `#F4F7F1`, `#C5DD9E`):

### 4.1 Custom SVG Badges (`docs/assets/badges/`)
Create crisp flat-design SVG badges (`height="24"`–`28"`, `rx="6"`, `Plus Jakarta Sans`/`Inter` font stack, accessible contrast):
1. `badge-version.svg` — `Version | v1.0.0`
2. `badge-edition.svg` — `Edition | Local + Cloud`
3. `badge-phases.svg` — `Platform | Phases 1–12`
4. `badge-nextjs.svg` — `Frontend | Next.js 14`
5. `badge-express.svg` — `Backend | Express 4 + TS`
6. `badge-prisma-sqlite.svg` — `Database | Prisma + SQLite`
7. `badge-tailwind.svg` — `Styling | Tailwind CSS`
8. `badge-hybrid-ai.svg` — `AI Engine | Local + Cloud Hybrid`
9. `badge-security.svg` — `Security | AES-256-GCM + RBAC`
10. `badge-theme.svg` — `Theme | Dark + Light Mode`
11. `badge-tests.svg` — `API Tests | 17/17 Verified` (update dynamically only if all 17 pass)
12. `badge-license.svg` — `License | Owner Review Pending`

### 4.2 Brand, Architecture & Documentation SVGs (`docs/assets/brand/` & `docs/assets/architecture/`)
Verify, polish, or create accurate SVGs matching the actual codebase:
- `docs/assets/brand/oia-lockup-horizontal-dark.svg` & `oia-lockup-horizontal-light.svg`
- `docs/assets/brand/oia-lockup-vertical-dark.svg` & `oia-lockup-vertical-light.svg`
- `docs/assets/architecture/oia-architecture.svg` (Monorepo: `apps/web` + `apps/api` + Prisma SQLite + Storage + Hybrid AI)
- `docs/assets/architecture/oia-hybrid-ai-workflow.svg` (Local-First + Consent-Gated Cloud AI)
- `docs/assets/architecture/oia-image-editing-workflow.svg` (Non-Destructive Versioned Pipeline & Protected Regions)
- `docs/assets/architecture/oia-brand-creation-workflow.svg` (12-Phase Brand Creation Pipeline)
- `docs/assets/architecture/oia-editions-comparison.svg` (Local Edition vs Cloud Edition architecture comparison)
- `docs/assets/svg/oia-docs-header.svg` (Unified compact SVG header banner for documentation files)

---

## PHASE 5 — COMPLETE DOCUMENTATION SUITE

Create or upgrade every core repository document with consistent SVG headers, local SVG badges, zero broken relative links, and 100% factual accuracy against the codebase:

1. **`README.md`** (Root):
   - Centered `oia-repo-banner.png` + `oia-lockup-horizontal-dark.svg` + row of local SVG badges (`docs/assets/badges/*.svg`).
   - All 16 sections: Product Overview, Key Capabilities (Phases 1–12 table), Feature Showcase & Genuine Screenshots status (`docs/assets/screenshots/README.md`), Architecture & Workflows (embedded SVGs), Local vs Cloud Edition (explicitly noting SQLite in `v1.0.0`), System Requirements, Quick Start Installation (exact verified `npm` commands), AI Provider Configuration, Packaging & Deployment (Windows Local + Docker Cloud), Configuration Reference, Security Overview, Backup & Restore, Troubleshooting, Known Limitations, Documentation Index, Contributing & License (`Owner review pending`), Changelog link, and Roadmap.
2. **`ARCHITECTURE.md`** (Root):
   - Embedded `oia-docs-header.svg` and architecture SVGs.
   - Detailed monorepo layout (`apps/api`, `apps/web`, `packaging/`, `docs/`), Express middleware stack (`tenantContext`, `guardProjectScope`, `rateLimit`, `errorHandler`), Prisma SQLite schema & 12 migrations overview, storage isolation (Local & S3), AES-256-GCM secret vault, Hybrid AI adapter pattern, and Local vs Cloud Edition runtime differences.
3. **`CHANGELOG.md`** (Root):
   - Structured in Keep a Changelog + Semantic Versioning format documenting `v1.0.0-rc.1`, `v1.0.0` (Phases 1–12, Phase 13 Olive Studio UI & Release Hardening, Phase 14 QA Validation, Phase 15 Brand Identity & Presentation, Gradio-Style Top Navigation & Explore Gallery, and UI/UX Anti-Slop Polish).
4. **`CONTRIBUTING.md` & `SECURITY.md`** (Root):
   - Add consistent `oia-docs-header.svg`, clear PR/branch workflow, testing requirements, and accurate security architecture/reporting guidance.
5. **`docs/DESIGN-SYSTEM.md`**:
   - Document the complete OIA UI/UX Design System (5 Pillars, Anti-AI-Slop rules, Olive + Complementary tokens, Light/Dark contrast, 4px grid, typography scale, `AppIcon`, `TopNavigation`, Mobile 5-slot nav, `DataTable`, and 10-point Design QC checklist).
6. **Verify & Align Supporting Docs (`docs/`):**
   - Check `docs/INSTALLATION.md`, `docs/LOCAL-EDITION.md`, `docs/CLOUD-EDITION.md`, `docs/AI-PROVIDERS.md`, `docs/CONFIGURATION.md`, `docs/BACKUP-RESTORE.md`, `docs/TROUBLESHOOTING.md`, `docs/BRAND-IDENTITY.md`, `docs/PRODUCT-PRESENTATION.md`, `docs/BRAND-ASSET-GUIDELINES.md`, and `docs/EXPLORE-GALLERY.md` for version consistency (`v1.0.0`), accurate SQLite claims, and zero broken relative links.

---

## PHASE 6 — 10-POINT DESIGN QC & AUTOMATED VERIFICATION

Run all automated checks without skipping or suppressing failures:

```bash
# 1. Verify TypeScript across API and Web
npx --workspace=apps/api tsc --noEmit
npx --workspace=apps/web tsc --noEmit

# 2. Build API and run full automated test suite
npm run build --workspace=apps/api
npm run test --workspace=apps/api

# 3. Verify zero broken relative links/images across all Markdown files
node -e '
const fs = require("fs");
const path = require("path");
function walk(d, out=[]) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (["node_modules", ".next", "dist", ".git", "storage"].includes(e.name)) continue;
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f, out);
    else if (e.name.endsWith(".md")) out.push(f);
  }
  return out;
}
const broken = [];
for (const f of walk(process.cwd())) {
  const txt = fs.readFileSync(f, "utf8");
  const dir = path.dirname(f);
  const re = /(?:src="|]\()([^)"\s#]+)/g;
  let m;
  while ((m = re.exec(txt)) !== null) {
    const t = m[1];
    if (t.startsWith("http") || t.startsWith("mailto:")) continue;
    if (!fs.existsSync(path.resolve(dir, t))) broken.push(path.relative(process.cwd(), f) + " -> " + t);
  }
}
console.log("BROKEN_LINKS:", broken.length ? broken.join("\n") : "NONE");
if (broken.length) process.exit(1);
'
```

### 10-Point UI/UX Design Quality Control Checklist (Must Report Pass/Fail for Each)
1. World-class SaaS visual polish without AI-slop decorations (no neon glow, violet gradients, or emoji icons).
2. Consistent typography scale, weights (`400`/`500`/`600`), and `font-mono tabular-nums` for numbers.
3. Uniform `4px` spacing rhythm and grid alignment across all pages.
4. Equal-height cards (`items-stretch`, `h-full`, `mt-auto`) and nested border radii.
5. Consistent floating top navigation + grouped dropdowns across every route.
6. Full responsive behavior (Desktop, Tablet, Mobile with 5-slot bottom nav + `pb-28 md:pb-8` safe area, zero horizontal overflow).
7. Clean Dark Mode & Light Mode parity with `>= 4.5:1` contrast.
8. Working interactive controls (`⌘K` search, dropdowns, `CustomSelect`, modals, `DataTable` search/pagination, toasts).
9. Complete local SVG badges & architecture diagrams rendering cleanly with zero broken links.
10. Clean `git status` on branch `chore/oia-ui-ux-docs-polish` with `main` untouched.
