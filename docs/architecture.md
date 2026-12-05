# Architecture

Each section is marked **Established** (exists in the repository now) or **Planned** (decided, not yet built).

## Technology stack

| Concern                 | Choice                                                | Status               |
| ----------------------- | ----------------------------------------------------- | -------------------- |
| Framework               | Next.js 16 (App Router, Turbopack)                    | Established          |
| UI runtime              | React 19                                              | Established          |
| Language                | TypeScript 5, `strict` and `noUncheckedIndexedAccess` | Established          |
| Styling                 | Tailwind CSS 4; admin-scoped shadcn/ui                | In progress          |
| Package manager         | pnpm, Node.js 22                                      | Established          |
| Lint and format         | ESLint (`eslint-config-next`), Prettier               | Established          |
| Unit tests              | Vitest                                                | Established          |
| End-to-end tests        | Playwright (Chromium)                                 | Established          |
| CI                      | GitHub Actions                                        | Established          |
| Database                | Supabase PostgreSQL, Supabase CLI for local dev       | Established, phase 3 |
| Auth, realtime, storage | Supabase Auth (Google); school-logos storage          | In progress          |
| Runtime validation      | Zod                                                   | Established, phase 3 |

The Supabase CLI is a dev dependency. `@supabase/supabase-js`, `@supabase/ssr`, and Zod are app dependencies.

## Application structure

One Next.js application in one repository. No separate backend or admin application.

```
src/
  app/          Routes, layouts, route handlers           Established
  features/     Domain features (`auth`, `universities`, `players`)  In progress
  components/   Shared UI (`ui/` shadcn primitives for admin)  In progress
  lib/          Shared infrastructure (env, Supabase clients)  Established
  types/        Generated database types                  Established
supabase/       Migrations, database tests, local config  Established
tests/e2e/      Playwright workflows                      Established
docs/           Project documentation                     Established
```

Directories are created when their first file has a purpose.

### Feature boundaries (Planned)

Each feature directory owns its components, hooks, Zod schemas, data access, domain logic, and tests. Expected features: `universities`, `players`, `competitions`, `rosters`, `tournament` (engine), `live` (spectator views), `stats`, and `auth`.

A feature imports another feature only through that feature's deliberate public module. Code moves to `src/components/`, `src/lib/`, or `src/types/` only when a second feature needs it.

### Request flow (Planned)

`src/app/` stays thin. Pages, route handlers, and Server Actions parse input with Zod, check authorization, call feature code, and render or return the result. Business rules never live in route files or React components.

## Public and administrative interfaces

- **In progress.** Public site in the `(public)` route group with a shared navbar (`src/features/navigation/`). No login. Planned: Covers university and player profiles, competitions, live scoreboards, results, statistics, rankings, and presentation mode.
- **Established.** Admin shell under `/admin` with its own layout. `requireAdmin()` checks Google session claims and the `admins` table. Unauthenticated visitors are sent to `/login`; signed-in non-admins see `/unauthorized`.
- **Established.** Admin UI uses shadcn/ui (theme scoped to `/admin`) for universities and players. Competitions and live control come later.
- **Established.** Public university profiles at `/schools/[slug]` (archived schools stay readable). Public player pages deferred.
- Both share one Supabase project and one deployment.

## Server and client responsibilities

- **Established.** Server Components are the default. Cache Components (`cacheComponents`) and partial prefetching are enabled in `next.config.ts`.
- **Planned.** Client Components only where the browser is required: realtime subscriptions, presentation mode controls, the event wheel animation, and interactive admin forms. Client Components receive data from the server and send mutations back through Server Actions or route handlers. They never write authoritative state directly.

## Supabase integration

[Database](database.md) documents the schema, constraints, access rules, and migration workflow.

- **Established.** PostgreSQL in Supabase is the source of truth for application data. The schema has four tables: `admins`, `schools`, `players`, and `school_memberships`.
- **Established.** The schema lives in SQL migrations in `supabase/migrations/`, applied with the Supabase CLI. Local development runs the stack in Docker with `pnpm db:start`. CI uses placeholder public env values only, never production credentials.
- **Established.** `pnpm db:types` generates `src/types/database.ts` from the local database. CI fails when the committed file does not match the migrations.
- **Established.** Server code uses a request-scoped Supabase client (`@supabase/ssr`) that carries the user's session cookies, so row-level security applies to every query. Browser code uses the same publishable key. There is no service-role client in the app.
- **Established.** `src/proxy.ts` refreshes the auth session on matched requests via `getClaims()`, and sends unauthenticated `/admin` requests to `/login`. Role checks still run in `requireAdmin()`.
- **Established.** Required public environment variables are listed in `.env.example` and validated with Zod in `src/lib/env.ts` before clients are created.
- **Established.** The app reads and writes `schools` and `players` / `school_memberships` through feature data access. Logo files use the `school-logos` storage bucket. Membership changes go through the `assign_player_school` RPC.

## Authentication and authorization

[Auth](auth.md) documents Google provider setup for hosted and local Supabase.

- **Established.** Spectators never sign in. Staff sign in with Google OAuth through Supabase Auth (`/login`, `/auth/callback`, PKCE via `@supabase/ssr`). Signing in alone does not grant admin rights.
- **Established.** Roles are rows in the database, not OAuth claims and not environment lists. The `admins` table holds the admin role. Rows are added by hand as `postgres`, and no application role can write to the table.
- **Established.** Row-level security enforces the role in Postgres. Everyone can read schools, players, and memberships. Only admins can write them, through the `private.is_admin()` check.
- **Established.** Admin UI entry uses `requireAdmin()` (session claims + `admins` row). Later admin Server Actions and route handlers must call the same helper (or equivalent) close to the data they touch. A layout check alone is not enough.
- **Deferred.** The `moderator` role. Feature 001 has admins only.

## Tournament mutations and concurrency (Planned)

- Every authoritative change (scoring, lineups, wheel results, corrections) runs on the server, validated with Zod and the tournament engine.
- Each change runs in one database transaction that checks the expected match version, so duplicate clicks and concurrent operators cannot both apply. Retrying the same action is safe.
- Corrections are recorded as new events, not silent overwrites.

## Realtime synchronization (Planned)

- Spectator views subscribe to Supabase Realtime for committed changes only.
- The database is always authoritative. On reconnect, a client refetches current state instead of replaying missed messages.

## Tournament engine (Planned, phase 7)

- Lives in `src/features/tournament/` as framework-independent TypeScript. No imports from Next.js, React, or Supabase.
- Pure functions over typed state: given the current state and an action, return the next state or a typed rejection.
- Deterministic. Randomness (event wheel, player selection) and time are explicit inputs, such as a seed or a supplied random source, so every outcome can be replayed and tested.
- Rules cover the Mosconi Cup–inspired format with custom singles, doubles, wildcard, and roster showdown events.

## Testing architecture

- **Established.** `pnpm test` runs Vitest in a Node environment over `src/**/*.test.{ts,tsx}`. No unit tests exist yet because no logic exists yet.
- **Established.** `pnpm test:e2e` runs Playwright (Chromium) against a production build started by Playwright's `webServer`. `tests/e2e/smoke.spec.ts` checks that the home page loads.
- **Established.** `pnpm db:test` runs pgTAP tests in `supabase/tests/database/` against the local Supabase database. They cover constraints and row-level security for every role.
- **Established.** CI runs `verify` (format check, lint, typecheck, unit tests, build), `e2e`, and `database` (pgTAP tests and a generated-types check) jobs on pushes to `main` and on pull requests. No job needs secrets.
- **Planned.** Engine rules are unit tested exhaustively. Component tests add `jsdom` and React Testing Library when the first component needs them.
