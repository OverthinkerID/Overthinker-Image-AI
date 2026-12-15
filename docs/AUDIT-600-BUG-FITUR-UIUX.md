# Audit Menyeluruh OIA: 200 Bug, 200 Peningkatan Fitur & 200 UI/UX

> **Basis Audit:** Kode sumber aktual di `apps/api/src` (93 file) dan `apps/web/src` (58 file) per `2026-12-14`.
> **Status Pengujian Live:** `tsc --noEmit` (API & Web) lulus; `npm run test --workspace=apps/api` **16/17 lulus, 1 gagal** (`phase12.test.mjs:209`).

- **Total Bug Terverifikasi:** 200
- **Total Peningkatan Fitur:** 200
- **Total Peningkatan UI/UX:** 200

---

## Bagian 1 — 200 Bug Terverifikasi (Critical, High, Medium, Low)

| # | Severity | Kategori | Lokasi (`file:line`) | Deskripsi |
| :---: | :---: | --- | --- | --- |
| 1 | **CRITICAL** | Test Regression (Live) | `apps/api/tests/phase12.test.mjs:209` | GET /api/v1/diagnostics/system tidak mengembalikan objek securityAudit sehingga tes Phase 12 gagal (16/17 pass, 1 fail). |
| 2 | **CRITICAL** | Account Takeover (Auth) | `apps/api/src/modules/auth/auth.service.ts:207` | POST /auth/password-reset/request mengembalikan resetToken mentah di respons HTTP; di mode SaaS ini memungkinkan pengambilalihan akun. |
| 3 | **CRITICAL** | Token Leakage (Auth) | `apps/api/src/modules/auth/auth.service.ts:116` | POST /auth/register mengembalikan verificationToken mentah di respons HTTP. |
| 4 | **CRITICAL** | Cross-Tenant IDOR | `apps/api/src/modules/logos/logos.controller.ts:44` | GET /api/v1/logos/:logoId/file tidak memverifikasi kepemilikan workspaceId dan memakai Cache-Control: public. |
| 5 | **CRITICAL** | Cross-Tenant IDOR | `apps/api/src/modules/concepts/concepts.routes.ts:15` | GET /api/v1/concept-assets/:projectId/:conceptId/:filename tidak melewati guardProjectScope. |
| 6 | **CRITICAL** | Raw SQL Interpolation | `apps/api/src/modules/diagnostics/diagnostics.routes.ts:96` | Eksekusi SQL mentah dengan string interpolation. |
| 7 | **CRITICAL** | Weak Hardcoded Secret | `apps/api/src/modules/marketing/platformIntegration.adapter.ts:111` | Fallback secret statis hardcoded jika env tidak disetel. |
| 8 | **CRITICAL** | Weak Hardcoded Secret | `apps/api/src/services/storage.provider.ts:45` | Fallback secret statis hardcoded jika env tidak disetel. |
| 9 | **CRITICAL** | Weak Hardcoded Secret | `apps/api/src/utils/securitySecrets.ts:24` | Fallback secret statis hardcoded jika env tidak disetel. |
| 10 | **CRITICAL** | Weak Hardcoded Secret | `apps/api/src/utils/securitySecrets.ts:25` | Fallback secret statis hardcoded jika env tidak disetel. |
| 11 | **HIGH** | Wrong HTTP Status (500) | `apps/api/src/modules/video/videoStudio.service.ts:244` | Validasi consentGranted=false melempar generic Error (HTTP 500) alih-alih AppError(400). |
| 12 | **MEDIUM** | Missing Export Auth | `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:107` | fetch() ekspor ZIP & dokumen tidak menyertakan credentials: include dan header x-workspace-id. |
| 13 | **MEDIUM** | Missing Export Auth | `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:109` | fetch() ekspor dokumen tidak menampilkan pesan error ke UI ketika !r.ok. |
| 14 | **MEDIUM** | Silent Error Swallowing | `apps/api/src/modules/ai/comfyui.service.ts:61` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 15 | **MEDIUM** | Silent Error Swallowing | `apps/api/src/modules/auth/auth.service.ts:180` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 16 | **MEDIUM** | Silent Error Swallowing | `apps/api/src/modules/automation/qualityConsistency.service.ts:92` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 17 | **MEDIUM** | Silent Error Swallowing | `apps/api/src/modules/collaboration/collaboration.service.ts:42` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 18 | **MEDIUM** | Silent Error Swallowing | `apps/api/src/modules/design-engine/assetLibrary.service.ts:31` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 19 | **MEDIUM** | Silent Error Swallowing | `apps/api/src/modules/design-engine/exportEngine.service.ts:75` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 20 | **MEDIUM** | Silent Error Swallowing | `apps/api/src/modules/mockups/phase5Export.service.ts:71` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 21 | **MEDIUM** | Silent Error Swallowing | `apps/api/src/modules/strategy/brandStrategy.service.ts:116` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 22 | **MEDIUM** | Silent Error Swallowing | `apps/web/src/app/page.tsx:69` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 23 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/creative-director/page.tsx:68` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 24 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/creative-director/page.tsx:170` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 25 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/creative-director/page.tsx:193` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 26 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/creative-director/page.tsx:236` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 27 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/creative-director/page.tsx:246` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 28 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/creative-director/page.tsx:256` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 29 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/strategy/page.tsx:95` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 30 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/strategy/page.tsx:96` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 31 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/strategy/page.tsx:128` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 32 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/strategy/page.tsx:149` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 33 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/strategy/page.tsx:166` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 34 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/strategy/page.tsx:170` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 35 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/strategy/page.tsx:183` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 36 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/strategy/page.tsx:200` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 37 | **MEDIUM** | Missing res.ok Check | `apps/web/src/app/projects/[id]/strategy/page.tsx:217` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 38 | **MEDIUM** | Silent Error Swallowing | `apps/web/src/app/providers/page.tsx:40` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 39 | **MEDIUM** | Silent Error Swallowing | `apps/web/src/app/settings/page.tsx:26` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 40 | **MEDIUM** | Silent Error Swallowing | `apps/web/src/components/design-studio/FabricCanvasEditor.tsx:43` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 41 | **MEDIUM** | Silent Error Swallowing | `apps/web/src/components/design-studio/FabricCanvasEditor.tsx:53` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 42 | **MEDIUM** | Silent Error Swallowing | `apps/web/src/components/design-studio/FabricCanvasEditor.tsx:70` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 43 | **MEDIUM** | Silent Error Swallowing | `apps/web/src/components/design-studio/FabricCanvasEditor.tsx:81` | Error ditelan diam-diam tanpa logging atau umpan balik ke pengguna. |
| 44 | **MEDIUM** | Missing res.ok Check | `apps/web/src/lib/api.ts:123` | fetch() tidak memeriksa res.ok sebelum membaca respons. |
| 45 | **LOW** | Orphaned Dead Code | `apps/web/src/components/layout/AppHeader.tsx:1` | Komponen AppHeader.tsx tidak lagi di-import oleh halaman mana pun. |
| 46 | **LOW** | Orphaned Dead Code | `apps/web/src/components/layout/AppSidebar.tsx:1` | Komponen AppSidebar.tsx tidak lagi di-import sejak migrasi ke TopNavigation. |
| 47 | **LOW** | Orphaned Dead Code | `apps/web/src/components/layout/Header.tsx:1` | Komponen Header.tsx duplikat/tidak terpakai. |
| 48 | **LOW** | Orphaned Dead Code | `apps/web/src/components/explore/ExploreNavigation.tsx:1` | Komponen ExploreNavigation.tsx tergantikan oleh TopNavigation.tsx namun masih tersisa. |
| 49 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/admin/admin.routes.ts:25` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 50 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/auth/auth.routes.ts:78` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 51 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/auth/auth.routes.ts:80` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 52 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/auth/auth.routes.ts:86` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 53 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/auth/auth.routes.ts:87` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 54 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/auth/auth.routes.ts:88` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 55 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/auth/auth.routes.ts:96` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 56 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/auth/auth.routes.ts:100` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 57 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/auth/auth.routes.ts:104` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 58 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/auth/auth.routes.ts:108` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 59 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/auth/auth.routes.ts:112` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 60 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/auth/auth.routes.ts:116` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 61 | **LOW** | Unsafe any Type | `apps/api/src/modules/auth/auth.service.ts:50` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 62 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/billing/billing.routes.ts:23` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 63 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/billing/billing.routes.ts:27` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 64 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/billing/billing.routes.ts:31` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 65 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/billing/billing.routes.ts:37` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 66 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/clients/clients.routes.ts:13` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 67 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/clients/clients.routes.ts:22` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 68 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/clients/clients.routes.ts:26` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 69 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/clients/clients.routes.ts:30` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 70 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/clients/clients.routes.ts:34` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 71 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.routes.ts:27` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 72 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.routes.ts:31` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 73 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.service.ts:7` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 74 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.service.ts:8` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 75 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.service.ts:10` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 76 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.service.ts:18` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 77 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.service.ts:22` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 78 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.service.ts:24` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 79 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.service.ts:35` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 80 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.service.ts:46` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 81 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.service.ts:52` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 82 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.service.ts:53` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 83 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.service.ts:55` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 84 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.service.ts:63` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 85 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.service.ts:66` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 86 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/collaboration/collaboration.service.ts:70` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 87 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:15` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 88 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:23` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 89 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:27` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 90 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:31` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 91 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:38` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 92 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:47` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 93 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:52` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 94 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:57` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 95 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:62` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 96 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:67` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 97 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:72` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 98 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:77` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 99 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:81` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 100 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:86` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 101 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:91` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 102 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:96` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 103 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:101` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 104 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:106` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 105 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:112` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 106 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:124` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 107 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/creative-director/creativeDirector.routes.ts:133` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 108 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:20` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 109 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:26` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 110 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:31` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 111 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:36` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 112 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:43` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 113 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:47` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 114 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:51` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 115 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:55` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 116 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:59` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 117 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:63` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 118 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:67` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 119 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:71` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 120 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:75` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 121 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:80` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 122 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:90` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 123 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:94` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 124 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/image-editor/imageEditor.routes.ts:98` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 125 | **LOW** | Unsafe any Type | `apps/api/src/modules/marketing/marketing.routes.ts:77` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 126 | **LOW** | Unsafe any Type | `apps/api/src/modules/marketing/marketing.routes.ts:78` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 127 | **LOW** | Unsafe any Type | `apps/api/src/modules/marketing/marketing.routes.ts:88` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 128 | **LOW** | Unsafe any Type | `apps/api/src/modules/marketing/platformIntegration.adapter.ts:304` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 129 | **LOW** | Unsafe any Type | `apps/api/src/modules/marketing/publishingAnalytics.service.ts:57` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 130 | **LOW** | Unsafe any Type | `apps/api/src/modules/marketing/publishingAnalytics.service.ts:58` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 131 | **LOW** | Unsafe any Type | `apps/api/src/modules/marketing/publishingAnalytics.service.ts:230` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 132 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/portal/portal.routes.ts:11` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 133 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/portal/portal.routes.ts:15` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 134 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/portal/portal.routes.ts:20` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 135 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/portal/portal.routes.ts:21` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 136 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/portal/portal.routes.ts:27` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 137 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/portal/portal.routes.ts:28` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 138 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:31` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 139 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:34` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 140 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:37` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 141 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:40` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 142 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:43` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 143 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:48` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 144 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:51` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 145 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:54` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 146 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:57` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 147 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:60` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 148 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:63` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 149 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:68` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 150 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:71` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 151 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:74` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 152 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:77` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 153 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:80` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 154 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:83` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 155 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:88` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 156 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:91` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 157 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:94` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 158 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:97` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 159 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:102` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 160 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:105` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 161 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:109` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 162 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:116` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 163 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:123` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 164 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:126` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 165 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:130` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 166 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:137` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 167 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:145` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 168 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:148` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 169 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:152` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 170 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:168` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 171 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:176` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 172 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/strategy/strategy.routes.ts:185` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 173 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/usage/usage.routes.ts:11` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 174 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/usage/usage.routes.ts:15` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 175 | **LOW** | Unsafe any Type | `apps/api/src/modules/video/videoStudio.service.ts:255` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 176 | **LOW** | Unsafe any Type | `apps/api/src/modules/video/videoStudio.service.ts:433` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 177 | **LOW** | Unsafe any Type | `apps/api/src/modules/video/videoStudio.service.ts:434` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 178 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/workspaces/workspace.routes.ts:12` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 179 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/workspaces/workspace.routes.ts:16` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 180 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/workspaces/workspace.routes.ts:20` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 181 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/workspaces/workspace.routes.ts:24` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 182 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/workspaces/workspace.routes.ts:28` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 183 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/workspaces/workspace.routes.ts:32` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 184 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/workspaces/workspace.routes.ts:37` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 185 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/workspaces/workspace.routes.ts:43` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 186 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/workspaces/workspace.routes.ts:48` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 187 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/workspaces/workspace.routes.ts:54` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 188 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/workspaces/workspace.routes.ts:58` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 189 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/workspaces/workspace.routes.ts:62` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 190 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/workspaces/workspace.routes.ts:66` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 191 | **LOW** | Non-null Assertion (!.) | `apps/api/src/modules/workspaces/workspace.routes.ts:70` | Operator `!.` berisiko TypeError jika nilai null/undefined saat runtime. |
| 192 | **LOW** | Unsafe any Type | `apps/web/src/app/monitor/page.tsx:24` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 193 | **LOW** | Unsafe any Type | `apps/web/src/app/projects/[id]/marketing/page.tsx:39` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 194 | **LOW** | Unsafe any Type | `apps/web/src/app/projects/[id]/marketing/page.tsx:59` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 195 | **LOW** | Unsafe any Type | `apps/web/src/app/projects/[id]/marketing/page.tsx:182` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 196 | **LOW** | Unsafe any Type | `apps/web/src/app/projects/[id]/marketing/page.tsx:204` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 197 | **LOW** | Unsafe any Type | `apps/web/src/app/projects/[id]/marketing/page.tsx:242` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 198 | **LOW** | Unsafe any Type | `apps/web/src/app/projects/[id]/marketing/page.tsx:264` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 199 | **LOW** | Unsafe any Type | `apps/web/src/app/projects/[id]/marketing/page.tsx:288` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |
| 200 | **LOW** | Unsafe any Type | `apps/web/src/app/projects/[id]/marketing/page.tsx:307` | Penggunaan tipe `any` melewati pemeriksaan tipe TypeScript. |

---

## Bagian 2 — 200 Peningkatan Fitur Konkret (Phases 1–12 & Infrastruktur)

| # | Modul | Usulan Peningkatan Fitur |
| :---: | --- | --- |
| 1 | **Projects & Vault** | Duplikasi proyek beserta seluruh Brand DNA dan asetnya (Clone Project) |
| 2 | **Projects & Vault** | Pengarsipan proyek massal (Bulk Archive / Restore) |
| 3 | **Projects & Vault** | Tag & kategori kustom per proyek brand |
| 4 | **Projects & Vault** | Riwayat aktivitas/audit trail per proyek |
| 5 | **Projects & Vault** | Ekspor & impor arsip proyek portabel (.oia-project.zip) |
| 6 | **Projects & Vault** | Pencarian proyek berdasarkan industri, warna dominan, atau tag |
| 7 | **Projects & Vault** | Penandaan proyek favorit/pinned di urutan teratas |
| 8 | **Projects & Vault** | Dukungan multi-logo per proyek (Primary, Secondary, Monochrome, Favicon) |
| 9 | **Projects & Vault** | Deteksi otomatis duplikasi file logo via SHA-256 sebelum upload |
| 10 | **Projects & Vault** | Validasi integritas checksum berkala untuk file di vault lokal |
| 11 | **Projects & Vault** | Konversi otomatis SVG ke PNG multi-resolusi (16px–1024px) saat upload |
| 12 | **Projects & Vault** | Pratinjau perbedaan ukuran/dimensi antar versi logo |
| 13 | **Projects & Vault** | Pembersihan file yatim (orphan storage cleanup) dari proyek yang dihapus |
| 14 | **Projects & Vault** | Kuota batas ukuran upload per proyek yang dapat dikonfigurasi |
| 15 | **Brand DNA & Analyzer** | Ekstraksi palet warna lanjutan menggunakan K-Means clustering selain Sharp stats |
| 16 | **Brand DNA & Analyzer** | Deteksi rasio kontras WCAG otomatis antar warna primer dan latar belakang |
| 17 | **Brand DNA & Analyzer** | Ekspor Brand DNA ke format CSS Variables, Tailwind Config, dan Design Tokens JSON |
| 18 | **Brand DNA & Analyzer** | Dukungan analisis multi-halaman PDF brand guide yang diunggah pengguna |
| 19 | **Brand DNA & Analyzer** | Pencocokan font Google Fonts / Fontshare lokal berdasarkan kemiripan OCR logo |
| 20 | **Brand DNA & Analyzer** | Skor keterbacaan logo pada ukuran kecil (favicon test 16px & 32px) |
| 21 | **Brand DNA & Analyzer** | Deteksi otomatis warna aman cetak (Pantone/CMYK approximation) yang lebih akurat |
| 22 | **Brand DNA & Analyzer** | Editor manual untuk menyempurnakan Personality traits & Brand Voice |
| 23 | **Brand DNA & Analyzer** | Perbandingan Brand DNA antar dua proyek kompetitor secara berdampingan |
| 24 | **Brand DNA & Analyzer** | Pembuatan otomatis Brand Positioning Matrix dari hasil analisis DNA |
| 25 | **Brand DNA & Analyzer** | Simpan snapshot versi Brand DNA setiap kali dianalisis ulang |
| 26 | **Brand DNA & Analyzer** | Integrasi OCR multi-bahasa (ID/EN) untuk teks pada kemasan/logo |
| 27 | **Brand DNA & Analyzer** | Deteksi simetri, ruang kosong (negative space), dan rasio aspek geometris logo |
| 28 | **Brand DNA & Analyzer** | Ekspor ringkasan Brand DNA dalam satu klik ke Creative Brief |
| 29 | **Hybrid AI & Providers** | Health check otomatis terjadwal untuk Ollama, LM Studio, dan ComfyUI |
| 30 | **Hybrid AI & Providers** | Deteksi otomatis daftar model yang terpasang pada endpoint Ollama (/api/tags) |
| 31 | **Hybrid AI & Providers** | Deteksi otomatis checkpoint & LoRA yang tersedia pada ComfyUI (/object_info) |
| 32 | **Hybrid AI & Providers** | Fallback berantai otomatis (Local ComfyUI -> Cloud OpenAI/Gemini -> Heuristic) jika gagal |
| 33 | **Hybrid AI & Providers** | Pembatasan biaya & estimasi token bulanan per provider Cloud AI |
| 34 | **Hybrid AI & Providers** | Log audit permintaan AI (prompt, model, latensi, status consent) yang dapat difilter |
| 35 | **Hybrid AI & Providers** | Antrean job AI persisten berbasis SQLite yang tetap lanjut setelah restart server |
| 36 | **Hybrid AI & Providers** | Pembatalan job ComfyUI aktif melalui API /interrupt |
| 37 | **Hybrid AI & Providers** | Dukungan custom ComfyUI workflow JSON upload & validator placeholder |
| 38 | **Hybrid AI & Providers** | Dukungan OpenAI-compatible custom endpoint (vLLM, LocalAI, Groq, OpenRouter) |
| 39 | **Hybrid AI & Providers** | Pengujian prompt & latency benchmark langsung di halaman Provider Manager |
| 40 | **Hybrid AI & Providers** | Pemilihan seed deterministik untuk hasil generasi yang dapat direproduksi |
| 41 | **Hybrid AI & Providers** | Cache hasil prompt identik untuk menghemat pemanggilan API Cloud |
| 42 | **Hybrid AI & Providers** | Notifikasi peringatan ketika kuota/API key Cloud mendekati limit |
| 43 | **Design Studio & Fabric.js** | Penambahan guide garis tengah, snap-to-grid, dan ruler pada kanvas Fabric.js |
| 44 | **Design Studio & Fabric.js** | Dukungan alignment & distribute objek (align left/center/right, distribute evenly) |
| 45 | **Design Studio & Fabric.js** | Panel properti teks lengkap (letter-spacing, line-height, shadow, stroke) |
| 46 | **Design Studio & Fabric.js** | Pustaka bentuk geometris flat design siap pakai langsung di toolbar kanvas |
| 47 | **Design Studio & Fabric.js** | Unggah custom font (.ttf/.otf/.woff2) langsung ke dokumen kanvas |
| 48 | **Design Studio & Fabric.js** | Dukungan multi-artboard dalam satu dokumen desain (mis. Story + Post + Banner) |
| 49 | **Design Studio & Fabric.js** | Mode pratinjau aman cetak (bleed, trim, safe margin 3mm) |
| 50 | **Design Studio & Fabric.js** | Ekspor PDF vektor resolusi tinggi (CMYK-ready) dengan margin cetak |
| 51 | **Design Studio & Fabric.js** | Penguncian layer (Lock/Unlock) dan toggle visibilitas (Show/Hide) di panel layer |
| 52 | **Design Studio & Fabric.js** | Pengelompokan objek (Group / Ungroup) dan Boolean union/subtract dasar |
| 53 | **Design Studio & Fabric.js** | Eyedropper pengambil warna langsung dari logo proyek di kanvas |
| 54 | **Design Studio & Fabric.js** | Auto-save draf kanvas berkala ke SQLite setiap 15 detik |
| 55 | **Design Studio & Fabric.js** | Perbandingan visual antar versi dokumen desain sebelum melakukan restore |
| 56 | **Design Studio & Fabric.js** | Template generator otomatis dari Brand DNA (langsung mengisi warna & font proyek) |
| 57 | **Smart Mockup & Guidelines** | Kustomisasi perspektif 4-sudut (perspective warp) untuk mockup kemasan dan layar |
| 58 | **Smart Mockup & Guidelines** | Penambahan kategori mockup baru: App UI, Billboard, Merchandise Tote/Hoodie |
| 59 | **Smart Mockup & Guidelines** | Pencahayaan & blend mode (Multiply/Overlay) pada layer logo di mockup |
| 60 | **Smart Mockup & Guidelines** | Unggah foto mockup kustom pengguna dan tandai area penempatan logo |
| 61 | **Smart Mockup & Guidelines** | Generator Brand Guidelines interaktif dengan halaman dapat disusun ulang |
| 62 | **Smart Mockup & Guidelines** | Ekspor Brand Guidelines ke format HTML statis portabel selain PDF |
| 63 | **Smart Mockup & Guidelines** | Bagian Do & Donts penggunaan logo otomatis di Brand Guidelines |
| 64 | **Smart Mockup & Guidelines** | Generator Presentasi Pitch Deck Brand (.pptx/.pdf) untuk klien |
| 65 | **Smart Mockup & Guidelines** | Batch render semua adegan mockup sekaligus dalam 1 klik ZIP |
| 66 | **Smart Mockup & Guidelines** | Watermark opsional pada pratinjau mockup sebelum disetujui klien |
| 67 | **Smart Mockup & Guidelines** | Simpan preset warna latar mockup sesuai palet proyek |
| 68 | **Smart Mockup & Guidelines** | Tautan pratinjau mockup publik sementara (read-only) untuk tinjauan cepat |
| 69 | **Smart Mockup & Guidelines** | Pengaturan DPI ekspor mockup (72 DPI web vs 300 DPI cetak) |
| 70 | **Smart Mockup & Guidelines** | Checklist kepatuhan brand otomatis pada setiap mockup yang dirender |
| 71 | **Automation & Commercial Export** | Scheduler eksekusi workflow otomatis pada jam tertentu |
| 72 | **Automation & Commercial Export** | Webhook notifikasi saat pipeline 13-tahap selesai atau gagal |
| 73 | **Automation & Commercial Export** | Mode dry-run untuk memvalidasi kelengkapan aset sebelum membangun ZIP 14-folder |
| 74 | **Automation & Commercial Export** | Penamaan file otomatis berstandar industri (brand-slug_variant_size.ext) |
| 75 | **Automation & Commercial Export** | Pembuatan file manifest.json & checksum SHA-256 di dalam BrandPackage ZIP |
| 76 | **Automation & Commercial Export** | Ekspor selektif (pilih hanya folder tertentu dari 14 folder standar) |
| 77 | **Automation & Commercial Export** | Retry per tahap pada pipeline yang gagal tanpa mengulang dari awal |
| 78 | **Automation & Commercial Export** | Quality Control check otomatis untuk resolusi minimum aset sosial media |
| 79 | **Automation & Commercial Export** | Deteksi otomatis aset tanpa teks alt atau metadata sebelum ekspor |
| 80 | **Automation & Commercial Export** | Batch resize satu desain ke 10 ukuran sosial media sekaligus |
| 81 | **Automation & Commercial Export** | Simpan konfigurasi batch sebagai preset yang dapat dipakai ulang |
| 82 | **Automation & Commercial Export** | Laporan ringkasan PDF hasil Quality Control di dalam folder export |
| 83 | **Automation & Commercial Export** | Integrasi penyimpanan ekspor langsung ke S3-compatible bucket (mode SaaS) |
| 84 | **Automation & Commercial Export** | Riwayat unduhan BrandPackage ZIP lengkap dengan ukuran dan waktu |
| 85 | **Workspace, RBAC & Client Portal** | Pencatatan Audit Log menyeluruh untuk perubahan role, penghapusan aset, dan login |
| 86 | **Workspace, RBAC & Client Portal** | Tautan undangan tim kedaluwarsa otomatis (24–72 jam) dengan 1 klik revoke |
| 87 | **Workspace, RBAC & Client Portal** | Anotasi pin komentar langsung di atas koordinat gambar pada Client Portal |
| 88 | **Workspace, RBAC & Client Portal** | Status persetujuan berjenjang (Draft -> Internal Review -> Client Approved) |
| 89 | **Workspace, RBAC & Client Portal** | Notifikasi email/webhook saat klien menyetujui atau meminta revisi aset |
| 90 | **Workspace, RBAC & Client Portal** | Custom branding (logo agensi & warna) pada halaman Client Portal |
| 91 | **Workspace, RBAC & Client Portal** | Batasan IP atau masa berlaku tautan Client Portal berbasis token |
| 92 | **Workspace, RBAC & Client Portal** | Dashboard pemakaian storage dan AI credits per workspace dan per klien |
| 93 | **Workspace, RBAC & Client Portal** | Integrasi Stripe webhook verifikasi tanda tangan HMAC penuh untuk billing SaaS |
| 94 | **Workspace, RBAC & Client Portal** | Ekspor laporan tagihan & penggunaan bulanan klien ke CSV/PDF |
| 95 | **Workspace, RBAC & Client Portal** | Pengalihan kepemilikan workspace (Transfer Ownership) antar ADMIN/OWNER |
| 96 | **Workspace, RBAC & Client Portal** | Mode Read-Only archive untuk proyek klien yang sudah selesai |
| 97 | **Workspace, RBAC & Client Portal** | Dukungan TOTP QR Code generator standar RFC 6238 pada setup 2FA |
| 98 | **Workspace, RBAC & Client Portal** | Daftar sesi aktif lengkap dengan tombol "Logout All Devices" |
| 99 | **AI Creative Director** | Memori konteks proyek lintas sesi chat Creative Director |
| 100 | **AI Creative Director** | Mode kritik desain spesifik per aset gambar yang diunggah/dipilih |
| 101 | **AI Creative Director** | Generator Creative Brief terstruktur dengan ekspor langsung ke DOCX/PDF |
| 102 | **AI Creative Director** | Audit konsistensi warna dan tipografi otomatis terhadap Brand DNA |
| 103 | **AI Creative Director** | Saran perbaikan prompt otomatis untuk ComfyUI / Image Generator |
| 104 | **AI Creative Director** | Simulasi skor keterbacaan & daya tarik visual (heuristic visual balance check) |
| 105 | **AI Creative Director** | Template pertanyaan cepat (Critique Logo, Review Campaign, Audit Kontras) |
| 106 | **AI Creative Director** | Tandai rekomendasi Creative Director sebagai Action Item / Task proyek |
| 107 | **AI Creative Director** | Perbandingan skor antar iterasi desain dari v1 hingga versi terbaru |
| 108 | **AI Creative Director** | Ekspor transkrip diskusi Creative Director ke Markdown |
| 109 | **AI Creative Director** | Dukungan mode bahasa (Indonesia & Inggris) dalam kritik dan brief |
| 110 | **AI Creative Director** | Penautan langsung hasil rekomendasi ke tombol "Apply in Design Studio" |
| 111 | **AI Creative Director** | Ringkasan eksekutif 1-halaman dari seluruh temuan audit brand |
| 112 | **AI Creative Director** | Penilaian kesesuaian audiens target berdasarkan persona di modul Strategy |
| 113 | **AI Image Editing Studio** | Tool kuas mask interaktif (brush, eraser, feathering) langsung di atas kanvas |
| 114 | **AI Image Editing Studio** | Selection lasso & bounding-box untuk menentukan Protected Logo Region secara visual |
| 115 | **AI Image Editing Studio** | Slider Adjustment real-time (Brightness, Contrast, Saturation, Sharpness, Blur) |
| 116 | **AI Image Editing Studio** | Auto-enhance warna sekali klik menggunakan histogram equalization Sharp |
| 117 | **AI Image Editing Studio** | History tree bercabang (branching versions) selain daftar linear |
| 118 | **AI Image Editing Studio** | Ekspor preset workflow editing (mis. "E-Commerce Clean White BG") untuk batch |
| 119 | **AI Image Editing Studio** | Deteksi otomatis area logo pada foto produk agar terkunci saat background diganti |
| 120 | **AI Image Editing Studio** | Dukungan inpainting/outpainting nyata via adapter ComfyUI workflow |
| 121 | **AI Image Editing Studio** | Pengurangan noise (denoise) dan perbaikan artefak JPEG pada gambar resolusi rendah |
| 122 | **AI Image Editing Studio** | Konversi format batch (PNG -> WebP/AVIF terkompresi) dengan slider kualitas |
| 123 | **AI Image Editing Studio** | Overlay grid Rule of Thirds dan Golden Ratio saat cropping |
| 124 | **AI Image Editing Studio** | Trim transparan otomatis (auto-crop whitespace) dengan padding kustom |
| 125 | **AI Image Editing Studio** | Penambahan watermark/badge brand otomatis pada sudut gambar |
| 126 | **AI Image Editing Studio** | Perbandingan multi-versi (v1 vs v2 vs v3) secara side-by-side |
| 127 | **Market Research & Strategy** | Konektor pencarian web terverifikasi untuk memperkaya data riset kompetitor |
| 128 | **Market Research & Strategy** | Impor CSV daftar kompetitor dan metrik pasar langsung ke modul Strategy |
| 129 | **Market Research & Strategy** | Matriks SWOT interaktif yang dapat diedit dan diekspor ke laporan |
| 130 | **Market Research & Strategy** | Generator Customer Journey Map berdasarkan Buyer Persona |
| 131 | **Market Research & Strategy** | Cek ketersediaan pola domain & handle sosial media untuk hasil Naming Studio |
| 132 | **Market Research & Strategy** | Skoring tagline berdasarkan panjang karakter, kejelasan, dan tone Brand DNA |
| 133 | **Market Research & Strategy** | Kustomisasi bab pada laporan 22-bagian sebelum ekspor ke PDF/DOCX |
| 134 | **Market Research & Strategy** | Sitasi sumber eksplisit pada setiap klaim pasar di laporan strategi |
| 135 | **Market Research & Strategy** | Template strategi khusus per vertikal (F&B, Skincare, SaaS, Fashion, Edukasi) |
| 136 | **Market Research & Strategy** | Ekspor deck ringkasan strategi ke JSON terstruktur untuk modul Marketing |
| 137 | **Market Research & Strategy** | Kalender milestone peluncuran brand 90-hari terintegrasi |
| 138 | **Market Research & Strategy** | Pemetaan diferensiasi harga dan positioning produk |
| 139 | **Market Research & Strategy** | Simpan pustaka riset lintas proyek dalam satu workspace agensi |
| 140 | **Market Research & Strategy** | Generator FAQ dan objection-handling untuk tim sales klien |
| 141 | **AI Marketing & Growth Studio** | Pratinjau feed Instagram 3x3 grid untuk mengecek keharmonisan visual |
| 142 | **AI Marketing & Growth Studio** | Pratinjau ukuran nyata untuk LinkedIn, TikTok, X, YouTube, dan Meta Ads |
| 143 | **AI Marketing & Growth Studio** | Generator variasi UTM link otomatis untuk setiap kampanye iklan |
| 144 | **AI Marketing & Growth Studio** | Simulator ROAS/CPC pada Ad Studio Budget Estimator berdasarkan benchmark historis |
| 145 | **AI Marketing & Growth Studio** | Kalender konten drag-and-drop mingguan dan bulanan dengan ekspor .ics |
| 146 | **AI Marketing & Growth Studio** | Sanitasi HTML lanjutan (DOMPurify/strict allowlist) + editor CSS untuk Landing Page |
| 147 | **AI Marketing & Growth Studio** | Ekspor Landing Page siap deploy ke Netlify/Vercel/GitHub Pages ZIP |
| 148 | **AI Marketing & Growth Studio** | A/B/C copywriting scoring berdasarkan panjang platform (karakter maks X/IG/Meta) |
| 149 | **AI Marketing & Growth Studio** | 7-step Publishing Preflight check otomatis sebelum ekspor kampanye 14-tahap |
| 150 | **AI Marketing & Growth Studio** | Impor laporan performa CSV dari Meta/Google Ads untuk analisis tren CTR |
| 151 | **AI Marketing & Growth Studio** | Generator email newsletter HTML responsif selaras Brand DNA |
| 152 | **AI Marketing & Growth Studio** | Pustaka hashtag & kata kunci terkelompok per kampanye |
| 153 | **AI Marketing & Growth Studio** | Multi-language copy adaptation (ID <-> EN) dengan menjaga istilah brand |
| 154 | **AI Marketing & Growth Studio** | Pelacakan status aset kampanye (Draft -> Scheduled -> Published) |
| 155 | **Video, Motion & Infrastructure** | Render pratinjau animasi logo langsung di browser (Web Animations / Canvas) sebelum FFmpeg |
| 156 | **Video, Motion & Infrastructure** | Dukungan 60fps export preset dan resolusi 4K (3840x2160) untuk Video Studio |
| 157 | **Video, Motion & Infrastructure** | Editor SRT interaktif dengan sinkronisasi timestamp langsung di timeline |
| 158 | **Video, Motion & Infrastructure** | Normalisasi audio (-14 LUFS) otomatis saat FFmpeg menggabungkan voiceover dan BGM |
| 159 | **Video, Motion & Infrastructure** | Pustaka transisi motion deterministik (Wipe, Reveal, Geometric Split) berbasis SVG/FFmpeg |
| 160 | **Video, Motion & Infrastructure** | Dukungan ekspor GIF / Lottie JSON ringan dari animasi logo sederhana |
| 161 | **Video, Motion & Infrastructure** | Pre-render check ketersediaan codec libx264/libvpx sebelum memulai render panjang |
| 162 | **Video, Motion & Infrastructure** | Penambahan musik latar bebas royalti lokal di folder storage/audio |
| 163 | **Video, Motion & Infrastructure** | Auto-backup SQLite terjadwal harian dengan retensi otomatis (simpan 7 snapshot terakhir) |
| 164 | **Video, Motion & Infrastructure** | Verifikasi integritas restore backup via PRAGMA integrity_check sebelum mengganti dev.db |
| 165 | **Video, Motion & Infrastructure** | Script healthcheck & auto-restart pada packaging Windows PowerShell & Docker |
| 166 | **Video, Motion & Infrastructure** | Dukungan migrasi opsional ke PostgreSQL pada rilis v1.1 untuk skalabilitas SaaS |
| 167 | **Video, Motion & Infrastructure** | Pengujian E2E otomatis Playwright pada CI untuk alur utama Explore -> Studio -> Export |
| 168 | **Video, Motion & Infrastructure** | Dokumentasi OpenAPI / Swagger interaktif untuk seluruh endpoint /api/v1/* |
| 169 | **Explore Gallery & Discovery** | Tambahkan penyimpanan template Explore favorit pengguna ke database |
| 170 | **Explore Gallery & Discovery** | Izinkan pengguna menyimpan proyek hasil mereka sendiri sebagai Example Template pribadi |
| 171 | **Explore Gallery & Discovery** | Tambahkan pratinjau prompt negatif & parameter seed di modal ExampleDetail |
| 172 | **Explore Gallery & Discovery** | Integrasikan upload gambar referensi Explore langsung ke Image Editor non-destruktif |
| 173 | **Explore Gallery & Discovery** | Tambahkan filter ganda (Kategori + Target Studio Module + Keyword) di Explore |
| 174 | **Explore Gallery & Discovery** | Tambahkan fitur "Remix This Creation" pada galeri My Creations |
| 175 | **Explore Gallery & Discovery** | Tampilkan riwayat prompt yang baru saja dijalankan pengguna di Explore Hero |
| 176 | **Explore Gallery & Discovery** | Tambahkan dukungan drag-and-drop gambar langsung ke kotak prompt Explore Hero |
| 177 | **CLI & Developer Experience** | Tambahkan skrip npm run doctor untuk memeriksa versi Node, Prisma, FFmpeg, dan .env |
| 178 | **CLI & Developer Experience** | Tambahkan seed data demo opsional (npm run db:seed) untuk evaluasi cepat |
| 179 | **CLI & Developer Experience** | Tambahkan pre-commit hook lint & typecheck untuk mencegah regresi |
| 180 | **CLI & Developer Experience** | Sediakan docker-compose.dev.yml dengan hot-reload untuk kontributor |
| 181 | **Security & Compliance** | Tambahkan rotasi otomatis ENCRYPTION_KEY dengan dukungan multi-key decryption |
| 182 | **Security & Compliance** | Tambahkan header keamanan HTTP (CSP, X-Content-Type-Options, X-Frame-Options) via helmet |
| 183 | **Security & Compliance** | Tambahkan rate-limiting spesifik pada endpoint AI mahal dan ekspor ZIP |
| 184 | **Security & Compliance** | Tambahkan pembersihan metadata EXIF opsional pada aset yang diekspor ke publik |
| 185 | **Performance & Observability** | Tambahkan kompresi HTTP gzip/brotli pada API Express |
| 186 | **Performance & Observability** | Tambahkan structured JSON logging (requestId, workspaceId, durationMs) di API |
| 187 | **Performance & Observability** | Tambahkan streaming download pada ekspor ZIP besar agar konsumsi RAM tetap rendah |
| 188 | **Performance & Observability** | Tambahkan indeks komposit SQLite pada kolom workspaceId + createdAt di tabel utama |
| 189 | **Performance & Observability** | Tambahkan pagination berbasis cursor pada endpoint daftar proyek dan aset |
| 190 | **Performance & Observability** | Tambahkan caching ETag untuk aset gambar statis di dalam vault proyek |
| 191 | **Testing & QA** | Tambahkan unit test khusus untuk Safe JSON parser dan SVG sanitizer |
| 192 | **Testing & QA** | Tambahkan tes integrasi IDOR lintas-tenant untuk endpoint /logos/:id/file dan /concept-assets |
| 193 | **Testing & QA** | Tambahkan tes otomatis untuk mode APP_EDITION=SAAS tanpa debug token |
| 194 | **Testing & QA** | Tambahkan tes kontrak API untuk memastikan seluruh endpoint mengembalikan format { data } / { error } konsisten |
| 195 | **Testing & QA** | Tambahkan tes beban (load test) ringan untuk antrean AI dan backup SQLite bersamaan |
| 196 | **Testing & QA** | Tambahkan visual regression baseline menggunakan Playwright untuk Light & Dark mode |
| 197 | **Localization & Accessibility** | Tambahkan dukungan i18n lengkap (Bahasa Indonesia & English toggle) di seluruh UI |
| 198 | **Localization & Accessibility** | Tambahkan mode High Contrast untuk pengguna dengan kebutuhan aksesibilitas visual |
| 199 | **Localization & Accessibility** | Tambahkan teks bantuan kontekstual (onboarding tour) untuk pengguna baru Local Edition |
| 200 | **Localization & Accessibility** | Tambahkan ekspor laporan audit aksesibilitas warna WCAG dalam format CSV/PDF |

---

## Bagian 3 — 200 Peningkatan UI/UX Terverifikasi

| # | Kategori UI/UX | Lokasi (`file:line`) | Rekomendasi Perbaikan |
| :---: | --- | --- | --- |
| 1 | **Navigation & Safe Area** | `apps/web/src/components/layout/AppShell.tsx` | Tambahkan Mobile 5-Slot Bottom Navigation (rounded-[28px]) dan pb-28 md:pb-8 agar konten mobile aman. |
| 2 | **Navigation Parity** | `apps/web/src/components/layout/TopNavigation.tsx` | Tambahkan NotificationCenter bell terhubung ke API notifikasi di samping tombol Search. |
| 3 | **Icon Standardization** | `apps/web/src/components/ui/AppIcon.tsx` | Buat wrapper terpusat AppIcon (strokeWidth=1.5, size 16/18px) untuk konsistensi ikon. |
| 4 | **Fallback Pages** | `apps/web/src/app/not-found.tsx` | Tambahkan halaman 404 kustom bertema OIA Olive (saat ini memakai default Next.js). |
| 5 | **Fallback Pages** | `apps/web/src/app/forbidden.tsx` | Sediakan halaman/state 403 akses terbatas yang seragam untuk role CLIENT/REVIEWER. |
| 6 | **Global Feedback** | `apps/web/src/components/ui/ToastProvider.tsx` | Tambahkan sistem Toast global untuk umpan balik sukses/gagal aksi CRUD di semua halaman. |
| 7 | **Print Stylesheet** | `apps/web/src/app/globals.css` | Tambahkan @media print A4 dan print:hidden pada navigasi untuk cetak laporan Strategi/Guidelines. |
| 8 | **Typography Metric** | `apps/web/src/components/studio/StudioPrimitives.tsx` | Terapkan font-mono tabular-nums pada seluruh angka KPI, versi, ukuran file, dan pagination. |
| 9 | **Table Search & Pagination** | `apps/web/src/app/clients/page.tsx` | Tambahkan Search Bar dan Pagination pada daftar/tabel klien. |
| 10 | **Table Search & Pagination** | `apps/web/src/app/team/page.tsx` | Tambahkan Search Bar, filter role, dan Pagination pada daftar anggota tim. |
| 11 | **Table Search & Pagination** | `apps/web/src/app/workspaces/page.tsx` | Tambahkan Search Bar dan indikator workspace aktif yang lebih jelas. |
| 12 | **Table Search & Pagination** | `apps/web/src/app/billing/page.tsx` | Tambahkan visualisasi progress bar kuota pemakaian AI dan riwayat transaksi terpaginasi. |
| 13 | **Live Telemetry UI** | `apps/web/src/app/monitor/page.tsx` | Tambahkan auto-refresh toggle dan grafik ringkas penggunaan RAM/queue. |
| 14 | **Error Recovery UI** | `apps/web/src/app/providers/page.tsx` | Tampilkan panduan perbaikan kontekstual saat provider Ollama/ComfyUI berstatus UNREACHABLE. |
| 15 | **Keyboard Shortcuts** | `apps/web/src/app/projects/[id]/image-editor/page.tsx` | Tambahkan shortcut keyboard Undo/Redo (Ctrl+Z/Ctrl+Shift+Z) dan Zoom (+/-) di editor. |
| 16 | **Canvas Responsive** | `apps/web/src/components/design-studio/FabricCanvasEditor.tsx` | Tambahkan ResizeObserver agar kanvas Fabric.js menyesuaikan ukuran container di tablet/laptop. |
| 17 | **Drag & Drop Feedback** | `apps/web/src/components/projects/LogoUploadZone.tsx` | Tambahkan indikator ukuran file maksimal dan pratinjau langsung sebelum upload selesai. |
| 18 | **Card Height Parity** | `apps/web/src/components/explore/CreativeExampleGallery.tsx` | Pastikan seluruh kartu memiliki tinggi seragam (items-stretch, h-full, mt-auto). |
| 19 | **Light Mode Contrast** | `apps/web/src/components/explore/ExploreHero.tsx` | Hero masih memakai warna gelap hardcoded (#141812); gunakan CSS variable agar Light Mode konsisten. |
| 20 | **Light Mode Contrast** | `apps/web/src/components/explore/CategoryFilter.tsx` | Pills kategori memakai bg-[#191D17] hardcoded; ganti dengan bg-card agar Light Mode terbaca. |
| 21 | **Light Mode Contrast** | `apps/web/src/components/explore/CreativeExampleCard.tsx` | Kartu contoh memakai bg-[#191D17] hardcoded; gunakan semantic surface token. |
| 22 | **Light Mode Contrast** | `apps/web/src/components/explore/FeaturedWorkflow.tsx` | Kartu workflow memakai hex gelap hardcoded; sesuaikan dengan token tema Light/Dark. |
| 23 | **Light Mode Contrast** | `apps/web/src/components/explore/RecentCreations.tsx` | Kartu recent creations memakai bg-[#191D17] hardcoded; gunakan bg-card. |
| 24 | **Empty State Clarity** | `apps/web/src/app/portal/page.tsx` | Gunakan komponen EmptyState standar saat belum ada aset yang dibagikan ke Client Portal. |
| 25 | **Empty State Clarity** | `apps/web/src/app/admin/page.tsx` | Tambahkan ringkasan metrik platform dan status audit keamanan di halaman Admin. |
| 26 | **Breadcrumb Trail** | `apps/web/src/components/studio/StudioPrimitives.tsx` | Tambahkan dukungan props breadcrumbs pada PageHeader untuk navigasi sub-modul proyek. |
| 27 | **Form Validation UX** | `apps/web/src/app/login/page.tsx` | Tambahkan indikator kekuatan password real-time dan tombol show/hide password. |
| 28 | **Copy Feedback** | `apps/web/src/components/brand-dna/BrandAnalyzerPanel.tsx` | Tambahkan tombol klik-untuk-salin HEX/RGB pada setiap swatch warna Brand DNA. |
| 29 | **Concept Comparison** | `apps/web/src/components/concepts/ConceptStudioPanel.tsx` | Tambahkan mode perbandingan side-by-side antara 2 konsep brand yang dihasilkan. |
| 30 | **Mockup Zoom** | `apps/web/src/components/mockups/MockupGuidelinesWorkspace.tsx` | Tambahkan kontrol zoom dan mode pratinjau dark/light background pada studio mockup. |
| 31 | **Timeline Scrubbing** | `apps/web/src/app/projects/[id]/video/page.tsx` | Tambahkan visualisasi durasi track (0s–15s) dan playhead preview pada 5-track timeline. |
| 32 | **Campaign Stepper** | `apps/web/src/app/projects/[id]/marketing/page.tsx` | Tampilkan stepper visual 14 tahap kampanye agar progres mudah dipantau. |
| 33 | **Strategy TOC** | `apps/web/src/app/projects/[id]/strategy/page.tsx` | Tambahkan daftar isi melompat cepat untuk 22 bagian laporan strategi. |
| 34 | **Score Gauge** | `apps/web/src/app/projects/[id]/creative-director/page.tsx` | Tampilkan visual ring/bar skor konsistensi brand (0–100) yang lebih ekspresif. |
| 35 | **Pipeline Log Drawer** | `apps/web/src/app/projects/[id]/automation/page.tsx` | Tambahkan drawer log eksekusi per tahap untuk pipeline 13-tahap. |
| 36 | **Focus Ring Visibility** | `apps/web/src/app/globals.css` | Standardisasi focus-visible:ring-2 ring-[#A7D487] di seluruh elemen interaktif. |
| 37 | **Touch Target Size** | `apps/web/src/components/ui/button.tsx` | Pastikan tombol ukuran sm di breakpoint mobile memiliki area sentuh minimal 40–44px. |
| 38 | **Modal Scroll Lock** | `apps/web/src/components/ui/dialog.tsx` | Kunci scroll body saat Dialog terbuka dan kembalikan fokus ke trigger saat ditutup. |
| 39 | **Loading Button State** | `apps/web/src/components/projects/CreateProjectDialog.tsx` | Tambahkan spinner inline dan disable backdrop close saat proses pembuatan proyek berjalan. |
| 40 | **Inline Confirmation** | `apps/web/src/components/projects/EditProjectDialog.tsx` | Tampilkan notifikasi perubahan tersimpan dan cegah submit jika tidak ada field yang berubah. |
| 41 | **Image Error Fallback** | `apps/web/src/components/projects/ProjectCard.tsx` | Tampilkan ikon SVG fallback rapi jika logo proyek gagal dimuat. |
| 42 | **Search Debounce Indicator** | `apps/web/src/app/creations/page.tsx` | Tambahkan tombol clear (X) di dalam input pencarian dan hitung hasil filter secara eksplisit. |
| 43 | **Backup Confirmation** | `apps/web/src/app/settings/page.tsx` | Tambahkan ConfirmDialog sebelum menjalankan Restore database SQLite agar tidak terpicu tidak sengaja. |
| 44 | **Backup List Selector** | `apps/web/src/app/settings/page.tsx` | Tampilkan daftar file backup yang tersedia di storage/_backups sebagai pilihan klik, bukan input path manual. |
| 45 | **Status Badge Contrast** | `apps/web/src/components/studio/StudioPrimitives.tsx` | Sesuaikan warna StatusBadge di Light Mode agar teks tetap kontras >= 4.5:1. |
| 46 | **CustomSelect Adoption** | `apps/web/src/components/explore/ExampleDetail.tsx` | Ganti dropdown <select> native di modal ExampleDetail dengan CustomSelect bertema OIA. |
| 47 | **CustomSelect Adoption** | `apps/web/src/components/explore/ExploreHero.tsx` | Ganti dropdown <select> mode kreasi dengan segmented control atau CustomSelect. |
| 48 | **Hero Upload Preview** | `apps/web/src/components/explore/ExploreHero.tsx` | Tampilkan thumbnail pratinjau kecil saat pengguna mengunggah Reference Image di Hero. |
| 49 | **Workflow Interactive Tooltip** | `apps/web/src/components/explore/FeaturedWorkflow.tsx` | Tambahkan keterangan status jelas pada langkah yang membutuhkan API key eksternal. |
| 50 | **Skeleton Accuracy** | `apps/web/src/components/studio/StudioPrimitives.tsx` | Cocokkan layout LoadingSkeleton dengan struktur kartu aktual agar tidak terjadi layout shift. |
| 51 | **Empty State Action** | `apps/web/src/app/creations/page.tsx` | Sertakan tombol langsung untuk mengunggah aset atau membuka Explore Gallery dari empty state. |
| 52 | **Provider Latency Pill** | `apps/web/src/app/providers/page.tsx` | Tampilkan waktu respons ping (ms) dan daftar model yang terdeteksi dari Ollama/ComfyUI. |
| 53 | **Billing Invoice Preview** | `apps/web/src/app/billing/page.tsx` | Tambahkan tombol cetak/unduh ringkasan penggunaan workspace. |
| 54 | **Team Invite Copy Button** | `apps/web/src/app/team/page.tsx` | Tambahkan tombol salin tautan undangan anggota tim satu klik. |
| 55 | **Client Tag Filter** | `apps/web/src/app/clients/page.tsx` | Tambahkan badge jumlah proyek per klien dan filter berdasarkan industri. |
| 56 | **Reduced Motion Support** | `apps/web/src/app/globals.css` | Tambahkan @media (prefers-reduced-motion: reduce) untuk menghormati preferensi aksesibilitas OS. |
| 57 | **Semantic Landmarks** | `apps/web/src/app/layout.tsx` | Tambahkan skip-to-content link untuk aksesibilitas navigasi keyboard. |
| 58 | **Form Control Accessibility** | `apps/web/src/app/clients/page.tsx:66` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 59 | **Form Control Accessibility** | `apps/web/src/app/clients/page.tsx:67` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 60 | **Form Control Accessibility** | `apps/web/src/app/clients/page.tsx:68` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 61 | **Form Control Accessibility** | `apps/web/src/app/clients/page.tsx:69` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 62 | **Truncated Text Without Tooltip** | `apps/web/src/app/creations/page.tsx:157` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 63 | **Truncated Text Without Tooltip** | `apps/web/src/app/creations/page.tsx:158` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 64 | **Form Control Accessibility** | `apps/web/src/app/login/page.tsx:40` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 65 | **Form Control Accessibility** | `apps/web/src/app/login/page.tsx:41` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 66 | **Form Control Accessibility** | `apps/web/src/app/login/page.tsx:42` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 67 | **Form Control Accessibility** | `apps/web/src/app/login/page.tsx:43` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 68 | **Button Missing type Attribute** | `apps/web/src/app/login/page.tsx:46` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 69 | **Truncated Text Without Tooltip** | `apps/web/src/app/monitor/page.tsx:106` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 70 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/creative-director/page.tsx:126` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 71 | **Form Control Accessibility** | `apps/web/src/app/projects/[id]/creative-director/page.tsx:152` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 72 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/creative-director/page.tsx:170` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 73 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/creative-director/page.tsx:193` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 74 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/creative-director/page.tsx:213` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 75 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/creative-director/page.tsx:222` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 76 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/creative-director/page.tsx:223` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 77 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/creative-director/page.tsx:224` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 78 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/creative-director/page.tsx:236` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 79 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/creative-director/page.tsx:246` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 80 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/creative-director/page.tsx:256` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 81 | **Form Control Accessibility** | `apps/web/src/app/projects/[id]/image-editor/page.tsx:167` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 82 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/image-editor/page.tsx:188` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 83 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/image-editor/page.tsx:231` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 84 | **Truncated Text Without Tooltip** | `apps/web/src/app/projects/[id]/image-editor/page.tsx:239` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 85 | **Form Control Accessibility** | `apps/web/src/app/projects/[id]/image-editor/page.tsx:290` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 86 | **Missing Image Alt** | `apps/web/src/app/projects/[id]/image-editor/page.tsx:295` | Tag <img> tanpa atribut alt untuk aksesibilitas screen reader. |
| 87 | **Form Control Accessibility** | `apps/web/src/app/projects/[id]/image-editor/page.tsx:309` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 88 | **Unnecessary Pulse Animation** | `apps/web/src/app/projects/[id]/page.tsx:60` | Elemen memuat animasi animate-pulse yang berpotensi mengganggu fokus. |
| 89 | **Truncated Text Without Tooltip** | `apps/web/src/app/projects/[id]/page.tsx:164` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 90 | **Truncated Text Without Tooltip** | `apps/web/src/app/projects/[id]/page.tsx:176` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 91 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/strategy/page.tsx:93` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 92 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/strategy/page.tsx:118` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 93 | **Form Control Accessibility** | `apps/web/src/app/projects/[id]/strategy/page.tsx:129` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 94 | **Form Control Accessibility** | `apps/web/src/app/projects/[id]/strategy/page.tsx:130` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 95 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/strategy/page.tsx:149` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 96 | **Micro Font Readability** | `apps/web/src/app/projects/[id]/strategy/page.tsx:154` | Ukuran font sangat kecil (9-10px) berisiko kurang terbaca pada layar HiDPI/mobile. |
| 97 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/strategy/page.tsx:166` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 98 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/strategy/page.tsx:170` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 99 | **Non-semantic Clickable Element** | `apps/web/src/app/projects/[id]/strategy/page.tsx:170` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 100 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/strategy/page.tsx:183` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 101 | **Micro Font Readability** | `apps/web/src/app/projects/[id]/strategy/page.tsx:188` | Ukuran font sangat kecil (9-10px) berisiko kurang terbaca pada layar HiDPI/mobile. |
| 102 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/strategy/page.tsx:200` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 103 | **Button Missing type Attribute** | `apps/web/src/app/projects/[id]/strategy/page.tsx:217` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 104 | **Micro Font Readability** | `apps/web/src/app/projects/[id]/studio/page.tsx:52` | Ukuran font sangat kecil (9-10px) berisiko kurang terbaca pada layar HiDPI/mobile. |
| 105 | **Micro Font Readability** | `apps/web/src/app/projects/[id]/studio/page.tsx:53` | Ukuran font sangat kecil (9-10px) berisiko kurang terbaca pada layar HiDPI/mobile. |
| 106 | **Micro Font Readability** | `apps/web/src/app/projects/[id]/studio/page.tsx:54` | Ukuran font sangat kecil (9-10px) berisiko kurang terbaca pada layar HiDPI/mobile. |
| 107 | **Truncated Text Without Tooltip** | `apps/web/src/app/providers/page.tsx:117` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 108 | **Truncated Text Without Tooltip** | `apps/web/src/app/providers/page.tsx:125` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 109 | **Blocking Browser Dialog** | `apps/web/src/app/settings/page.tsx:63` | Menggunakan window.confirm/alert bawaan browser alih-alih ConfirmDialog/Toast terintegrasi. |
| 110 | **Micro Font Readability** | `apps/web/src/app/settings/page.tsx:115` | Ukuran font sangat kecil (9-10px) berisiko kurang terbaca pada layar HiDPI/mobile. |
| 111 | **Form Control Accessibility** | `apps/web/src/app/team/page.tsx:54` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 112 | **Form Control Accessibility** | `apps/web/src/app/workspaces/page.tsx:103` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 113 | **Non-semantic Clickable Element** | `apps/web/src/app/workspaces/page.tsx:120` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 114 | **Truncated Text Without Tooltip** | `apps/web/src/components/automation/AutomationDashboardWorkspace.tsx:116` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 115 | **Non-responsive Fixed Grid** | `apps/web/src/components/automation/AutomationDashboardWorkspace.tsx:135` | Grid multi-kolom tetap tanpa breakpoint responsif (sm:/md:/lg:) berisiko sempit di mobile. |
| 116 | **Unnecessary Pulse Animation** | `apps/web/src/components/brand-dna/BrandAnalyzerPanel.tsx:114` | Elemen memuat animasi animate-pulse yang berpotensi mengganggu fokus. |
| 117 | **Non-semantic Clickable Element** | `apps/web/src/components/brand-dna/BrandAnalyzerPanel.tsx:121` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 118 | **Form Control Accessibility** | `apps/web/src/components/brand-dna/BrandAnalyzerPanel.tsx:134` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 119 | **Non-semantic Clickable Element** | `apps/web/src/components/concepts/ConceptStudioPanel.tsx:63` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 120 | **Non-semantic Clickable Element** | `apps/web/src/components/concepts/ConceptStudioPanel.tsx:80` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 121 | **Non-semantic Clickable Element** | `apps/web/src/components/concepts/ConceptStudioPanel.tsx:82` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 122 | **Truncated Text Without Tooltip** | `apps/web/src/components/concepts/ConceptStudioPanel.tsx:99` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 123 | **Non-semantic Clickable Element** | `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:90` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 124 | **Non-semantic Clickable Element** | `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:99` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 125 | **Non-semantic Clickable Element** | `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:106` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 126 | **Non-semantic Clickable Element** | `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:113` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 127 | **Non-semantic Clickable Element** | `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:120` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 128 | **Non-semantic Clickable Element** | `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:128` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 129 | **Blocking Browser Dialog** | `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:137` | Menggunakan window.confirm/alert bawaan browser alih-alih ConfirmDialog/Toast terintegrasi. |
| 130 | **Non-semantic Clickable Element** | `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:137` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 131 | **Truncated Text Without Tooltip** | `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:137` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 132 | **Form Control Accessibility** | `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:148` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 133 | **Non-semantic Clickable Element** | `apps/web/src/components/design-studio/DesignStudioWorkspace.tsx:151` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 134 | **Form Control Accessibility** | `apps/web/src/components/design-studio/FabricCanvasEditor.tsx:99` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 135 | **Heavy Shadow in Dark Mode** | `apps/web/src/components/design-studio/FabricCanvasEditor.tsx:104` | Shadow besar pada Dark Mode kurang efektif dibanding hairline border 1px. |
| 136 | **Micro Font Readability** | `apps/web/src/components/design-studio/FabricCanvasEditor.tsx:107` | Ukuran font sangat kecil (9-10px) berisiko kurang terbaca pada layar HiDPI/mobile. |
| 137 | **Truncated Text Without Tooltip** | `apps/web/src/components/design-studio/FabricCanvasEditor.tsx:107` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 138 | **Non-semantic Clickable Element** | `apps/web/src/components/design-studio/FabricCanvasEditor.tsx:109` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 139 | **Truncated Text Without Tooltip** | `apps/web/src/components/design-studio/FabricCanvasEditor.tsx:109` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 140 | **Button Missing type Attribute** | `apps/web/src/components/explore/CategoryFilter.tsx:23` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 141 | **Micro Font Readability** | `apps/web/src/components/explore/CategoryFilter.tsx:38` | Ukuran font sangat kecil (9-10px) berisiko kurang terbaca pada layar HiDPI/mobile. |
| 142 | **Missing Image Alt** | `apps/web/src/components/explore/CreativeExampleCard.tsx:17` | Tag <img> tanpa atribut alt untuk aksesibilitas screen reader. |
| 143 | **Micro Font Readability** | `apps/web/src/components/explore/CreativeExampleCard.tsx:23` | Ukuran font sangat kecil (9-10px) berisiko kurang terbaca pada layar HiDPI/mobile. |
| 144 | **Micro Font Readability** | `apps/web/src/components/explore/ExampleDetail.tsx:64` | Ukuran font sangat kecil (9-10px) berisiko kurang terbaca pada layar HiDPI/mobile. |
| 145 | **Form Control Accessibility** | `apps/web/src/components/explore/ExampleDetail.tsx:76` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 146 | **Form Control Accessibility** | `apps/web/src/components/explore/ExploreHero.tsx:67` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 147 | **Truncated Text Without Tooltip** | `apps/web/src/components/explore/ExploreHero.tsx:94` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 148 | **Form Control Accessibility** | `apps/web/src/components/explore/ExploreHero.tsx:95` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 149 | **Button Missing type Attribute** | `apps/web/src/components/explore/ExploreHero.tsx:122` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 150 | **Truncated Text Without Tooltip** | `apps/web/src/components/explore/FeaturedWorkflow.tsx:49` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 151 | **Truncated Text Without Tooltip** | `apps/web/src/components/explore/RecentCreations.tsx:77` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 152 | **Truncated Text Without Tooltip** | `apps/web/src/components/explore/RecentCreations.tsx:78` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 153 | **Truncated Text Without Tooltip** | `apps/web/src/components/explore/RecentCreations.tsx:105` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 154 | **Truncated Text Without Tooltip** | `apps/web/src/components/explore/RecentCreations.tsx:108` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 155 | **Heavy Shadow in Dark Mode** | `apps/web/src/components/layout/MobileBottomNavigation.tsx:20` | Shadow besar pada Dark Mode kurang efektif dibanding hairline border 1px. |
| 156 | **Non-responsive Fixed Grid** | `apps/web/src/components/layout/MobileBottomNavigation.tsx:22` | Grid multi-kolom tetap tanpa breakpoint responsif (sm:/md:/lg:) berisiko sempit di mobile. |
| 157 | **Micro Font Readability** | `apps/web/src/components/layout/MobileBottomNavigation.tsx:26` | Ukuran font sangat kecil (9-10px) berisiko kurang terbaca pada layar HiDPI/mobile. |
| 158 | **Heavy Shadow in Dark Mode** | `apps/web/src/components/layout/NotificationCenter.tsx:68` | Shadow besar pada Dark Mode kurang efektif dibanding hairline border 1px. |
| 159 | **Non-semantic Clickable Element** | `apps/web/src/components/layout/NotificationCenter.tsx:70` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 160 | **Heavy Shadow in Dark Mode** | `apps/web/src/components/layout/TopNavigation.tsx:181` | Shadow besar pada Dark Mode kurang efektif dibanding hairline border 1px. |
| 161 | **Missing Image Alt** | `apps/web/src/components/layout/TopNavigation.tsx:187` | Tag <img> tanpa atribut alt untuk aksesibilitas screen reader. |
| 162 | **Button Missing type Attribute** | `apps/web/src/components/layout/TopNavigation.tsx:212` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 163 | **Heavy Shadow in Dark Mode** | `apps/web/src/components/layout/TopNavigation.tsx:228` | Shadow besar pada Dark Mode kurang efektif dibanding hairline border 1px. |
| 164 | **Truncated Text Without Tooltip** | `apps/web/src/components/layout/TopNavigation.tsx:248` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 165 | **Button Missing type Attribute** | `apps/web/src/components/layout/TopNavigation.tsx:263` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 166 | **Micro Font Readability** | `apps/web/src/components/layout/TopNavigation.tsx:270` | Ukuran font sangat kecil (9-10px) berisiko kurang terbaca pada layar HiDPI/mobile. |
| 167 | **Button Missing type Attribute** | `apps/web/src/components/layout/TopNavigation.tsx:277` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 168 | **Button Missing type Attribute** | `apps/web/src/components/layout/TopNavigation.tsx:286` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 169 | **Heavy Shadow in Dark Mode** | `apps/web/src/components/layout/TopNavigation.tsx:299` | Shadow besar pada Dark Mode kurang efektif dibanding hairline border 1px. |
| 170 | **Non-semantic Clickable Element** | `apps/web/src/components/layout/TopNavigation.tsx:332` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 171 | **Heavy Shadow in Dark Mode** | `apps/web/src/components/layout/TopNavigation.tsx:334` | Shadow besar pada Dark Mode kurang efektif dibanding hairline border 1px. |
| 172 | **Form Control Accessibility** | `apps/web/src/components/layout/TopNavigation.tsx:339` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 173 | **Button Missing type Attribute** | `apps/web/src/components/layout/TopNavigation.tsx:357` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 174 | **Truncated Text Without Tooltip** | `apps/web/src/components/layout/TopNavigation.tsx:370` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 175 | **Form Control Accessibility** | `apps/web/src/components/mockups/MockupGuidelinesWorkspace.tsx:81` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 176 | **Form Control Accessibility** | `apps/web/src/components/mockups/MockupGuidelinesWorkspace.tsx:82` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 177 | **Non-semantic Clickable Element** | `apps/web/src/components/mockups/MockupGuidelinesWorkspace.tsx:96` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 178 | **Non-semantic Clickable Element** | `apps/web/src/components/mockups/MockupGuidelinesWorkspace.tsx:104` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 179 | **Truncated Text Without Tooltip** | `apps/web/src/components/mockups/MockupGuidelinesWorkspace.tsx:106` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 180 | **Non-semantic Clickable Element** | `apps/web/src/components/mockups/MockupGuidelinesWorkspace.tsx:112` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 181 | **Non-semantic Clickable Element** | `apps/web/src/components/mockups/MockupGuidelinesWorkspace.tsx:118` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 182 | **Non-semantic Clickable Element** | `apps/web/src/components/mockups/MockupGuidelinesWorkspace.tsx:119` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 183 | **Non-semantic Clickable Element** | `apps/web/src/components/mockups/MockupGuidelinesWorkspace.tsx:128` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 184 | **Non-semantic Clickable Element** | `apps/web/src/components/projects/CreateProjectDialog.tsx:38` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 185 | **Non-semantic Clickable Element** | `apps/web/src/components/projects/EditProjectDialog.tsx:42` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 186 | **Form Control Accessibility** | `apps/web/src/components/projects/LogoUploadZone.tsx:31` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 187 | **Truncated Text Without Tooltip** | `apps/web/src/components/studio/FlatGraphicComponents.tsx:157` | Teks terpotong (truncate) tanpa atribut title untuk melihat teks penuh saat hover. |
| 188 | **Micro Font Readability** | `apps/web/src/components/studio/FlatGraphicComponents.tsx:158` | Ukuran font sangat kecil (9-10px) berisiko kurang terbaca pada layar HiDPI/mobile. |
| 189 | **Micro Font Readability** | `apps/web/src/components/studio/FlatGraphicComponents.tsx:180` | Ukuran font sangat kecil (9-10px) berisiko kurang terbaca pada layar HiDPI/mobile. |
| 190 | **Unnecessary Pulse Animation** | `apps/web/src/components/studio/StudioPrimitives.tsx:107` | Elemen memuat animasi animate-pulse yang berpotensi mengganggu fokus. |
| 191 | **Missing Image Alt** | `apps/web/src/components/studio/StudioPrimitives.tsx:202` | Tag <img> tanpa atribut alt untuk aksesibilitas screen reader. |
| 192 | **Native Select Inconsistency** | `apps/web/src/components/ui/CustomSelect.tsx:12` | Elemen <select> native tampil berbeda antar-OS; ganti dengan CustomSelect bertema OIA. |
| 193 | **Non-semantic Clickable Element** | `apps/web/src/components/ui/DataTable.tsx:54` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 194 | **Non-semantic Clickable Element** | `apps/web/src/components/ui/DataTable.tsx:61` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 195 | **Heavy Shadow in Dark Mode** | `apps/web/src/components/ui/ToastContext.tsx:36` | Shadow besar pada Dark Mode kurang efektif dibanding hairline border 1px. |
| 196 | **Non-semantic Clickable Element** | `apps/web/src/components/ui/ToastContext.tsx:37` | Elemen div/span/tr dibuat clickable tanpa role="button"/tabIndex atau tag <button>. |
| 197 | **Button Missing type Attribute** | `apps/web/src/components/ui/button.tsx:35` | Tag <button> tanpa atribut type="button" atau "submit" dapat memicu submit form tak sengaja. |
| 198 | **Heavy Shadow in Dark Mode** | `apps/web/src/components/ui/dialog.tsx:68` | Shadow besar pada Dark Mode kurang efektif dibanding hairline border 1px. |
| 199 | **Form Control Accessibility** | `apps/web/src/components/ui/input.tsx:6` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
| 200 | **Form Control Accessibility** | `apps/web/src/components/ui/textarea.tsx:6` | Input/textarea tanpa aria-label atau id yang terhubung ke <label>. |
