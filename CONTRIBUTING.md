<p align="center"><img src="docs/assets/svg/oia-docs-header.svg" alt="OIA documentation" width="100%"></p>

<p align="center"><strong>🤝 Contributing</strong> — Development workflow &amp; verification checklist</p>

---

# Contributing to OIA – Overthinker Image AI

## Development Setup
1. Ensure Node.js `>= 18.17.0` is installed.
2. Run `npm install` at the repository root.
3. Copy `.env.example` to `apps/api/.env`.
4. Run `npm run db:generate` and `cd apps/api && npx prisma migrate deploy`.
5. Start both API and Web apps with `npm run dev`.

## Verification Before Submitting Changes
- Full Release QA gate (API build, Web Next.js build, and Pilar 2–10 test suites):
  ```bash
  npm run qa:release
  ```
- Backend TypeScript build & full test suite:
  ```bash
  npm run build --workspace=apps/api
  npm run test --workspace=apps/api
  ```
- Frontend TypeScript check:
  ```bash
  npx --workspace=apps/web tsc --noEmit
  ```

## Guidelines
- Never commit `.env` files, `*.db` SQLite databases, `storage/` user assets, or real API keys.
- Preserve existing Phase 1–12 schemas, APIs, and immutable original logo guarantees.
- Keep AI provider integrations modular and never hardcode a single model or fabricate external metrics.

## Branch and review workflow

Create a focused branch from the active development branch, describe user-visible effects and security implications in the pull request, and keep secrets, databases, and generated user assets out of commits. Do not claim checks passed unless their commands completed successfully.

## UI conventions

Use the shared components and olive design tokens documented in [the design system](docs/DESIGN-SYSTEM.md). Keep keyboard access, responsive behavior, and tenant boundaries intact.
