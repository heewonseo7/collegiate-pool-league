# Feature specifications

Every substantial feature needs an agreed spec before implementation. Copy the template into a new section below (or a new file under `docs/features/` once there are several) and get approval before writing code.

## Template

```markdown
## <Feature name>

**Status:** Draft | Approved | Implemented
**Roadmap phase:** <number>

### Objective

One or two sentences on the problem and who it serves.

### Requirements

- Observable behaviors the feature must provide.

### Scope

- Routes, features, tables, and files this work may touch.

### Out of scope

- Related work explicitly excluded.

### Dependencies

- Phases, features, migrations, or packages that must exist first.

### Acceptance criteria

- [ ] Checkable statements that define done.

### Testing strategy

- Unit: domain rules and schemas to cover.
- Integration: data access or policies to cover.
- End-to-end: user workflows to cover.
```

## Feature 001: Core database schema

**Status:** Implemented
**Roadmap phase:** 3

### Objective

Create the PostgreSQL foundation in Supabase for schools, players, their membership history, and admin records, so later features build on enforced data rules and access control.

### Requirements

- Tables `admins`, `schools`, `players`, and `school_memberships`, with the columns in [Database](database.md).
- Required text is never blank. Slugs are unique and URL-safe. Graduation years stay in a fixed range.
- Membership history is kept. A player never has two overlapping memberships, so never two active ones.
- A school or player with memberships cannot be deleted. Schools and players are archived instead.
- Anyone can read schools, players, and memberships, archived rows included. Only admins can insert or update them. Only admins can delete memberships.
- Admins are provisioned by hand. No application role can grant admin, including an admin.
- TypeScript types are generated from the local database.

### Scope

- `supabase/` (CLI config, one migration, pgTAP tests), `src/types/database.ts`, `package.json` scripts, the CI `database` job, and docs.

### Out of scope

- Supabase client packages, Zod, Google OAuth, admin UI, storage buckets, moderators, and competition or tournament tables.
- Any connection to the hosted Supabase project.

### Dependencies

- Phase 1. Docker for the local stack. The `supabase` CLI as a dev dependency.

### Acceptance criteria

- [x] `pnpm db:reset` applies the migration from scratch, twice in a row.
- [x] `pnpm db:test` passes after each reset.
- [x] `supabase db lint` reports no errors.
- [x] Regenerated types match the committed file.
- [x] `pnpm check` and `pnpm build` pass without Docker.

### Testing strategy

- Unit: none. No application logic changed.
- Integration: pgTAP tests for every constraint and for each role (`anon`, signed-in user, admin) on each table and operation, including self-granting admin.
- End-to-end: none. No routes changed.

## Feature 002: Env validation and Supabase clients

**Status:** Implemented
**Roadmap phase:** 3

### Objective

Make the app able to talk to Supabase safely: required public env vars are validated with Zod, and request-scoped browser/server clients (plus session refresh) are ready for later auth and data features.

### Requirements

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are listed in `.env.example` and parsed with Zod before use.
- A browser client (`@supabase/ssr`) for Client Components, typed with `Database`.
- A server client for Server Components, Server Actions, and route handlers, typed with `Database`, using request cookies so RLS sees the user session.
- A Next.js Proxy refreshes the auth session on matched requests via `getClaims()`.
- No service-role key in the app. Publishable key only.

### Scope

- `src/lib/env.ts`, `src/lib/supabase/{client,server,proxy}.ts`, `src/proxy.ts`
- Dependencies: `zod`, `@supabase/supabase-js`, `@supabase/ssr`
- `.env.example`, CI env for verify/e2e builds, docs (`architecture`, `handoff`, README as needed)

### Out of scope

- Google OAuth UI and callback routes
- `/admin` authorization helpers or pages
- Reading or writing application tables from the app
- Service-role clients

### Dependencies

- Feature 001 (schema and generated types).

### Acceptance criteria

- [x] Missing or invalid env fails with a clear Zod error when clients are created.
- [x] Browser and server factories return typed Supabase clients.
- [x] Proxy refreshes sessions without guarding routes (no login redirects yet).
- [x] `pnpm check` and `pnpm build` pass. `pnpm test:e2e` still passes (smoke).

### Testing strategy

- Unit: Zod env schema accepts valid values and rejects missing/invalid ones.
- Integration: none (no DB reads from the app yet).
- End-to-end: existing home smoke test still passes with CI placeholder env.

## Feature 003: Google sign-in

**Status:** Implemented
**Roadmap phase:** 3

### Objective

Let staff sign in with Google through Supabase Auth (PKCE), so later admin authorization can check a real session against the `admins` table.

### Requirements

- A `/login` page with a "Sign in with Google" control that starts OAuth via a Server Action.
- An `/auth/callback` route exchanges the PKCE code for a session and redirects to a safe relative `next` path.
- Sign-out clears the session via a Server Action.
- Open redirects are rejected (`next` must be a same-origin relative path).
- Setup steps for Google Cloud + Supabase Auth (hosted and local) are documented.

### Scope

- `src/features/auth/`, `src/app/login/`, `src/app/auth/`, home link to login
- `supabase/config.jsonc` redirect URLs and Google provider stub
- Docs: auth setup, architecture/roadmap/handoff updates
- E2E: login page smoke

### Out of scope

- `/admin` role checks and admin UI
- Restricting who may sign in (any Google user can create an `auth.users` row; admin rights stay in `admins`)
- Design-system styling beyond plain markup

### Dependencies

- Feature 002 (env + clients). Manual Google provider credentials in the Supabase project.

### Acceptance criteria

- [x] `/login` shows Sign in with Google and posts to a Server Action that redirects to Google (or `/auth/error` on failure).
- [x] `/auth/callback` exchanges `code` and redirects safely; failures go to `/auth/error`.
- [x] Sign-out clears the session and returns home.
- [x] Unit tests cover safe `next` path rules.
- [x] `pnpm check`, `pnpm build`, and `pnpm test:e2e` pass.

### Testing strategy

- Unit: safe redirect path helper.
- Integration: none (OAuth is external).
- End-to-end: login page loads with the Google button; home smoke still passes.

## Feature 004: Admin authorization

**Status:** Implemented
**Roadmap phase:** 3

### Objective

Gate `/admin` so only signed-in users with an `admins` row can open the admin shell. Layout checks are not enough on their own; the shared `requireAdmin` helper is what pages and later Server Actions call.

### Requirements

- Unauthenticated visits to `/admin` redirect to `/login` with a safe `next` back to the admin path.
- Signed-in users who are not in `admins` see `/unauthorized` (and can sign out).
- `requireAdmin()` verifies `getClaims()` then reads `admins` with the session client (RLS).
- Placeholder `/admin` page with a sign-out control.
- Proxy may redirect unauthenticated `/admin` requests to login; `requireAdmin` remains authoritative for the admin role.

### Scope

- `src/features/auth/require-admin.ts`, login `next` search param, `/admin` layout + page, `/unauthorized`
- `src/lib/supabase/proxy.ts` optimistic login redirect for `/admin`
- Docs and e2e for unauthenticated `/admin` → `/login`

### Out of scope

- University/player admin CRUD UI
- Moderator role
- Design system styling beyond plain markup

### Dependencies

- Features 001–003. At least one `admins` row for a real admin smoke test (manual).

### Acceptance criteria

- [x] Unauthenticated `/admin` ends on `/login`.
- [x] `requireAdmin` redirects non-admins to `/unauthorized`.
- [x] Admin page renders for an admin session (manual or future e2e).
- [x] `pnpm check`, `pnpm build`, and `pnpm test:e2e` pass.

### Testing strategy

- Unit: access decision helper for missing user / non-admin / admin.
- End-to-end: unauthenticated `/admin` redirects to login.

## Feature 005: University management

**Status:** Implemented
**Roadmap phase:** 4

### Objective

Let admins create, edit, and archive universities (`schools`), and let spectators view public university profiles by slug.

### Requirements

- Admin list at `/admin/universities` (active and archived).
- Create and edit forms for name, short name, and slug (Zod-validated to match DB rules).
- Archive and restore (no hard delete). Unique slug conflicts show a clear form error.
- Public profile at `/schools/[slug]` (archived schools remain readable).
- Mutations call `requireAdmin()` then write with the session Supabase client.

### Scope

- `src/features/universities/`, admin university routes, public `/schools/[slug]`, docs/handoff/roadmap updates.

### Out of scope

- Logo upload / storage
- Design system
- Players and memberships

### Dependencies

- Features 001–004. Design system deferred; plain markup.

### Acceptance criteria

- [x] Admins can create, edit, archive, and restore universities.
- [x] Public profile renders for an existing slug; missing slug shows the not-found UI.
- [x] Unauthenticated `/admin/universities` redirects to login.
- [x] Unit tests cover school Zod schemas.
- [x] `pnpm check`, `pnpm build`, and `pnpm test:e2e` pass.

### Testing strategy

- Unit: school field schemas (slug, lengths, blank names).
- End-to-end: unauthenticated admin universities → login; missing public slug shows not-found UI (Cache Components may keep HTTP 200 while streaming).

## Feature 006: Admin UI kit and university upgrade

**Status:** Implemented
**Roadmap phase:** 2 (partial), 4

### Objective

Give `/admin` a conventional shadcn shell and upgrade university management with search, auto-slugs, and logo storage.

### Requirements

- Admin-scoped shadcn/ui (sidebar, dialogs, tables, forms, Sonner). Public design system stays deferred.
- University list with search; create/edit in dialogs (name, short name, logo).
- Auto-generated unique slug on create; slug stable on rename.
- `school-logos` bucket: public read, admin-only writes; PNG/JPEG/WebP ≤ 2 MiB.
- Archive and restore. Public `/schools/[slug]` unchanged (no logo on public page yet).

### Scope

- `src/components/ui/`, admin layout, `src/features/universities/` upgrade, storage migration, docs.

### Out of scope

- Public design system, player photos, public player pages, competitions.

### Dependencies

- Features 001–005.

### Acceptance criteria

- [x] Admin shell navigates to Universities and Players.
- [x] Admins can search, create, edit, archive, restore universities and manage logos.
- [x] Non-admins cannot mutate schools or storage.
- [x] `pnpm check`, `pnpm build`, `pnpm test:e2e`, and `pnpm db:test` pass.

### Testing strategy

- Unit: schemas, slug uniqueness helper, logo MIME/size validation.
- DB: storage policies as feasible; existing school access tests.
- E2E: unauthenticated `/admin/universities` → login.

## Feature 007: Player management

**Status:** Implemented
**Roadmap phase:** 5

### Objective

Let admins create and manage players and their university affiliations with preserved history.

### Requirements

- Admin list with search and university filter; create/edit dialogs (first name, last name, university).
- Auto-generated unique player slug (not shown in UI).
- Assign/transfer via atomic RPC that ends the open membership and opens a new one on the same day.
- Archive and restore. No photos, bio, graduation year, or public player pages.

### Scope

- `src/features/players/`, `/admin/players`, membership RPC migration, docs.

### Out of scope

- Player storage, public profiles, stats, competitions.

### Dependencies

- Features 001–006 (schools list for affiliation).

### Acceptance criteria

- [x] Admins can create, edit, archive, restore players and change university without losing history.
- [x] Unauthenticated `/admin/players` redirects to login.
- [x] `pnpm check`, `pnpm build`, `pnpm test:e2e`, and `pnpm db:test` pass.

### Testing strategy

- Unit: player schemas and slug helper.
- DB: membership transfer atomicity / no-overlap via RPC.
- E2E: unauthenticated `/admin/players` → login.

## Feature 008: Public navbar

**Status:** Implemented
**Roadmap phase:** 2 (partial)

### Objective

Give spectators consistent site navigation on public pages.

### Requirements

- CPL text wordmark (Oxanium Bold), centered Geist navigation, Instagram link.
- Matches, Teams, and About open full-width panels of navy blocks. Rankings is a direct link.
- Panels work with hover, keyboard (including Escape), and touch, and respect reduced motion.
- Mobile uses a menu button with expandable sections.

### Scope

- `src/features/navigation/`, `src/app/(public)/`, brand tokens in `globals.css`, `@tabler/icons-react` (Instagram only; `lucide-react` has no brand icons).

### Out of scope

- Admin UI, homepage sections, destination pages, logos or artwork.

### Dependencies

- Phase 1.

### Acceptance criteria

- [x] Requirements verified at desktop, tablet, and mobile widths.
- [ ] Independent review.

### Testing strategy

- End-to-end: `tests/e2e/navbar.spec.ts`.
