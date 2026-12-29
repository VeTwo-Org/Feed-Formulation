# 01 Repository Baseline

**Phase:** Legacy Core Migration — Phase 01 (forensic audit, read-only)
**Date:** 2026-12-25
**Branch:** `VeTwo/Feed-Formulation` at `49e1f7d Normalize feed IDs and add catalog display names`

## 1. Scope

This document records the **observed** repository state before any migration work.
Phase 01 is analysis and documentation only: no production source, scientific
data, public API, dependency, lockfile, or generated package was modified.

## 2. Repository & Tooling Baseline

| Item                            | Observed value                                                                                                                                                 |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Workspace manager               | pnpm workspaces (`pnpm-workspace.yaml` packages: `.`, `apps/web`, `packages/*`)                                                                                |
| Monorepo root package           | `vetwo-feed-formulation` (`engines.node >=20`; root `packageManager` field absent)                                                                             |
| Root workspace deps of interest | `@vetwo/feed-core: workspace:*`, `@vetwo/feed-workflow-learning: workspace:*`, `@vetwo/nutrition-units ^1.0.0`                                                 |
| Build                           | `tsup` (ESM bundles + `.d.ts`), `tsc`                                                                                                                          |
| Tests                           | Vitest (core, optimization packages, workflow-learning), `tsx --test` (`data:test`)                                                                            |
| Runtime migration               | Bun-first migration in progress; pnpm remains exclusive installer/lockfile owner                                                                               |
| Bazel                           | Present (`MODULE.bazel`); `//packages/core:vitest` and `//packages/workflow-learning:vitest` targets exist                                                     |
| Git working tree                | 453 `git status --short` entries before Phase 01 documentation; many unrelated staged/unstaged edits (UI, docs, data, AGENTS.md, ROADMAP.md) must be preserved |

## 3. Package Manifests (observed)

| Package                                                           | Name                            | Version | Module | Public exports (summary)                                                                                                       |
| ----------------------------------------------------------------- | ------------------------------- | ------- | ------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `packages/core`                                                   | `@vetwo/feed-core`              | 1.0.0   | ESM    | `.`, `./force`, `./soft`, `./requirements`, `./consumption`, `./workflow`, `./animal-status`, `./validation`, `./package.json` |
| `packages/optimization-core`                                      | `@vetwo/optimization-core`      | 1.0.0   | ESM    | `.`                                                                                                                            |
| `packages/optimization-highs`                                     | `@vetwo/optimization-highs`     | 1.0.0   | ESM    | `.`                                                                                                                            |
| `packages/optimization-glpk`                                      | `@vetwo/optimization-glpk`      | 1.0.0   | ESM    | `.`                                                                                                                            |
| `packages/optimization-bench`                                     | private bench package           | 1.0.0   | —      | — (no main/exports)                                                                                                            |
| `packages/workflow-learning`                                      | `@vetwo/feed-workflow-learning` | 1.0.0   | ESM    | `.`, `./svg`, `./pdf`, `./educational-docs`, `./definitions`, `./validation`, `./trace`, `./publishing`, `./audit`             |
| `packages/feed-data-{horse,dairy,beef,sheep,goat,rabbit,poultry}` | `@vetwo/feed-data-*`            | 1.0.0   | ESM    | `.` + dataset JSON subpaths (species-dependent)                                                                                |

Key dependency observations:

- `@vetwo/feed-core` depends directly on all seven generated feed-data packages,
  `@vetwo/nutrition-units ^1.0.0`, `@vetwo/units ^1.0.0`, `highs ^1.14.2`,
  `exceljs ^4.4.0`, `pdf-lib ^1.17.1`, `@pdf-lib/fontkit ^1.1.1`, `zod` (catalog).
- `@vetwo/optimization-highs` depends on `@vetwo/optimization-core` and
  `highs ^1.16.1`; `@vetwo/optimization-glpk` on `@vetwo/optimization-core` and
  `glpk.js ^5.0.0` (GPL-3.0); `@vetwo/optimization-core` depends only on `zod`.
- `@vetwo/feed-workflow-learning` depends on `@vetwo/feed-core` (one-way),
  `pdf-lib`, `@pdf-lib/fontkit`, `zod`.
- Root `package.json` declares `@vetwo/feed-workflow-learning: workspace:*` and
  `@vetwo/feed-core: workspace:*`.

### Core script surface (relevant)

`build`, `check-types`, `test`, `verify`, `workflow:audit`,
`workflow:audit:update`, `diagrams:generate`, `docs:educational:generate`,
`pdf:generate`, `pdf:generate:all`, `format:check`, `pack:check` and others.

### Workflow-learning script surface (relevant)

`build`, `check-types`, `test`, `lint`, `verify`, `format:check`,
`workflow:audit`, `workflow:audit:update`.

## 4. Baseline Verification Commands (executed during Phase 01)

Read-only checks only. Exit code `0` = pass.

| Command                                                | Exit | Result                                            |
| ------------------------------------------------------ | ---- | ------------------------------------------------- |
| `pnpm --dir packages/core check-types`                 | 0    | Clean                                             |
| `pnpm --dir packages/core test`                        | 0    | 31 test files, 1228/1228 passed                   |
| `pnpm data:validate`                                   | 0    | Canonical datasets valid for all 7 species        |
| `pnpm data:check`                                      | 0    | Generated feed-data packages match canonical data |
| `pnpm --dir packages/core workflow:audit`              | 0    | 3 workflows, 0 ERROR / 0 WARNING / 0 INFO, PASS   |
| `pnpm --dir packages/optimization-core test`           | 0    | 1 test passed                                     |
| `pnpm --dir packages/optimization-highs test`          | 0    | 2 files, 6 tests passed                           |
| `pnpm --dir packages/optimization-glpk test`           | 0    | 2 files, 6 tests passed                           |
| `pnpm --dir packages/optimization-bench test`          | 0    | 1 file, 1 test passed                             |
| `pnpm --dir packages/workflow-learning test`           | 0    | 7 files, 73 tests passed                          |
| `pnpm --dir packages/workflow-learning workflow:audit` | 0    | 3 workflows, 0/0/0, PASS                          |
| `git diff --check`                                     | 0    | No whitespace errors                              |

## 5. Pre-existing Failures & Conditions (out of Phase 01 scope)

Recorded for honesty; **not fixed** by Phase 01.

| Command                                            | Exit                             | Observed failure                                                                                                                                                                                                                                                                                                                                                                                         | Classification                                                                                                                                                |
| -------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm --dir packages/workflow-learning run verify` | 2                                | Fails at `check-types` (`tsc -p tsconfig.test.json --noEmit`): missing declarations for `@vetwo/feed-core/workflow` referenced by `src/publishing/publishing-model.ts`, `src/trace/educational-trace-adapter.ts`, `test/trace-adapter.test.ts`, plus implicit-`any` fallout. Root cause traced to stale/missing `@vetwo/feed-core` `.d.ts` output from the pre-existing core `tsup --dts` failure below. | Pre-existing toolchain/declaration gap; not caused by Phase 01. Blocks full `workflow-learning verify` but not its tests, build, lint, or audit individually. |
| `pnpm exec tsc --noEmit` (repo root)               | 1                                | 142 TypeScript errors, dominated by `components/reui/data-grid/*`, `components/examples/c-data-grid-16.tsx`, `scripts/data/*` (`validate.ts`, tests), etc.                                                                                                                                                                                                                                               | Pre-existing web/data-script typing debt outside legacy core migration.                                                                                       |
| `pnpm --dir packages/core format:check`            | 1                                | 33 pre-existing files flagged by Prettier (calc, docs, scripts, tests; untouched files).                                                                                                                                                                                                                                                                                                                 | Pre-existing formatting debt.                                                                                                                                 |
| Core `tsup --dts` build                            | non-zero (recorded in repo docs) | Sourcemap error at `calc/workflow/validator.ts:59`; reproduces under prior TypeScript and tsup versions.                                                                                                                                                                                                                                                                                                 | Pre-existing build-tool issue; must be resolved before any public package build that needs fresh core declarations.                                           |

Additional documented environmental notes (carried from repo records, not
re-run in Phase 01): Bazel `//...` wildcard builds previously hit a
`node_modules` symlink parse error, while targeted package targets pass.
Bun 1.4.0 is below the repository's declared 1.5.0 minimum.

## 6. Git / Change-Safety Baseline

- No commit, merge, push, reset, or stash performed.
- Existing staged/unstaged changes (452 entries before this doc set) preserved.
- Phase 01 adds only documentation under `docs/legacy-core-migration/` and
  updates `AGENTS.md` / `ROADMAP.md` migration status.
- Future phases must start from the same baseline and must not treat these
  pre-existing failures as newly introduced regressions.

## 7. Baseline Implication for Migration

1. The `/calc` legacy path is **not covered by a single dedicated parity suite**
   yet; core's 1228 tests are broad but Phase 01 found no exhaustive
   legacy-vs-new differential harness. Phase 02 must establish characterization
   baselines before refactoring.
2. `verify` is not currently a reliable repo-wide gate for workflow-learning due
   to declaration drift; migration gates must document per-package checks and
   their known failures rather than assuming green.
3. All scientific data currently validates, and generated packages are in sync —
   migration must keep `pnpm data:validate` and `pnpm data:check` green.
