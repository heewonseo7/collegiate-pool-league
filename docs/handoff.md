# Handoff

Status of unfinished work. Read before resuming. Rules for updating it are in `AGENTS.md`.

**Last updated:** 2026-12-04

## Active feature

No active feature.

## Completed

- Features 001–003: schema, Supabase clients, Google sign-in.
- Google provider configured and smoke-tested (OAuth reaches Google and returns to the app).

## Remaining

- `/admin` authorization.
- Confirm CI after push.

## Decisions

- OAuth uses PKCE Server Actions + `/auth/callback`. Publishable key only.
- Any Google user may create an `auth.users` row; admin rights stay in `admins`.

## Verification

Feature 003: `pnpm check`, `pnpm build`, e2e (2 tests) passed. Manual OAuth smoke OK.

## Next steps

1. Spec and build `/admin` authorization.
