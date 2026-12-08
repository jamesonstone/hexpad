# Testing Reference

## Purpose

- Record the project's durable commands, suites, environments, automation, and evidence expectations
- Follow `rules/testing-and-environment-validation.md` for the mandatory cross-project testing and production-safety contract
- Keep feature-specific testing details in the current feature's `SPEC.md` VALIDATION and OUTCOME sections; legacy staged flows may still use `PLAN.md` or `TASKS.md`

## Code-Level Validation

| Layer | Command | PR workflow or check | Required | Notes |
| --- | --- | --- | --- | --- |
| Lint | `npm run lint` | CI | yes | ESLint over `src` and `test` |
| Build | `npm run build` | CI | yes | TypeScript compile via `tsc -p ./` |
| Unit tests | `npm test` | CI | yes | Mocha tests in `test/**/*.test.ts` via `ts-node/register` |
| Packaging | `npm run package` | CI | yes | VSCE packages a locally installable extension |

## High-Level Suites

| Suite | Type | Environment | Command | Automation | Evidence |
| --- | --- | --- | --- | --- | --- |
| Extension smoke test | Extension Development Host | VS Code 1.90.2 | `npm run test:integration` | CI | Two-command surface, picker cancellation, draft creation, typing position, and folding for new and saved drafts |

## Environment Preflights

- Use Node.js 22.12 or newer from the repository root. Run `make run` for manual validation in VS Code Insiders.
- CI runs the graphical smoke suite under Xvfb on Linux. Locally, set `VSCODE_EXECUTABLE_PATH` to an absolute VS Code application executable to run the suite against a different installed version.

## Credentials And Test Data

- List credential and secret names without values
- Document synthetic-data naming, rate and cost limits, cleanup, and retention
- Follow `rules/deletion-safety.md` for cleanup: default retained state to recoverable deletion and require exact post-outline manual confirmation before hard delete

## Evidence And Retention

- Keep `tmp/` ignored and record CI artifact locations and retention
- Keep `tests/RUN_STATUS.md` curated at meaningful validation milestones

## Automation And Fallbacks

- Map code-level checks to pull-request jobs and high-level suites to PR or post-deployment jobs when feasible
- Document ordered operator commands when safe automation is unavailable

## CI Performance

- Target PR wall-clock latency: record p50 and p95 targets (for example, p50 < 60s)
- Parallelism and sharding: document independent PR jobs, native parallel flags, and timing-based matrix sharding thresholds
- Caching and snapshots: record checkout depth, dependency/build/lint cache keys, and any DB snapshot strategy
- Runner sizing: record runner class, measured boot latency, and scaling tier
- Scope rules: keep 100% of unit tests running on code changes; list any diff- or path-scoped non-unit checks

## Known Gaps

- Record partial, blocked, skipped, and unavailable validation literally
- For manual Copilot validation, create a draft in a signed-in Insiders development window. Confirm Chat opens beside it, check whether the draft appears in the composer, and type under its first heading to try an inline suggestion.
