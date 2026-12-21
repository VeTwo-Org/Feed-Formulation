# Animal Status — Refactoring Report

## Summary

Refactored the Animal Condition & Status module to introduce a unified,
species-agnostic Animal Status resolution engine (`packages/core/calc/animal-status/`),
migrating the horse resolver onto the new architecture and updating the TUI
consumer to the new public API.

## What Changed

### New: Unified Animal Status Engine (`packages/core/calc/animal-status/`)

- **`types.ts`** — Standardized result contract (`AnimalStatusResultSuccess` /
  `AnimalStatusResultError`), error code enum (`AnimalStatusErrorCode`),
  species resolver configuration contract (`SpeciesResolverConfig`),
  shared input validation schema (`SharedInputSchema`), error class
  (`AnimalStatusError`). Species-agnostic: no hard-coded status IDs or
  calculation rules.
- **`engine.ts`** — Resolution pipeline:
  1. Validate generic input (species, season, weightKg)
  2. Look up registered species resolver
  3. Load authoritative status definitions
  4. Validate species-specific parameters against the species schema
  5. Delegate to `resolveStatusId` on the species resolver
  6. Verify calculated status ID exists in authoritative definitions
  7. Return standardized success or error result
- **`registry.ts`** — `SpeciesResolverRegistry`: registration, lookup, built-in
  species management
- **`index.ts`** — Public API exports: `resolveAnimalStatus`,
  `speciesResolverRegistry`, `AnimalStatusErrorCode`, `AnimalStatusError`,
  type exports, horse schema exports, horse definition exports

### Migrated: Horse Species Resolver

- **`horse/schema.ts`** — Horse parameter schema (`HorseParameterSchema`),
  age/work/maintenance/sex/breeding/pregnancy/lactation sub-schemas,
  required/optional parameter constants
- **`horse/resolver.ts`** — Horse `resolveStatusId` implementation covering
  all life stages (growing 0-24m, adult worker/maintained/breeder,
  stallion, pregnant, lactating), sex compatibility validation,
  work intensity validation
- **`horse/definitions.ts`** — Authoritative horse status ID → definition map
  (`HORSE_STATUS_IDS`, `loadHorseStatusDefinitions`)

### Existing: Animal Condition Module (unchanged logic, augmented types)

- **`types.ts`** — Added `breedingStatus`, `pregnancyMonth`, `lactationMonth`
  to `AutomaticConditionInput`
- **`schema.ts`** — Added breeding/pregnancy/lactation Zod schemas; extended
  `AutomaticConditionInputSchema`
- **`resolver.ts`** — Age <= 24 → growing; age 24 → `growing_24m` (boundary
  fixed, no longer an error); adult breeder handles `breedingStatus` with sex
  validation; new error codes; removed `UNRESOLVED_24MONTH_BOUNDARY`
- **`index.ts`** — Exported new schemas

### Migrated: TUI Consumer (`packages/core/scripts/animal-condition-tui.ts`)

- Replaced `resolveAnimalCondition` import with `resolveAnimalStatus` and
  `speciesResolverRegistry`
- Automatic mode: passes species/season/weightKg/ageMonths plus species-specific
  parameters to `resolveAnimalStatus`
- Manual mode: user enters a status ID directly; verified against authoritative
  definitions via `speciesResolverRegistry` + `loadDefinitions`
- `printResult` updated to render `AnimalStatusResult` (success/error)
  standardized contract

### Tests

- **`test/animal-condition.test.ts`** — 173 tests: breedingStatus tests,
  age-24 growing tests, base validation tests — all pass
- **`test/animal-status.test.ts`** — 110 tests: horse resolution across life
  stages, mock species extensibility, error codes, validation failures,
  minimum formulation age, explicit public-API horse registration — all pass
- **`test/animal-status-input-contract.test.ts`** — 54 tests: six-field input
  contract, minimum-age rejection, insufficient-information classifications,
  species isolation, and authoritative definitions — all pass
- **`test/animal-status-e2e-runner.test.ts`** — 47 tests: generator,
  explicit expected-outcome classification, unexpected-failure diagnostics,
  verdict behavior, and full Horse coverage integration — all pass
- Full suite: 7 test files, 394 tests, all passing

### Documentation

- **`docs/workflows/animal-condition-and-status.md`** — Full rewrite covering
  both legacy condition and unified status APIs
- **`docs/workflows/animal-status-architecture.md`** — New architecture doc
  for the unified species-agnostic engine

### Project Tracking

- **`AGENTS.md`** — Added `animal-status/` module entry with pointer to
  architecture doc
- **`ROADMAP.md`** — Added completed animal-status engine section; marked
  TUI migration done; backlog extended with species expansion items

## Key Design Decisions

1. **Species-agnostic engine**: The engine knows nothing about horse-specific
   statuses. All species logic lives in registered resolvers.
2. **Standardized output contract**: Every resolution returns either
   `{ success: true, statusId, statusDefinition, parametersUsed, metadata }`
   or `{ success: false, code, message, ... }` — no more ad-hoc error shapes.
3. **Definitions verification**: Calculated status IDs are checked against
   authoritative definitions before returning, preventing invalid statuses
   from leaking out.
4. **Explicit built-in registration**: `calc/animal-status/index.ts` imports and
   calls `registerHorseResolver()` from the horse module during public API
   initialization, so consumers get working resolution without manual
   registration while `sideEffects: false` remains valid for tree-shaking.

## What Was NOT Changed

- LP engine and nutritional requirement calculations are untouched
- No parallel status model created; the legacy `animal-condition` module
  continues to exist alongside the new `animal-status` module
- No new species beyond horse were registered (cattle, sheep, poultry remain
  in the backlog)

## Phase: Shared Minimum Formulation Age Validation (< 4 months)

### Change

- Added the shared `MINIMUM_FORMULATION_AGE_MONTHS = 4` constant and the
  `AGE_BELOW_FORMULATION_MINIMUM` error code to
  `packages/core/calc/animal-status/types.ts` (re-exported from the package
  index).
- Enforced the strict minimum age in the shared generic engine
  (`packages/core/calc/animal-status/engine.ts`) after input normalization and
  species lookup but **before** `loadDefinitions()` or `resolveStatusId()` is
  called. Any registered species receiving `0 <= ageInMonths < 4` is rejected
  with:
  - code `AGE_BELOW_FORMULATION_MINIMUM`
  - `field: 'ageInMonths'`
  - `parameterDetails.receivedAgeInMonths` (exact supplied value, never rounded)
  - `parameterDetails.minimumAgeInMonths: 4`
  - `parameterDetails.reason` explaining that animals younger than 4 months are
    not eligible for feed formulation
- Rejected results contain no `statusId` or `statusDefinition`, and
  species-specific resolver hooks are never invoked. Ages exactly 4 months and
  above continue through the existing resolution pipeline unchanged.
- Updated the E2E runner so `AGE_BELOW_FORMULATION_MINIMUM` is counted under
  `rejected` rather than `failed`; generated inputs below 4 months now report
  correctly as rejected without a status.
- Updated Animal Status tests and documentation for the new rule.

### Validation

- Animal Status suite: `animal-status.test.ts` (110 tests),
  `animal-status-input-contract.test.ts` (54 tests),
  `animal-status-e2e-runner.test.ts` (47 tests) — all passing
- Complete `@vetwo/feed-core` test suite — 7 test files, 394 tests passing
- E2E runner — all 37 horse statuses reachable, 0 unreachable; below-4-month
  cases reported as rejected; explicit expected outcomes report verdict PASS
  with 0 unexpected failures
- Scoped TypeScript check, production bundle/declaration generation, Prettier
  formatting, and `git diff --check` — clean

## Follow-up: E2E Outcome Classification and Explicit Horse Registration

See `docs/workflows/animal-status-e2e-and-registration-report.md` for the
follow-up audit that:

- Explicitly classified all 1,683 E2E cases (`success`, `rejected`,
  `insufficient_information`) and fixed the six former runner misclassifications
  (`case-01671` and `case-01677`–`case-01681`).
- Added unexpected-failure diagnostics and a `pass|fail|incomplete` verdict so
  coverage alone cannot report success.
- Replaced the bare Horse registration side-effect import with explicit
  `registerHorseResolver()` invocation from the public Animal Status API,
  preserving `sideEffects: false` and verifying registration in a production
  bundle and a minified consumer bundle.

## Earlier Validation

- `npx tsc --noEmit` — clean for animal-status and TUI files
- No regressions in existing animal-condition tests
