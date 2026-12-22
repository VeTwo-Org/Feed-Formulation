# Repository Validation Blockers — Resolution Report

Date: 2026-12-19

This report covers the two remaining repository-level validation blockers:
Website ESLint failures and the data generator / `data:check` structural
mismatch. It also records the full regression verification results and the
remaining unrelated website build blocker.

## Blocker 1 — Website ESLint

### Baseline

Running the canonical website lint command from `apps/web`:

```bash
pnpm --filter nutrition-web run lint
```

reported 157 errors and 3768 warnings. The errors came from `apps/web/.next/**`
build output (`@typescript-eslint/no-require-imports`, `ban-ts-comment`, type
declaration warnings, etc.). All source files were clean under the current
tree.

### Root cause

`apps/web` has no local ESLint config; ESLint resolves the root flat config
`eslint.config.mjs`. Its `globalIgnores` entries were:

```js
('.next/**', 'out/**', 'build/**', 'next-env.d.ts');
```

Flat-config ignore patterns are resolved relative to the config file location
(the repository root), so `.next/**` matched only `<repo>/.next/**`, not
`<repo>/apps/web/.next/**`. The nested Next.js build output was therefore
linted.

### Fix

Updated `eslint.config.mjs` global ignores to `**/.next/**`, `**/out/**`,
`**/build/**`, and `**/next-env.d.ts`. No rules were disabled or suppressed.
The source files that previously had `react-hooks/purity` and `react-hooks/refs`
errors (including `SmoothScrolling.tsx`, `Waves.tsx`, `Loading.tsx`,
`BorderGlow.tsx`, `LogoLoop.tsx`, `DarkTheme.tsx`) already contain the
corrected hook-lifecycle implementations in the working tree.

### Result

`pnpm --filter nutrition-web run lint` passes with **0 errors, 6 warnings**
(`react-hooks/exhaustive-deps` and `@next/next/no-img-element` warnings remain
in `LogoLoop.tsx`, unchanged).

## Blocker 2 — Data generator / `data:check` mismatch

### Baseline

`scripts/data/check.ts` rebuilt the legacy first-generation generator output
(`generated/<species>/` with `index.js`, `index.d.ts`, `manifest.json`,
`package.json`, raw dataset files) and compared it against `generated/`.
The production generator (`scripts/data/generator/generate.ts`) writes
`packages/feed-data-<species>/` (seven packages, 167 files). Untracked legacy
`generated/<species>/` directories were present and made `data:check` pass
against a stale, retired contract.

### Source-of-truth contract

The production source of truth is `packages/feed-data-*`, produced by
`pnpm data:generate` / `pnpm data:generate:all` from `data/` through the
unified canonical model. Auxiliary targets remain separate:
`generated/csv/`, `generated/sql/`, `generated/sqlite/`, and isolated
`generated/mock/**`. The legacy `generated/<species>/` layout is retired.

### Fix

- `scripts/data/check.ts` now plans all seven species from `data/` with
  `planAllPackages` (production mode) and byte-compares every planned file
  against `packages/feed-data-*`, including the README/LICENSE/config files
  and the shared `packages/core/LICENSE`. It reports `missing`, `changed`,
  and `extra` files, detects extra `feed-data-*` package directories, and
  ignores legitimate build artifacts (`dist/`, `node_modules/`, `coverage/`,
  `temp/`, `BUILD.bazel`, `*.tsbuildinfo`).
- `scripts/data/paths.ts` exports `PACKAGES_DIR`; `scripts/data/cli-check.ts`
  uses it.
- Removed the stale untracked `generated/<species>/` duplicate directories.
- `scripts/data/sync.test.ts` was updated to test the production contract:
  seven species planned, in-sync, changed output, stale after source change,
  missing output/package, extra file/package, and ignored build artifacts.
- Docs updated: `README.md`, `md/generator.md`, `md/legacy-pipeline.md`,
  `md/testing.md`, `AGENTS.md`, `ROADMAP.md`.

### Result

`pnpm data:check` prints
`generated feed-data packages are synchronized with data/` and exits 0.
Fresh plan comparison reports 7 packages / 167 planned files / 0 diffs.

## Files changed

| File                                                          | Change                                                                       |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `eslint.config.mjs`                                           | Use `**/` global ignore prefixes so nested app build output is ignored       |
| `scripts/data/check.ts`                                       | Validate production `packages/feed-data-*` packages against canonical plan   |
| `scripts/data/cli-check.ts`                                   | Use `PACKAGES_DIR`                                                           |
| `scripts/data/paths.ts`                                       | Export `PACKAGES_DIR`                                                        |
| `scripts/data/sync.test.ts`                                   | Tests for production sync check (10 tests)                                   |
| `AGENTS.md`                                                   | Document production package layout, `data:check`, and lint ignore convention |
| `README.md`                                                   | Update data script descriptions                                              |
| `ROADMAP.md`                                                  | Add validation blocker completion entry                                      |
| `md/generator.md`                                             | Document `data:check` production contract                                    |
| `md/legacy-pipeline.md`                                       | Mark `data:check` active against production packages                         |
| `md/testing.md`                                               | Update suite counts and sync coverage                                        |
| `docs/workflows/repository-validation-blockers-resolution.md` | This report                                                                  |

Stale untracked `generated/<species>/` directories were removed. Canonical
generation (`pnpm data:generate:all`, run by `verify:domain`/`ci`) regenerated
the auxiliary `generated/csv`, `generated/sql`, and `generated/sqlite`
outputs deterministically.

## Verification results

### Website

| Check                                   | Result                                        |
| --------------------------------------- | --------------------------------------------- |
| `cd apps/web && pnpm run lint`          | PASS — 0 errors, 6 warnings                   |
| `cd apps/web && pnpm exec tsc --noEmit` | FAIL — pre-existing build blocker (see below) |
| `cd apps/web && pnpm run build`         | FAIL — pre-existing build blocker (see below) |
| Website tests                           | Not configured (no `test` script)             |

### Data

| Check                                                        | Result                                                  |
| ------------------------------------------------------------ | ------------------------------------------------------- |
| `pnpm data:validate`                                         | PASS — 7 species                                        |
| `pnpm data:check`                                            | PASS — production packages synchronized                 |
| `pnpm data:test`                                             | PASS — 81 suites, 300 tests                             |
| `pnpm data:generate:all --validate-only`                     | PASS — 7 species, 23 tables, 1577 rows, nothing written |
| Feed-data package checks (7 packages: `check-types`, `test`) | PASS — typecheck all 7; 5 smoke tests each = 35 tests   |

### Core

| Check                                              | Result                                                                                                                                    |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Core `check-types`                                 | PASS                                                                                                                                      |
| Core `build` (tsup + d.ts)                         | PASS                                                                                                                                      |
| Core Vitest suite                                  | PASS — 7 files, 394 tests                                                                                                                 |
| Animal Status E2E runner (`cli:animal-status-e2e`) | PASS — 1683/1683 cases matched, all 37 Horse statuses reachable                                                                           |
| Minimum formulation age                            | Enforced at exactly 4 months; below-4 inputs rejected with `AGE_BELOW_FORMULATION_MINIMUM` (verified by core suite and E2E runner output) |

### Repository

| Check                            | Result                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile` | PASS                                                                                  |
| `pnpm run lint:domain`           | PASS                                                                                  |
| `pnpm run typecheck:domain`      | PASS                                                                                  |
| `pnpm run test:domain`           | PASS                                                                                  |
| `pnpm run format:check:domain`   | PASS                                                                                  |
| `pnpm run circular:domain`       | PASS — no circular dependencies                                                       |
| `pnpm run verify:domain`         | FAIL — lint/typecheck/test pass; `build:domain` fails at `apps/web` build (see below) |
| `pnpm run ci`                    | FAIL — same `apps/web` build failure during `verify:domain`                           |
| `bazel build //...`              | PASS — 68 targets                                                                     |
| `bazel test //...`               | PASS — 9/9 test targets (cached)                                                      |
| `git diff --check`               | PASS                                                                                  |

## Remaining blocker (unrelated pre-existing website build)

`apps/web` is a partially migrated copy of the legacy root Next.js app. It
fails the canonical build before any task change:

1. `apps/web/app/layout.tsx` imports `@/styles/globals.css`, but
   `apps/web/styles/globals.css` does not exist. The stylesheet exists only at
   the repository root (`styles/globals.css`).
2. `styles/globals.css` imports `tw-animate-css` and `shadcn/tailwind.css`,
   neither of which is declared in `apps/web/package.json` or installed.
3. The copied stylesheet also cannot resolve its PostCSS dependency because the
   untracked `apps/web/node_modules/postcss` directory is stale and lacks
   `source-map-js` (the pnpm workspace store has it; a clean reinstall may fix
   this part).
4. Several route files (`Beef`, `Dairy`, `Sheep`, `Poultry-Broiler`,
   `Poultry-Layer`) are empty (0 bytes), so `next build`/type checking cannot
   treat them as modules.

These are outside the scope of the two requested blockers; no gate was weakened
to hide them. Fixing them requires restoring the website stylesheet and
dependencies (and route modules) as a separate website migration task.

## Status

- Website ESLint blocker: resolved.
- Data generator / `data:check` mismatch: resolved.
- Canonical `verify:domain` / `ci`: blocked only by the unrelated pre-existing
  `apps/web` build issues above.
