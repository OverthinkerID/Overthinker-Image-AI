# OIA — CODEX MASTER PROMPT: SECURITY, RUNTIME & CODE-QUALITY BUG REMEDIATION

> **Target Repository:** `OverthinkerID/Overthinker-Image-AI`  
> **Application:** OIA – Overthinker Image AI (`v1.0.0`, Local Edition + Cloud/SaaS Edition)  
> **Source of Truth:** Actual repository source code (`apps/api`, `apps/web`, `packaging/`, `.github/workflows/`)  
> **Audit Baseline:** 151 TypeScript/TSX files scanned (`93` API, `58` Web), `247` verified findings (`6` Critical, `30` High, `45` Medium, `166` Low), `1/17` failing automated API test (`phase12.test.mjs`).

---

## 0. MISSION & STRICT GUARDRAILS

You are a Principal Full-Stack Security & Reliability Engineer tasked with fixing all verified **Critical**, **High**, **Medium**, and selected **Low** bugs in **OIA – Overthinker Image AI**.

### Mandatory Rules
1. **Create a dedicated branch** from the current active branch:
   ```bash
   git checkout -b fix/oia-security-runtime-audit
   ```
2. **DO NOT** push directly to `main`, **DO NOT** force push, **DO NOT** change repository visibility, and **DO NOT** publish a GitHub Release.
3. **DO NOT** rebuild the application, **DO NOT** change the Prisma SQLite database schema or remove migrations, and **DO NOT** remove any existing Phases 1–12 features or routes.
4. **DO NOT** suppress test failures or weaken existing security assertions. Every fix must preserve both `APP_EDITION=LOCAL` and `APP_EDITION=SAAS` compatibility.
5. **Inspect every target file in full before editing.** Never assume line numbers without verifying current file contents.

---

## PHASE 1 — CRITICAL BUGS (FIX FIRST)

### 1.1 Fix Failing Phase 12 Automated Test (`GET /api/v1/diagnostics/system`)
- **Files:** `apps/api/src/modules/diagnostics/diagnostics.routes.ts`, `apps/api/tests/phase12.test.mjs:209`
- **Root Cause:** `GET /api/v1/diagnostics/system` omitted the `securityAudit` object expected by `phase12.test.mjs:209` (`TypeError: Cannot read properties of undefined (reading 'encryptedMarketingTokens')`).
- **Fix:**
  - Restore `securityAudit` in the `/diagnostics/system` response payload, accurately reflecting runtime security posture (e.g., `encryptedMarketingTokens: true`, `strictSaasAuth: isSaasEdition()`, `pathTraversalProtection: true`).
  - Keep all existing diagnostic fields (`status`, `edition`, `database`, `storage`, `system`, `mediaTools`, `videoProviders`, `queues`) unchanged.

### 1.2 Prevent Account Takeover via Token Leakage in Production SaaS
- **Files:** `apps/api/src/modules/auth/auth.service.ts:116,207`, `apps/api/src/modules/auth/auth.routes.ts:22,52`
- **Root Cause:**
  - `POST /api/v1/auth/password-reset/request` returns `resetToken` directly in the HTTP JSON response.
  - `POST /api/v1/auth/register` returns `verificationToken` directly in the HTTP JSON response.
  - In production SaaS mode, any attacker knowing a victim's email can reset their password and take over the account.
- **Fix:**
  - Strip `resetToken` and `verificationToken` from HTTP responses whenever `process.env.NODE_ENV === 'production'` (or when `isSaasEdition()` and `process.env.ALLOW_INSECURE_DEBUG_TOKENS !== 'true'`, while preserving compatibility with automated Node tests running under non-production env).
  - Verify `apps/api/tests/phase7.test.mjs` continues to pass without weakening security in production.

### 1.3 Close Cross-Tenant IDOR & Header Injection on Asset Endpoints
- **Files:**
  - `apps/api/src/app.ts:62-63`
  - `apps/api/src/modules/logos/logos.controller.ts:44`
  - `apps/api/src/modules/logos/logos.service.ts`
  - `apps/api/src/modules/concepts/concepts.routes.ts:15`
  - `apps/api/src/modules/concepts/concepts.controller.ts`
- **Root Cause:**
  - `GET /api/v1/logos/:logoId/file` and `GET /api/v1/concept-assets/:projectId/:conceptId/:filename` only apply `attachAuthContext` without verifying that the parent project belongs to `req.auth.workspaceId`.
  - `serveLogoFile` interpolates `logo.originalFilename` directly into `Content-Disposition` (CRLF/quote injection risk) and sets `Cache-Control: public` on private tenant assets.
- **Fix:**
  - Enforce workspace ownership check (`project.workspaceId === req.auth.workspaceId`, or valid client portal grant for `CLIENT` role) before serving any logo or concept asset file. Return `404` on cross-tenant access.
  - Sanitize `originalFilename` (strip `\r`, `\n`, `"`, `\`, `/`) before setting `Content-Disposition`.
  - Set `Cache-Control: private, max-age=3600` (never `public`) for authenticated tenant assets.

### 1.4 Remove Weak Hardcoded Fallback Secrets in Production SaaS
- **Files:**
  - `apps/api/src/modules/marketing/platformIntegration.adapter.ts:109` (`'brandforge-local-marketing-key-v1'`)
  - `apps/api/src/services/storage.provider.ts:43` (`'local-dev-storage-signing-key'`)
- **Root Cause:** Hardcoded fallback strings allow anyone with repository access to decrypt stored OAuth tokens or forge signed storage URLs if environment variables are unset.
- **Fix:**
  - In `APP_EDITION=SAAS` with `NODE_ENV=production`, throw a clear `AppError(500, 'MISSING_SECURITY_SECRET', ...)` if `MARKETING_TOKEN_SECRET` or `STORAGE_SIGNING_SECRET` is missing or shorter than 32 characters.
  - Keep local convenience fallback strictly restricted to `APP_EDITION=LOCAL` / test environments and log a one-time startup warning.

### 1.5 Harden SQLite `VACUUM INTO` Backup Execution
- **File:** `apps/api/src/modules/diagnostics/diagnostics.routes.ts:82`
- **Root Cause:** Uses `prisma.$executeRawUnsafe(\`VACUUM INTO '${escapedBackupFile}'\`)`.
- **Fix:** Strictly validate that the generated `backupFile` resolves inside `path.resolve(env.storageRoot, '_backups')`, ends with `.db`, and matches a safe filename allowlist (`/^brandforge-backup-\d+\.db$/`) before executing `VACUUM INTO`.

---

## PHASE 2 — HIGH-SEVERITY BUGS

### 2.1 Eliminate Stored XSS on SVG Rendering
- **File:** `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:68,89`
- **Root Cause:** Renders `v.svgContent` and `el.svgContent` via raw `dangerouslySetInnerHTML={{ __html: ... }}`.
- **Fix:**
  - Create a strict sanitizer utility `apps/web/src/lib/sanitizeSvg.ts` that strips `<script>`, `<iframe>`, `<object>`, `<embed>`, `<foreignObject>`, all `on*=` event handler attributes, and `javascript:` / unsafe `data:` URIs — OR render SVGs as non-scriptable `<img src={...} alt={...} />` using encoded `data:image/svg+xml;charset=utf-8,...`.
  - Replace both `dangerouslySetInnerHTML` occurrences with the safe renderer.

### 2.2 Guard All 27 Unhandled `JSON.parse()` Calls
- **Create shared helpers:**
  - `apps/api/src/utils/safeJson.ts`: `export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T`
  - `apps/web/src/lib/utils.ts`: add `export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T`
- **Replace all bare `JSON.parse()` calls in:**
  - **Backend (18 locations):**
    - `apps/api/src/modules/ai/comfyui.service.ts:39`
    - `apps/api/src/modules/ai/provider.manager.ts:33,42`
    - `apps/api/src/modules/automation/workflow.service.ts:87`
    - `apps/api/src/modules/creative-director/brandIntelligence.service.ts:235`
    - `apps/api/src/modules/creative-director/creativeDirector.service.ts:259`
    - `apps/api/src/modules/design-engine/exportEngine.service.ts:14,52`
    - `apps/api/src/modules/design-engine/typographySystem.service.ts:52`
    - `apps/api/src/modules/image-editor/imageEditor.service.ts:45,502`
    - `apps/api/src/modules/marketing/marketing.service.ts:477`
    - `apps/api/src/modules/marketing/platformIntegration.adapter.ts:308`
    - `apps/api/src/modules/mockups/smartMockup.service.ts:44,68,69`
    - `apps/api/src/modules/portal/portal.service.ts:69`
    - `apps/api/src/modules/strategy/brandStrategy.service.ts:268`
    - `apps/api/src/modules/strategy/strategyAi.adapter.ts:156` (critical: LLM output may be malformed JSON!)
    - `apps/api/src/modules/strategy/strategyWorkflow.service.ts:59`
  - **Frontend (9 locations):**
    - `apps/web/src/app/projects/[id]/creative-director/page.tsx:195`
    - `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:75,82`
    - `apps/web/src/components/design-studio/FabricCanvasEditor.tsx:37,64,75`
    - `apps/web/src/components/mockups/MockupGuidelinesWorkspace.tsx:53`

### 2.3 Return HTTP `400` Instead of `500` on Voice Consent Validation
- **Files:** `apps/api/src/modules/video/videoStudio.service.ts:244`, `apps/api/tests/phase12.test.mjs:180`
- **Root Cause:** `createVoiceProfileAndAudio` throws a generic `Error`, resulting in `500 Internal Server Error` when `consentGranted` is `false`.
- **Fix:** Throw `new AppError(400, 'VOICE_CONSENT_REQUIRED', 'Explicit voice consent (consentGranted=true) is required before creating or cloning a voice profile')` and update `phase12.test.mjs:180` to assert `400`.

---

## PHASE 3 — MEDIUM-SEVERITY BUGS & CODE HYGIENE

### 3.1 Fix Missing Auth Credentials on Design Studio Export Requests
- **File:** `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:107,109`
- **Fix:** Include `credentials: 'include'` and active `x-workspace-id` header on `/export/package` and `/documents/:id/export` `fetch()` calls, and display a visible error banner if `!r.ok`.

### 3.2 Enforce `res.ok` Validation & Visible Error States Across Frontend `fetch()` Calls
- Audit all frontend pages (`apps/web/src/app/**/*.tsx` and `apps/web/src/components/**/*.tsx`) where `fetch()` is called without checking `res.ok` (19 occurrences) or where errors are silently swallowed with empty `catch {}` / `.catch(() => undefined)` (23 occurrences).
- Ensure failed mutations and data loads show a clean inline error message rather than failing silently.

### 3.3 Remove Hardcoded `localhost` URL Outside `api.ts`
- Locate any hardcoded `http://localhost:...` outside `apps/web/src/lib/api.ts` and replace it with `API_BASE` or configurable env-backed URLs.

### 3.4 Clean Up Orphaned Layout Components & React List Keys
- Verify zero remaining imports for `AppHeader.tsx`, `AppSidebar.tsx`, `Header.tsx`, and `ExploreNavigation.tsx`; delete them cleanly if completely unused so the repo stays maintainable.
- Replace unstable `key={idx}` / `key={i}` in dynamic React lists with stable composite keys.

---

## PHASE 4 — VERIFICATION & DELIVERABLE REPORT

After completing all fixes, run **every command below without skipping or suppressing failures**:

```bash
npm run build --workspace=apps/api
npx --workspace=apps/api tsc --noEmit
npx --workspace=apps/web tsc --noEmit
npm run test --workspace=apps/api
```

### Required Final Output
1. Summary of every Critical, High, Medium, and Low fix applied (with exact file paths).
2. Exact command outputs and exit codes (`17/17` API tests must pass, `0` TypeScript errors on API and Web).
3. Confirmation of `git status` and active branch (`fix/oia-security-runtime-audit`), confirming `main` was untouched.
4. Any remaining low-severity type-hardening items (`any` / `!.`) left for a future refactor.
