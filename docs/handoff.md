# Handoff

Status of unfinished work. Read before resuming. Rules for updating it are in `AGENTS.md`.

**Last updated:** 2026-12-04

## Active feature

No active feature.

## Completed

- App foundation and core schema (Feature 001), including remote migration apply.
- Feature 002: Zod public env validation, typed browser/server Supabase clients, session-refresh `src/proxy.ts`.

## Remaining

- Google OAuth and `/admin` authorization.
- Commit Feature 002 when ready; confirm CI after push.

## Decisions

- Publishable key only. No service-role client in the app.
- Next.js 16 uses `src/proxy.ts` (not `middleware.ts`) for session refresh.
- CI sets placeholder `NEXT_PUBLIC_SUPABASE_*` values so build and e2e can run without a real project.

## Verification

Feature 002 on 2026-12-04: `pnpm check` passed (4 unit tests), `pnpm build` passed, `CI=1 pnpm test:e2e` passed (1 smoke).

## Next steps

1. Commit Feature 002 when approved.
2. Spec and build Google sign-in.
