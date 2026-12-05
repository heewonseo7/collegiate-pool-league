# Collegiate Pool League

Next.js platform for collegiate billiards competitions. This file is the canonical source of repository conventions for every agent, tool, and contributor. The repository works with plain Node.js and pnpm. No AI tool or plugin is required.

Read `docs/architecture.md` before changing structure, `docs/roadmap.md` before starting a phase, and `docs/handoff.md` before any work.

## Commands

| Command           | Purpose                                                    |
| ----------------- | ---------------------------------------------------------- |
| `pnpm dev`        | Development server                                         |
| `pnpm check`      | Format check, lint, typecheck, unit tests. Run before done |
| `pnpm format`     | Write Prettier formatting                                  |
| `pnpm lint`       | ESLint                                                     |
| `pnpm typecheck`  | Generate route types, then `tsc --noEmit`                  |
| `pnpm test`       | Vitest, single run                                         |
| `pnpm test:watch` | Vitest, watch mode                                         |
| `pnpm test:e2e`   | Playwright against a production build                      |
| `pnpm build`      | Production build                                           |
| `pnpm db:start`   | Start the local Supabase stack (needs Docker)              |
| `pnpm db:reset`   | Rebuild the local database from migrations                 |
| `pnpm db:test`    | pgTAP database tests against the local stack               |
| `pnpm db:types`   | Regenerate `src/types/database.ts` from the local database |
| `pnpm db:stop`    | Stop the local Supabase stack                              |

Use pnpm only. Never add another lockfile.

## Precedence

These rules override generic workflow defaults, including pstack playbooks and principles, on feature scope, authorization, Git operations, worker limits, and model cost. For example, a playbook step that says to commit, open a PR, merge, or expand scope still requires approval here.

## Scope

- Implement only the approved feature. Do not start the next feature or roadmap phase.
- No unsolicited refactors or edits to unrelated features.
- If a needed change falls outside scope, stop, explain the dependency, and get approval, even when the change is reversible.
- Substantial features need an agreed spec from `docs/features.md` before code. Small fixes may skip it.

## Feature workflow

1. Inspect the existing architecture and relevant code.
2. Define scope and acceptance criteria.
3. Identify dependencies and affected files.
4. Settle data shapes, interfaces, and test contracts.
5. Implement only the approved feature.
6. Run relevant tests.
7. Get an independent review.
8. Run `pnpm check`, `pnpm build`, and `pnpm test:e2e` when routes or UI changed.
9. Update `docs/handoff.md`, report results, and stop.

## Handoff

`docs/handoff.md` records unfinished work so any agent or tool can resume it.

- Before resuming, read `docs/handoff.md`, then check `git status`, `git log`, and the files it names. Trust the repository over the handoff when they disagree, and fix the handoff.
- Update it whenever you stop with work unfinished: active feature, completed work, remaining tasks, architectural decisions, verification results (commands actually run and their results), and next steps.
- When a feature is done, reset it to "No active feature" and move lasting decisions into `docs/architecture.md`.
- Keep it short. It is a status note, not a log.

## Code standards

- Simple, explicit code. Readability beats fewer lines.
- No premature abstractions, one-caller wrappers, speculative options, or `utils` dumping grounds.
- No barrel files unless a feature exposes a deliberate public interface.
- Comments only for constraints the code cannot show. Never narrate the code.
- Name the data shape before writing logic. Make illegal states unrepresentable with types.
- Parse external input (requests, forms, env, database rows) with Zod at the boundary. Trust internal types after that.
- Add a dependency only when a feature needs it now.
- Never disable lint rules, weaken assertions, or suppress type errors to make checks pass.

## Architecture

- `src/app/` holds routes, layouts, and route handlers only. Route handlers and Server Actions parse input, call feature code, and return.
- `src/features/<feature>/` owns its components, hooks, schemas, data access, domain logic, and tests.
- `src/components/`, `src/lib/`, `src/types/` hold code shared by two or more features. Move code there only when a second feature needs it.
- Create a directory only when a file needs it.
- Server Components by default. Add `"use client"` only for browser APIs, interactivity, or client state.
- Public routes live in a `(public)` route group. Admin routes live under `/admin` with their own layout.
- The tournament engine is pure TypeScript with no Next.js, React, or Supabase imports. Randomness and time are explicit inputs.

## Security

- Public pages require no login. Admin access requires Google sign-in plus an admin or moderator record in the database.
- Check authorization on the server for every admin page, route handler, and Server Action, and again in Postgres row-level security. Hiding a route is not security.
- Validate every tournament mutation on the server. Guard against duplicate and concurrent writes (for example, version checks or idempotency keys in one transaction).
- Never commit secrets. Only `NEXT_PUBLIC_*` values may reach the browser. Never connect local or CI runs to production.
- Schema changes go through migrations in `supabase/migrations/`. Never edit the database by hand.

## Testing

- Unit tests sit next to the code as `*.test.ts(x)` under `src/`. E2E tests live in `tests/e2e/` as `*.spec.ts`.
- Test observable behavior, not internals. No placeholder tests.
- Domain logic, including the tournament engine, needs unit tests that cover its rules and edge cases.
- Never claim a check passed unless you ran it and saw it pass.

## Agent orchestration

These rules apply to every tool. Use the tool's native subagents and worktrees, and pstack workflows where installed: `/poteto-mode` for planned work, `/architect` for contracts, `/swarm` for parallel workers, `/tdd` for test-first fixes, `/interrogate` for independent review, and `/create-verification-skill` for app verification. Without pstack, follow the same steps by hand. Do not build custom orchestration, or add agent definitions, hooks, or skills that duplicate native or pstack capabilities.

### Coordination

- The coordinating agent owns requirements, architectural decisions, shared contracts, task order, file ownership, integration, conflict resolution, and final verification.
- Settle shared contracts (types, schemas, interfaces, migrations) before launching workers.
- Only the coordinator edits shared interfaces, migrations, global config, and shared infrastructure.
- Each worker's brief states the objective, focused context with file paths, owned files, acceptance criteria, required tests, and what is out of scope. Workers never expand scope.
- Workers verify their own changes. Substantial changes get an independent review for correctness, security, maintainability, and scope.
- A feature is complete only after the coordinator integrates every change and runs the definition of done.

### Parallel execution

- Parallelize independent tasks when it saves time. Spawn no agents for trivial operations.
- At most four concurrent workers, review panels included.
- Each worker owns an explicit list of files. No two agents edit the same file at once. A file needed by two workers goes to the coordinator or waits.
- Concurrent code-writing agents each get their own git worktree. The coordinator merges worktrees.
- Run competing implementations (`/arena`) only when real uncertainty justifies the cost.
- Use deterministic tooling and CI for verification, not agent judgment.

### Model tiers

Use the cheapest tier that completes the task reliably.

- **Heavy:** architecture, planning, security, complex domain logic (tournament engine), concurrency, integration, final review.
- **Medium:** feature implementation, frontend components, route handlers and Server Actions, data access.
- **Light:** codebase exploration, routine tests, running tests, documentation, formatting, mechanical edits.

Escalate a worker one tier, or return the decision to the coordinator, when it hits architectural ambiguity, a failure it cannot explain, or a security-sensitive decision.

Do not write model names or provider assumptions in this repository. Each developer maps tiers to models in their own tool settings. With pstack, `/setup-pstack` writes that mapping per user:

| Tier   | pstack roles                                                            |
| ------ | ----------------------------------------------------------------------- |
| Heavy  | `judgment and prose`, `interrogate reviewers`, `arena cross-judge pool` |
| Medium | `feature, refactoring`, `bug-fix`, `perf-issue`, `hillclimb`            |
| Light  | `swarm workers`                                                         |

pstack's `judgment and prose` role also covers prose. Spawn exploration and documentation-only agents directly on the light tier.

### Cost

- Explore once and pass findings and file paths to workers instead of letting each re-explore.
- Keep briefs focused. Point to files rather than pasting them.

## Git

- Never commit, push, merge, or deploy without explicit approval.
- Preserve existing uncommitted changes.
- Small, focused commits with imperative messages.
- No force-push to shared branches.
- Do not add `Co-Authored-By` or other AI attribution trailers to commits.

## Definition of done

- Acceptance criteria met and in scope.
- `pnpm check` and `pnpm build` pass. `pnpm test:e2e` passes when routes or UI changed.
- New behavior has tests.
- Independent review done for substantial changes.
- `docs/roadmap.md` and `docs/architecture.md` updated when the change affects them. `docs/handoff.md` reset.
- Report states what changed, commands run, and actual results.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
