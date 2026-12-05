# Database

The application database is PostgreSQL in Supabase. The schema lives in `supabase/migrations/`, and the migrations are the source of truth. This page describes what the migrations build, the access rules, and how to change the schema.

## Tables

All four tables are in the `public` schema. Timestamps are `timestamptz` and default to `now()`. Ids are `uuid` and default to `gen_random_uuid()`.

### `admins`

One row per staff member with admin rights. Rows are added by hand, as described in [Provision an admin](#provision-an-admin).

| Column       | Type          | Notes                                                     |
| ------------ | ------------- | --------------------------------------------------------- |
| `user_id`    | `uuid`        | Primary key. References `auth.users`, `on delete cascade` |
| `created_at` | `timestamptz` |                                                           |

### `schools`

| Column        | Type          | Notes                                          |
| ------------- | ------------- | ---------------------------------------------- |
| `id`          | `uuid`        | Primary key                                    |
| `name`        | `text`        | Required, at most 120 characters               |
| `short_name`  | `text`        | Required, at most 30 characters                |
| `slug`        | `text`        | Required, unique, at most 80 characters        |
| `logo_path`   | `text`        | Optional storage path, at most 1024 characters |
| `archived_at` | `timestamptz` | Set when the school is archived                |
| `created_at`  | `timestamptz` |                                                |
| `updated_at`  | `timestamptz` | Set by a trigger on every update               |

### `players`

Players are records, not accounts. They never sign in.

| Column            | Type          | Notes                                          |
| ----------------- | ------------- | ---------------------------------------------- |
| `id`              | `uuid`        | Primary key                                    |
| `first_name`      | `text`        | Required, at most 60 characters                |
| `last_name`       | `text`        | Required, at most 60 characters                |
| `slug`            | `text`        | Required, unique, at most 80 characters        |
| `photo_path`      | `text`        | Optional storage path, at most 1024 characters |
| `graduation_year` | `smallint`    | Optional, 1900 to 2100                         |
| `archived_at`     | `timestamptz` | Set when the player is archived                |
| `created_at`      | `timestamptz` |                                                |
| `updated_at`      | `timestamptz` | Set by a trigger on every update               |

### `school_memberships`

A player's history with schools. One row per stint.

| Column      | Type   | Notes                                                               |
| ----------- | ------ | ------------------------------------------------------------------- |
| `id`        | `uuid` | Primary key                                                         |
| `player_id` | `uuid` | References `players`, `on delete restrict`                          |
| `school_id` | `uuid` | References `schools`, `on delete restrict`. Indexed                 |
| `joined_at` | `date` | Required. First day of the membership                               |
| `left_at`   | `date` | First day the player is no longer a member. Null means still active |

## Constraints and why they exist

- **Required text.** Names must contain at least one non-whitespace character (`~ '\S'`). This rejects values made only of tabs or newlines, which `trim()` misses because it removes only spaces. Optional paths can be null but cannot be blank.
- **Slugs.** A slug is lowercase letters and digits in words joined by single hyphens: `^[a-z0-9]+(-[a-z0-9]+)*$`. Slugs are unique within `schools` and within `players`, because public URLs use them.
- **Membership dates.** A membership covers the half-open range `[joined_at, left_at)`. `left_at` must be strictly later than `joined_at`. Equal dates give an empty range, and an empty range overlaps nothing, so a zero-length row would pass the overlap check while recording nothing.
- **No overlapping memberships.** The `school_memberships_no_overlap` exclusion constraint rejects two rows for the same player whose date ranges overlap. An active membership has no end date, so its range is open and overlaps any later row. That makes a second active membership impossible. A transfer on one day is allowed. The old row's `left_at` equals the new row's `joined_at`, and those ranges touch without overlapping. The constraint needs the `btree_gist` extension, installed in the `extensions` schema, to compare `uuid` values in a GiST index.
- **Deletes.** A school or player that has memberships cannot be deleted (`on delete restrict`). Schools and players are archived with `archived_at` instead, so history stays intact. Deleting a user from `auth.users` removes their `admins` row.
- **Indexes.** `school_memberships_school_id_idx` serves foreign key checks and "players at this school" queries. Lookups by `player_id` use the exclusion constraint's GiST index, which leads with `player_id`. `EXPLAIN` on `where player_id = …` shows a bitmap index scan on `school_memberships_no_overlap`.
- **`updated_at`.** The `set_updated_at` trigger on `schools` and `players` calls `private.set_updated_at()`, which overwrites `updated_at` with `now()` on every update.

## Access control

Row-level security is enabled on all four tables. Supabase's default table grants to `anon` and `authenticated` are revoked, and the migration grants only what each role needs.

| Table                | `anon` | Signed-in user | Admin                          |
| -------------------- | ------ | -------------- | ------------------------------ |
| `schools`            | select | select         | select, insert, update         |
| `players`            | select | select         | select, insert, update         |
| `school_memberships` | select | select         | select, insert, update, delete |
| `admins`             | none   | own row only   | own row only                   |

- Archived schools and players stay readable, so past results keep their names.
- No API role can delete a school or player, or write to `admins`.
- `service_role` keeps Supabase's default full access and bypasses row-level security. Only trusted server code may hold that key.

A rejected write looks different depending on which check stops it. Check the affected row count in application code, because a filtered update or delete does not raise an error.

| Cause                                     | Result                                  |
| ----------------------------------------- | --------------------------------------- |
| The role has no grant                     | Error `42501`, permission denied        |
| An insert fails its policy                | Error `42501`, row-level security error |
| An update or delete matches no policy row | No error, zero rows affected            |

### `private.is_admin()`

Write policies call `(select private.is_admin())`. The function returns true when `public.admins` has a row for `auth.uid()`.

- It is `security definer` with an empty `search_path`, so it reads `admins` as the table owner. The `admins` policy does not call it, so policies never recurse.
- It lives in the `private` schema. The Data API does not expose that schema, and no API role has `usage` on it, so no API role can call the function directly.
- Only `authenticated` has `execute`. Policies bind the function when they are created, so they need `execute` but not schema `usage`.

Moderators are deferred. Feature 001 has admins only.

### `assign_player_school`

`public.assign_player_school(p_player_id uuid, p_school_id uuid, p_on date)` ends any open membership that started before `p_on` (`left_at = p_on`) and inserts a new membership starting on `p_on`, in one transaction. Those ranges touch without overlapping. If the open membership already started on `p_on`, the function updates that row's school instead: `left_at` must be after `joined_at`, so a same-day stint cannot be stored as its own row.

- `security definer` with a locked `search_path`; raises unless `private.is_admin()` is true.
- `EXECUTE` granted to `authenticated` only.

## Storage

### `school-logos`

Public-read bucket for university logos. Paths are stored in `schools.logo_path` as `{school_id}/{uuid}.{ext}`.

| Operation                | Who                                |
| ------------------------ | ---------------------------------- |
| SELECT (download)        | `anon`, `authenticated`            |
| INSERT / UPDATE / DELETE | Admins only (`private.is_admin()`) |

App-side validation: PNG, JPEG, or WebP; at most 2 MiB. No player image bucket.

## Provision an admin

Admins are granted by hand. No application role can insert into `admins`.

1. Make sure the person has an `auth.users` row. Google sign-in creates it once phase 3 adds OAuth. Locally, create a user in Supabase Studio under **Authentication**.
2. Open a SQL session as `postgres`. Locally, use the Studio SQL editor at http://127.0.0.1:55323.
3. Run the insert:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'person@example.edu';
   ```

To remove an admin, run:

```sql
delete from public.admins
where user_id = (select id from auth.users where email = 'person@example.edu');
```

## Change the schema

Docker must be running. The local stack uses ports 55321 (API), 55322 (Postgres), 55323 (Studio), and 55324 (Mailpit). These differ from the CLI defaults, so this stack can run beside another local Supabase project.

1. Start the stack with `pnpm db:start`. The first run downloads the images.
2. Create a migration with `pnpm exec supabase migration new <name>`, then write the SQL in the new file under `supabase/migrations/`.
3. Rebuild the local database from every migration with `pnpm db:reset`.
4. Run the database tests with `pnpm db:test`.
5. Regenerate `src/types/database.ts` with `pnpm db:types`. Commit the regenerated file with the migration. CI fails when the file does not match the migrations.
6. Stop the stack with `pnpm db:stop`.

Never edit a migration that has been applied anywhere. Add a new one. Never change a database by hand.

Applying migrations to the hosted project (`supabase db push --remote`) needs explicit approval from the owner. Local and CI runs never connect to production.

## Tests

`pnpm db:test` runs pgTAP files in `supabase/tests/database/`. Each file runs in a transaction that rolls back.

- `integrity.test.sql` covers slugs, blank and oversized text, graduation years, membership dates, foreign keys, overlapping memberships, `updated_at`, and the `admins` cascade.
- `access.test.sql` covers every role and table in the access matrix, including attempts to self-grant admin.

The tests act as a user with `set local role authenticated` and `set local request.jwt.claims` holding the user's id as `sub`. Test users are inserted into `auth.users` as `postgres` first.

CI runs the `database` job with Postgres only (other services excluded with `-x`), then runs the tests and checks that the generated types match.

## Proposed, not implemented

These tables are ideas for later phases. Nothing below exists in the database. Each needs a spec in `docs/features.md` before it is built.

- **`competitions`.** Name, slug, season, status, and dates. A join table lists the participating schools.
- **`rosters`.** The players a school enters in a competition. A player should need an active membership at that school during the competition.
- **`matches`.** Matches between two schools in a competition: event type (singles, doubles, wildcard, roster showdown), status, and a `version` column for the concurrency checks in `docs/architecture.md`.
- **`games`.** The games within a match, in order, with the winner and score.
- **Tournament state.** An append-only event table per match. Corrections are new events, and each write checks the expected match version.
- **Moderators.** A second staff role with narrower rights than admins.
