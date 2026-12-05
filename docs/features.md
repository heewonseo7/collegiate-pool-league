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
