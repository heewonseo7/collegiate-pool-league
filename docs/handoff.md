# Handoff

Status of unfinished work. Read before resuming. Rules for updating it are in `AGENTS.md`.

**Last updated:** 2026-12-04

## Active feature

No active feature.

## Completed

- Features 001–005: schema, clients, Google staff sign-in, `/admin` gate, university admin CRUD + public profiles.

## Remaining

- Commit Feature 005 when ready.
- Confirm CI after push.
- Next: design system or player management (roadmap).

## Decisions

- Universities use the `schools` table; UI says “universities.”
- No logo upload in this slice. Plain markup (design system deferred).

## Verification

Feature 005 on 2026-12-04: `pnpm check` (21 unit tests), `pnpm build`, `CI=1 pnpm test:e2e` (5 tests) passed.

## Next steps

1. Commit Feature 005 when approved.
2. Smoke-test create/edit/archive as admin at `/admin/universities`.
