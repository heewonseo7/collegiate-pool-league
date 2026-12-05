# Handoff

Status of unfinished work. Read before resuming. Rules for updating it are in `AGENTS.md`.

**Last updated:** 2026-12-04

## Active feature

No active feature.

## Completed

- Features 001–004: schema, clients, Google staff sign-in, `/admin` authorization shell.

## Remaining

- Insert your user into `admins` (SQL) to smoke-test `/admin` as an admin.
- Confirm CI after push.
- Next product work: design system or university management (roadmap).

## Decisions

- Google sign-in is for staff. Admin rights require an `admins` row.
- `requireAdmin()` is the authoritative check; proxy only bounces signed-out `/admin` traffic to login.

## Verification

Feature 004 on 2026-12-04: `pnpm check` (12 unit tests), `pnpm build`, `CI=1 pnpm test:e2e` (3 tests) passed.

## Next steps

1. Provision an admin row and open `/admin` while signed in.
2. Pick the next roadmap slice (design system or university management).
