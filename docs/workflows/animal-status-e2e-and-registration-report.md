# Animal Status — E2E Classification and Horse Registration Audit Report

## Scope

Focused audit and resolution of the two remaining issues after the minimum
formulation age implementation:

1. Six E2E cases reported as failures due to `UNREGISTERED_SPECIES` or
   `INSUFFICIENT_INFORMATION`.
2. The potential `sideEffects: false` conflict with the bare Horse registration
   import, including production-bundle verification.

No scientific requirements, status definitions, age classification rules, or
species/status identifiers were changed. The generic resolver was not rewritten.

## Baseline

Before this audit, the full E2E runner generated 1,683 cases and reported:

- 37 / 37 Horse statuses reachable.
- 45 rejected cases.
- 6 cases classified as failures: `case-01671` and `case-01677` through
  `case-01681`.

All six failing cases were produced by `generateInvalidCases()` and had been
treated by the runner as unexpected execution failures.

## Part 1 — Six E2E Cases

### Exact Inputs, Expectations, Actual Results, and Classifications

| Case ID      | Input                                                                                                                  | Actual result                                                                                                                                           | Error code / field                                | Final classification         | Justification                                                                                                 |
| ------------ | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `case-01671` | `{ species: 'cattle', season: 'summer', weightKg: 500, ageInMonths: 6 }`                                               | `success: false` — `No resolver registered for species "cattle".`                                                                                       | `UNREGISTERED_SPECIES`                            | **Rejected**                 | Only horse is a registered species. Cattle must be rejected without a horse fallback.                         |
| `case-01677` | `{ species: 'horse', season: 'summer', weightKg: 500, ageInMonths: 30 }`                                               | `success: false` — `Cannot determine production category from the six input fields. Provide productionCategory explicitly (worker/maintained/breeder).` | `INSUFFICIENT_INFORMATION` / `productionCategory` | **Insufficient information** | Valid adult horse input with no `productionCategory`; the existing rules forbid guessing the pathway.         |
| `case-01678` | `{ species: 'horse', season: 'summer', weightKg: 500, ageInMonths: 30, productionCategory: 'worker' }`                 | `success: false` — `workIntensity is required when productionCategory is 'worker' but cannot be derived from the six input fields.`                     | `INSUFFICIENT_INFORMATION` / `workIntensity`      | **Insufficient information** | Valid worker pathway input missing the required `workIntensity`; no default may be fabricated.                |
| `case-01679` | `{ species: 'horse', season: 'summer', weightKg: 500, ageInMonths: 30, productionCategory: 'maintained' }`             | `success: false` — `maintenanceLevel is required when productionCategory is 'maintained' but cannot be derived from the six input fields.`              | `INSUFFICIENT_INFORMATION` / `maintenanceLevel`   | **Insufficient information** | Valid maintained pathway input missing the required `maintenanceLevel`; no default may be fabricated.         |
| `case-01680` | `{ species: 'horse', season: 'summer', weightKg: 500, ageInMonths: 30, sex: 'male', productionCategory: 'breeder' }`   | `success: false` — `isBreeding is required for male breeding animals but cannot be derived from the six input fields.`                                  | `INSUFFICIENT_INFORMATION` / `isBreeding`         | **Insufficient information** | Valid male breeder pathway input missing `isBreeding`; breeding state cannot be inferred.                     |
| `case-01681` | `{ species: 'horse', season: 'summer', weightKg: 500, ageInMonths: 30, sex: 'female', productionCategory: 'breeder' }` | `success: false` — `pregnantMonth or lactatingMonth is required for female breeding animals but cannot be derived from the six input fields.`           | `INSUFFICIENT_INFORMATION` / `pregnantMonth`      | **Insufficient information** | Valid female breeder pathway input missing a reproductive month; neither pregnancy nor lactation is inferred. |

### Root Cause

No resolver defect was found. The six cases were valid runner expectations that
the runner misclassified:

- The runner counted an error as `rejected` only for a short list of validation
  codes and counted every other error as `failed`.
- Consequently `UNREGISTERED_SPECIES` and `INSUFFICIENT_INFORMATION` were
  reported as execution failures even when they were the correct domain outcome.
- The runner also printed "All expected statuses are reachable" and could report
  run success from coverage alone without proving that expected outcomes matched
  actual results.

### Fix

In `packages/core/scripts/animal-status-e2e-runner.ts`:

- Added an explicit `expected` declaration to every generated case with a target
  status/error code and a justification reason.
- Added outcome classification into `passed`, `rejected`,
  `insufficient_information`, and `unexpected_failure`.
- Added `unexpectedFailures` diagnostics containing case ID, input, expected
  outcome, actual result, and reason.
- Added a run `verdict` of `pass`, `fail`, or `incomplete`; the CLI exits
  non-zero unless the verdict is `pass`.
- Made coverage insufficient for a pass verdict: a run with an unexpected
  failure fails even when all 37 statuses remain reachable.
- Preserved limited inference for legacy manually constructed cases lacking
  `expected`, but deliberately did not infer `UNREGISTERED_SPECIES` as an
  expected rejection. Callers must declare it explicitly.

Updated `packages/core/test/animal-status-e2e-runner.test.ts` to cover the six
former failures, explicit expectations for all generated cases, the
classification boundary for undeclared errors, and the rule that complete
coverage cannot mask an unexpected failure.

### Final E2E Outcome

| Metric                    | Count |
| ------------------------- | ----- |
| Total cases               | 1683  |
| Passed (success expected) | 1632  |
| Rejected (expected)       | 46    |
| Insufficient information  | 5     |
| Unexpected failures       | 0     |
| Unique statuses           | 37    |
| Expected statuses         | 37    |
| Missing statuses          | 0     |
| Verdict                   | pass  |

All 37 Horse status identifiers remain reachable, and all below-4-month
generated cases are rejected with `AGE_BELOW_FORMULATION_MINIMUM` and no status.
Exactly 4 months remains valid.

## Part 2 — Horse Registration and `sideEffects: false`

### Inspection

- `packages/core/package.json` declares `"sideEffects": false` to enable
  tree-shaking by consumers.
- The public Animal Status entry
  (`packages/core/calc/animal-status/index.ts`) previously registered Horse via
  a bare side-effect-only import: `import './horse'`.
- `packages/core/calc/animal-status/horse/index.ts` registered
  `horseResolverConfig` on module load.
- The bare import was required by the old registration mechanism for runtime
  registration, but bundlers may warn or legally drop side-effect-only imports
  when the package declares `sideEffects: false`.

### Fix

- Added an explicit `registerHorseResolver()` helper in
  `packages/core/calc/animal-status/horse/index.ts` that calls
  `speciesResolverRegistry.register(horseResolverConfig)`.
- Updated `packages/core/calc/animal-status/index.ts` to import and call
  `registerHorseResolver()` during public API module initialization.
- Removed the bare `import './horse'` and removed redundant direct Horse module
  imports from the E2E runner and Animal Status tests.
- Kept `"sideEffects": false` unchanged. No global tree-shaking opt-out or broad
  side-effect exception was added.
- The registry behavior is unchanged: duplicate registration still throws, and
  only Horse is registered among built-in species.

### Production-Bundle Verification

A scoped production bundle of `packages/core/calc/animal-status/index.ts` was
built with `tsup` (ESM, declarations enabled) using a temporary scoped
tsconfig. The build succeeded with **no `sideEffects` warning**:

- ESM bundle: `index.js` — 196.69 KB (201,406 bytes)
- Declarations: `index.d.ts` — 9.83 KB (10,063 bytes)
- Generated bundle contains `registerHorseResolver()` and invokes it at module
  initialization.

Direct runtime smoke test against the built bundle confirmed:

- `speciesResolverRegistry.listSpecies()` returns `["horse"]`.
- Horse at 4 months resolves to `growing_4m`.
- Horse at 3.999 months returns `AGE_BELOW_FORMULATION_MINIMUM` with no status.
- Cattle returns `UNREGISTERED_SPECIES`.

A consumer-side production smoke test using `esbuild` with a package manifest
that declares `"sideEffects": false` and minification produced a 99 KB bundle.
Running that bundle returned the same results, confirming that Horse
registration survives consumer tree-shaking.

### Package-Local Build Configuration

`packages/core` includes package-local `tsconfig.json`, `tsconfig.test.json`,
and `tsup.config.ts` extending the root `tsconfig.base.json`. The package
build emits the public entries declared in `package.json` (`dist/main.js`,
`dist/forceDynamicFormulation.js`, `dist/softDynamicFormulation.js`) with
declarations and source maps. Generated `@vetwo/feed-data-*` JSON is inlined by
`tsup` (`noExternal` for `@vetwo/feed-data-*`) so native Node ESM can import the
built package outputs without JSON import-attribute errors.

The scoped Animal Status production bundle is still built separately for
tree-shaking verification; the final bundle was 201,406 bytes (`index.js`) with
a 10,063-byte declaration file, contained `registerHorseResolver()`, and built
with no `sideEffects` warning. Normal package commands now work:
`pnpm --filter @vetwo/feed-core run check-types`, `test:types`, `test`, `build`,
`pack:check`, `pack:check:pnpm`, `validate-exports`, and `format:check` all pass.

## Part 3 — Regression Validation

| Check                                                                                         | Result                                                                                                                                                   |
| --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Complete `@vetwo/feed-core` Vitest suite                                                      | **7 files, 394 tests passed** (`animal-condition` 173, `animal-status` 110, input-contract 54, E2E runner 47, nutrition 7, species data 2, engine 1)     |
| Animal Status E2E runner (`--summary-only --json`)                                            | **VERDICT: PASS** — 1,683 total, 1,632 passed, 46 rejected, 5 insufficient information, 0 unexpected failures, 37/37 statuses reachable                  |
| Package TypeScript checks (`check-types` and `test:types`)                                    | **Clean**                                                                                                                                                |
| Package production build (`pnpm --filter @vetwo/feed-core run build`)                         | **Passed** — 3 ESM entries + declarations + source maps; no `sideEffects` warning                                                                        |
| Built-package runtime smoke test (`dist/main.js`, `dist/force*.js`, `dist/soft*.js`)          | **Passed** — feasible horse input returned `Optimal` with 5 rows                                                                                         |
| Scoped production bundle + declaration generation (`tsup`)                                    | **Clean**, no `sideEffects` warning (196.69 KB JS, 9.83 KB declarations)                                                                                 |
| Built-bundle runtime smoke test                                                               | **Passed** (Horse registered; age 4 valid; age 3.999 rejected; cattle unregistered)                                                                      |
| Consumer tree-shaking smoke test (`esbuild --minify`, `sideEffects: false`)                   | **Passed** (100,485-byte bundle)                                                                                                                         |
| Package formatting check (`pnpm --filter @vetwo/feed-core run format:check`)                  | **Clean**                                                                                                                                                |
| Data validation + data test suite (`pnpm data:validate`, `pnpm data:test`)                    | **Passed** — 7 species validated; 295 tests / 80 suites passed                                                                                           |
| Generated feed-data packages (`beef`, `dairy`, `goat`, `horse`, `poultry`, `rabbit`, `sheep`) | **Passed** — 7 × `check-types`, 7 × `test` (35 tests), 7 × `build`                                                                                       |
| Bazel build + test gates                                                                      | **Passed** — 59 targets built; 10/10 tests including `//packages/core:vitest`, `//packages/core:types_typecheck_test`, `//apps/web:types_typecheck_test` |
| `git diff --check`                                                                            | **Clean**                                                                                                                                                |

Confirmed behavior:

- All 37 Horse statuses remain reachable.
- No status is produced below 4 months; `AGE_BELOW_FORMULATION_MINIMUM` is
  returned before species resolver hooks run.
- Exactly 4 months resolves to `growing_4m`.
- Existing species registration and error classifications are preserved
  (`UNREGISTERED_SPECIES` for unregistered species, explicit
  `INSUFFICIENT_INFORMATION` for incomplete valid inputs).

## Conclusion

Both investigated issues are resolved:

- The six E2E cases are explicitly classified with justified expectations; no
  resolver defect existed, and the runner now distinguishes successful
  resolution, expected rejection, insufficient information, and unexpected
  execution failure.
- Horse registration no longer relies on a bare side-effect-only import and was
  verified to survive production bundling and consumer tree-shaking with
  `sideEffects: false` preserved.
