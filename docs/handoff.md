# Handoff

Status of unfinished work. Read before resuming. Rules for updating it are in `AGENTS.md`.

**Last updated:** 2026-12-05

## Active feature

Admin dashboard bug fixes (Features 006-007) and public navbar (Feature 008), committed on branch `admin-and-navbar`, not pushed or deployed.

## Completed

- Features 001-007: schema, clients, Google auth, admin gate, university + player admin (shadcn), logos bucket, membership RPC.
- `school_logos_and_assign_player_school` pushed to the hosted project (2026-12-04).
- Fixed: Players page freeze (unstable filter state), browser env inlining, logo upload size limit, stale dialogs.
- `replace_same_day_membership` pushed to the hosted project (2026-12-05).

## Remaining

- Navbar: independent review; real Instagram URL; destination pages do not exist yet.
- Fix review findings: slug truncation, accented names in slugs, malformed id in logo actions.
- Push branch and deploy when approved.
- Browser retest of university logo upload/removal after the fixes.
- Signed-in admin flows have no committed e2e coverage.
- `pnpm db:start` fails while `supabase/.temp/rest-version` says `v17.1` (no such image); move the file aside to start.

## Decisions

- Admin-only shadcn; public design system deferred.
- Slugs auto-generated on create, stable on rename.
- `school-logos` only; no player image storage.
- Public `/schools/[slug]` unchanged (no logo display yet).
- Membership changes via `assign_player_school` RPC. A membership that already started on the assignment date is updated in place; an older one is closed and a new row is inserted.

## Verification

After the navbar: `pnpm check` passed; `CI=1 pnpm test:e2e` (11, includes build) passed against local Supabase.

Earlier:

2026-12-04: `pnpm check` passed (24 unit tests, 2 lint warnings), `pnpm db:test` (89) passed, `CI=1 pnpm test:e2e` (6) passed against local Supabase. `pnpm build` and a temporary browser script for player create, same-day transfer, archive and restore passed locally.

## Next steps

1. Smoke-test `/admin/players` and `/admin/universities` as admin.
2. Approve branch push.
