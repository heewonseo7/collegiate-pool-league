# Handoff

Status of unfinished work. Read before resuming. Rules for updating it are in `AGENTS.md`.

**Last updated:** 2026-12-04

## Active feature

No active feature.

## Completed

- App foundation: Next.js in `src/app/`, pnpm, TypeScript, Tailwind, ESLint, Prettier, Vitest, Playwright, CI.
- Core schema: `admins`, `schools`, `players`, `school_memberships`, RLS, generated types, pgTAP tests, local Supabase CLI. Migrations applied to the linked remote project.

## Remaining

- Supabase clients in the app, Google OAuth, `/admin` authorization, Zod env validation.
- Confirm CI on the GitHub remote after push.

## Decisions

- Vitest runs in Node. Add jsdom and React Testing Library with the first component test.
- Model choices live in each developer's tool settings, never in the repository.
- Commits must not include `Co-Authored-By` or other AI attribution trailers.

## Verification

Schema and foundation checks were run while building this. Re-run `pnpm check` / `pnpm build` before the next feature if the tree has drifted.

## Next steps

1. Spec and build the remaining auth/client pieces.
2. Push to GitHub when ready and confirm CI.
