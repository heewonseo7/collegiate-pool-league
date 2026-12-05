# Collegiate Pool League

A web platform for collegiate billiards competitions between universities: profiles, live scoreboards, results, statistics, and rankings for spectators, plus tournament administration for staff. The competition format is inspired by the Mosconi Cup.

Phase 1 (repository foundation) is done. Phase 3 (database and authentication) is in progress. See [the roadmap](docs/roadmap.md).

## Technology stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, pnpm, Vitest, Playwright, ESLint, Prettier, GitHub Actions, Supabase PostgreSQL, `@supabase/ssr` clients, Zod env validation, Google staff sign-in, `/admin` with shadcn (universities, players, school logos).

## Local setup

Requirements: Node.js 22.13 or later on the 22 or 24 line (`nvm use` reads `.nvmrc`, which CI also uses) and pnpm 10 (`corepack enable` selects the pinned version). The local database also needs Docker.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open http://localhost:3000.

## Environment variables

| Variable                               | Required | Purpose                           |
| -------------------------------------- | -------- | --------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Yes      | Supabase project URL              |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes      | Supabase publishable (public) key |

Fill `.env.local` from `pnpm exec supabase status -o env` after `pnpm db:start`, or from the hosted project settings. Never commit `.env.local` or real credentials.

## Commands

| Command             | Description                                   |
| ------------------- | --------------------------------------------- |
| `pnpm dev`          | Start the development server                  |
| `pnpm build`        | Production build                              |
| `pnpm start`        | Serve the production build                    |
| `pnpm lint`         | ESLint                                        |
| `pnpm typecheck`    | Generate route types and run `tsc`            |
| `pnpm format`       | Format with Prettier                          |
| `pnpm format:check` | Check formatting                              |
| `pnpm test`         | Unit tests (Vitest)                           |
| `pnpm test:watch`   | Unit tests in watch mode                      |
| `pnpm test:e2e`     | End-to-end tests (Playwright)                 |
| `pnpm check`        | Format check, lint, typecheck, and unit tests |
| `pnpm db:start`     | Start the local Supabase stack in Docker      |
| `pnpm db:stop`      | Stop the local Supabase stack                 |
| `pnpm db:reset`     | Rebuild the local database from migrations    |
| `pnpm db:test`      | Database tests (pgTAP)                        |
| `pnpm db:types`     | Regenerate `src/types/database.ts`            |

The `db:` commands need Docker. `pnpm check` does not. See [the database guide](docs/database.md) for the schema and migration workflow.

## Testing

- Unit tests live next to source files as `src/**/*.test.ts(x)`.
- End-to-end tests live in `tests/e2e/`. Install the browser once with `pnpm exec playwright install chromium`. `pnpm test:e2e` builds the app and serves the production build on `127.0.0.1:3100`, so it never tests a running dev server.
- Database tests live in `supabase/tests/database/`. Run `pnpm db:start` once, then `pnpm db:test`.
- CI runs all three suites on every pull request and push to `main`.

## Documentation

- [Agent and contributor guidelines](AGENTS.md)
- [Architecture](docs/architecture.md)
- [Database](docs/database.md)
- [Authentication](docs/auth.md)
- [Roadmap](docs/roadmap.md)
- [Feature specification template](docs/features.md)
- [Handoff for unfinished work](docs/handoff.md)
