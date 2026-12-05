# Roadmap

Status values: **Done**, **In progress**, **Not started**. A phase is Done only when its acceptance criteria are verified. Each phase after 1 gets a spec in `docs/features.md` format before implementation.

| #   | Phase                             | Status      | Depends on |
| --- | --------------------------------- | ----------- | ---------- |
| 1   | Repository foundation             | Done        | none       |
| 2   | Design system                     | In progress | 1          |
| 3   | Database and authentication       | Done        | 1          |
| 4   | University management             | Done        | 2, 3       |
| 5   | Player management                 | Done        | 4          |
| 6   | Competition management            | Not started | 4, 5       |
| 7   | Tournament engine                 | Not started | 1          |
| 8   | Administrative tournament control | Not started | 3, 6, 7    |
| 9   | Public live match center          | Not started | 8          |
| 10  | Tournament presentation mode      | Not started | 9          |
| 11  | Statistics and rankings           | Not started | 6, 8       |
| 12  | Production readiness              | Not started | 1–11       |

Phases 2, 3, and 7 depend only on phase 1, so they can run in parallel.

## 1. Repository foundation

Done. Next.js app with strict TypeScript, pnpm, Tailwind, ESLint, Prettier, Vitest, Playwright smoke test, GitHub Actions CI, and project documentation. No product features. Every check passes locally. The CI workflow runs for the first time when the repository gets a GitHub remote.

## 2. Design system

Visual identity, typography, color tokens, Tailwind theme, and shared UI primitives used by both interfaces.

In progress for **admin only**: shadcn/ui primitives under `src/components/ui/`, theme tokens scoped to the `/admin` layout. On the public side, only brand tokens and the navbar exist (Feature 008); the rest of the public design system is not started.

## 3. Database and authentication

Supabase project setup, local development with the Supabase CLI, first migrations, Google OAuth, role records for admins and moderators, row-level security, server-side authorization for `/admin`, and env validation with Zod.

Done for the current scope. Features 001–004 cover the schema, Supabase clients, Google sign-in, and `/admin` authorization. See [Database](database.md) and [Auth](auth.md). Moderator roles remain deferred.

## 4. University management

Admin create and edit for universities. Public university profiles.

Done for admin scope. Feature 005 shipped plain CRUD and public `/schools/[slug]`. Feature 006 adds shadcn admin UI, search, auto-slugs, and `school-logos` storage. Public logo display remains deferred.

## 5. Player management

Admin create and edit for players linked to universities. Public player profiles.

Done for admin scope. Feature 007: admin player CRUD, search/filter, and atomic membership assign/transfer. Public player profiles remain deferred.

## 6. Competition management

Create and configure competitions, assign participating universities, and manage rosters.

## 7. Tournament engine

Deterministic, framework-independent rules for singles, doubles, wildcard, and roster showdown events, with injected randomness. Exhaustive unit tests.

## 8. Administrative tournament control

Live control panel, randomized event wheel, player selection, scorekeeping, and result correction. Server-validated, concurrency-safe mutations.

## 9. Public live match center

Live scoreboards and match results for spectators through Supabase Realtime.

## 10. Tournament presentation mode

Full-screen display for venues and streams.

## 11. Statistics and rankings

Player, doubles, and university statistics and rankings from recorded results.

## 12. Production readiness

Deployment, monitoring, error tracking, backups, performance and accessibility audits, and security review.
