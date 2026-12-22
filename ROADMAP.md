# Roadmap — Feed-Formulation

## Completed

### Animal Condition & Status (`@vetwo/feed-core`)

- `packages/core/calc/animal-condition/types.ts` — Discriminated unions for
  input/output, status kinds (growing/working/maintained/stallion/pregnant/
  lactating), `AnimalConditionError`, `AnimalConditionResult`
- `packages/core/calc/animal-condition/schema.ts` — Zod validation schemas
- `packages/core/calc/animal-condition/resolver.ts` — Deterministic resolution
  pipeline with manual and automatic modes. Age <= 24 months → growing
  (age 24 → `growing_24m`). Age > 24 → adult (worker/maintained/breeder).
  Unified `breedingStatus` field supported alongside legacy fields.
- `packages/core/calc/animal-condition/index.ts` — Public API exports
- `packages/core/test/animal-condition.test.ts` — Tests covering age boundaries,
  growing, worker, maintained, breeder, breedingStatus, manual input, output
  contract, conflict policy, and base validation
- `packages/core/vitest.config.ts` — Minimal vitest config
- `docs/workflows/animal-condition-and-status.md` — Workflow documentation

### Animal Status — Unified Species-Agnostic Engine (`@vetwo/feed-core`)

- `packages/core/calc/animal-status/types.ts` — Standardized result contract,
  error codes (`AnimalStatusErrorCode`), species resolver registry contract,
  shared input validation schemas
- `packages/core/calc/animal-status/engine.ts` — Species-agnostic resolution
  pipeline: validate generic input → resolve species → normalize parameters and
  enforce strict minimum formulation age (`ageInMonths < 4` rejected with
  `AGE_BELOW_FORMULATION_MINIMUM`, no status assigned, before any species
  resolver hook) → validate parameters → delegate to species resolver → verify
  status against definitions → return standardized output
- `packages/core/calc/animal-status/types.ts` — Includes shared
  `MINIMUM_FORMULATION_AGE_MONTHS = 4` and `AGE_BELOW_FORMULATION_MINIMUM`
  error code with structured details (received age, minimum age, reason)
- `packages/core/calc/animal-status/registry.ts` — SpeciesResolverRegistry:
  registration, lookup, built-in species management
- `packages/core/calc/animal-status/index.ts` — Public API exports (`resolveAnimalStatus`,
  `speciesResolverRegistry`, `AnimalStatusErrorCode`, `AnimalStatusError`) and
  explicit built-in Horse registration via `registerHorseResolver()`
- `packages/core/calc/animal-status/horse/` — Horse species resolver migration:
  parameter schema, resolver logic, authoritative status definitions, explicit
  registration helper
- `packages/core/test/animal-status.test.ts` — Comprehensive tests: horse
  resolution across all life stages, extensibility with mock species, error
  codes, validation, explicit public-API registration, and minimum-age rejection
  (zero, fractional, exact-4 boundary, above-4, all registered species, and
  proof that species resolver hooks are never invoked for rejected inputs)
- `packages/core/test/animal-status-input-contract.test.ts` — Six-field input
  contract tests: generic validation, successful resolutions (growing 0–12m,
  24m), insufficient information errors, working/maintained isolation,
  breeding compatibility, other species, authoritative definitions
- `docs/workflows/animal-status-architecture.md` — Architecture documentation
- `docs/workflows/animal-status-decision-flow.md` — Complete Mermaid decision
  diagram showing all branches from inputs to resolved status
- `docs/workflows/animal-status-domain-model.md` — Complete domain model:
  input parameters, decision workflow, error model, status inventory
- `docs/workflows/animal-status-input-test-matrix.md` — Input test matrix
  documenting all scenarios, errors, and limitations
- `docs/workflows/animal-status-input-test-report.md` — Input test results
  and coverage summary
- `docs/workflows/animal-status-exhaustive-test-matrix.md` — Exhaustive
  status-by-status coverage matrix for all 37 horse status IDs
- `docs/workflows/animal-status-exhaustive-test-report.md` — Exhaustive
  test results and missing-parameter analysis
- `docs/testing/animal-status-e2e-runner.md` — E2E test runner documentation

### Animal Status — Exhaustive E2E Test Runner

- `packages/core/scripts/animal-status-e2e-runner.ts` — Exhaustive E2E test
  runner with deterministic parameter combination generator, explicit expected
  outcome declarations, outcome classification, unexpected-failure diagnostics,
  `pass|fail|incomplete` verdict, TUI reporting, and JSON export
- `packages/core/test/animal-status-e2e-runner.test.ts` — 47 automated tests
  for the runner: generator determinism, valid/invalid combination generation,
  explicit expected outcomes, classification boundaries, deduplication,
  execution engine, minimum-age rejection reporting, coverage calculation,
  unexpected-failure diagnostics, verdict behavior, full integration
- `packages/core/scripts/animal-status-e2e-runner.ts` — CLI command:
  `pnpm cli:animal-status-e2e`
- `docs/workflows/animal-status-e2e-and-registration-report.md` — Focused audit
  report covering the six former E2E failures, explicit outcome classification,
  explicit Horse registration, and production-bundle/tree-shaking verification
- `docs/workflows/animal-status-decision-flow.md` — Complete Mermaid decision
  diagram showing all branches from six inputs to resolved status
- `docs/workflows/animal-status-input-test-matrix.md` — Input test matrix
  documenting all scenarios, errors, and limitations
- `docs/workflows/animal-status-input-test-report.md` — Input test results
  and coverage summary
- `docs/workflows/animal-status-exhaustive-test-matrix.md` — Exhaustive
  status-by-status coverage matrix for all 37 horse status IDs
- `docs/workflows/animal-status-exhaustive-test-report.md` — Exhaustive
  test results and missing-parameter analysis

### Package Build Configuration (`@vetwo/feed-core`)

- Added package-local `tsconfig.json`, `tsconfig.test.json`, and
  `tsup.config.ts` so `check-types`, `build`, declaration generation, and
  package export validation work through normal package scripts.
- `tsup` inlines generated `@vetwo/feed-data-*` JSON so built ESM outputs import
  cleanly in native Node without JSON import-attribute errors.
- Package `format:check` uses package-local Prettier configuration and ignores
  generated `dist/`, `reports/`, and vendored files.
- Verified normal package scripts, Animal Status E2E runner, built-package
  runtime smoke, consumer tree-shaking with `sideEffects: false`, data
  validation/tests, generated feed-data package checks, and Bazel build/test
  gates.

### Repository Validation Blockers

- Website ESLint: fixed root flat-config global ignores to use `**/` prefixes
  (`**/.next/**`, `**/out/**`, `**/build/**`, `**/next-env.d.ts`) so nested
  `apps/web` build output is not linted. `pnpm --filter nutrition-web run lint`
  passes with 0 errors and 6 warnings; no rules were suppressed.
- Data `data:check`: repointed from the retired `generated/<species>/` layout
  to the production `packages/feed-data-*` contract. It plans all seven species
  from `data/` and byte-verifies generated files, reporting missing, changed,
  and extra output while ignoring legitimate build artifacts. `pnpm data:check`
  passes; `sync.test.ts` covers the production contract (81 suites / 300 tests
  in `pnpm data:test`).
- Details and full verification results:
  `docs/workflows/repository-validation-blockers-resolution.md`.
- Remaining unrelated blocker: `apps/web` build fails because the migrated app
  lacks `styles/globals.css` (and undeclared `tw-animate-css` / `shadcn` CSS
  imports, stale `apps/web/node_modules/postcss`, and empty route modules).
  `verify:domain` / `ci` pass lint, typecheck, tests, and data generation but
  stop at `apps/web` build until that separate website migration is completed.

### Nutrient Requirements — Phase 01: Requirements Data Foundation

- `docs/nutrients/requirements-data-audit.md` — Seven-species data audit
  (horse, dairy, beef, goat, sheep, rabbit, poultry): weight keys, status IDs,
  nutrient keys, unit declarations, JSON/TypeScript differences, missing data,
  scientific ambiguities, weight lookup policy (OWNER_DECISION_REQUIRED).
- `packages/core/calc/requirements/types.ts` — Canonical data contract:
  `RequirementsRecord`, `NutrientValue`, `RawSpeciesRequirements`,
  `SPECIES_IDS`, `recordKey`/`parseRecordKey`.
- `packages/core/calc/requirements/errors.ts` — Structured error taxonomy:
  `UNREGISTERED_SPECIES`, `WEIGHT_NOT_FOUND`, `STATUS_NOT_FOUND`,
  `INVALID_REQUIREMENTS_DATA`, `UNSUPPORTED_DATA_SOURCE`,
  `UNDECLARED_UNIT`, `MISSING_REQUIREMENTS_UNITS`.
- `packages/core/calc/requirements/loader.ts` — JSON and TypeScript loaders
  with species-specific normalizers for all seven species' unique structures.
- `packages/core/calc/requirements/provider.ts` — `RequirementsProvider` class:
  `register`, `listSpecies`, `listWeights`, `listStatuses`,
  `getRequirements`, `listDeclaredNutrients`, validation helpers.
- `packages/core/calc/requirements/index.ts` — Public API exports.
- `packages/core/test/requirements-data.test.ts` — 19 tests (data contract).
- `packages/core/test/requirements-provider.test.ts` — 28 tests (provider API).
- `docs/nutrients/phase-01-requirements-data-foundation.md` — Phase
  documentation: audit results, contract, API, integration, tests, validation,
  owner decisions.
- All 47 requirements tests pass. Core typecheck, build, full test suite
  (441 tests), data validate/test/generate-validate-only, Bazel build/test,
  format check, and `git diff --check` all pass.

### Nutrient Requirements — Phase 02: Nutrient Requirement Resolver

- `packages/core/calc/requirements/resolver.ts` — `nutrientRequirement()`
  function + `inputFromAnimalStatus()` adapter; read-only lookup with no
  calculations or unit conversions
- `packages/core/calc/requirements/types.ts` — Added
  `NutrientRequirementEntry`, `NutrientRequirementResult`,
  `NutrientRequirementOutput`, `RequirementsSource`,
  `NutrientRequirementInput`, `FromAnimalStatusInput`
- `packages/core/calc/requirements/errors.ts` — Added
  `InvalidParametersError`
- `packages/core/calc/requirements/index.ts` — Exported resolver
  types/functions
- `packages/core/test/requirements-resolver.test.ts` — 34 tests covering
  default provider, input validation, lookup, unit preservation, source
  metadata, error integrity, Animal Status integration, determinism
- All 34 resolver tests pass. Full core suite 503 tests (475 + 28 new).

### Nutrient Requirements — Phase 03: Nutrition Units Integration

- `docs/nutrients/phase-03-nutrition-units-integration.md` — Phase
  documentation: output contract, `@vetwo/units` usage,
  `@vetwo/nutrition-units` usage, unit validation, nutritional semantics,
  provenance preservation, test results, decisions, limitations
- `packages/core/calc/requirements/types.ts` — `NutrientRequirementEntry`
  enhanced with `quantity: Quantity` (`@vetwo/units`),
  `identity?: NutrientKey` (`@vetwo/nutrition-units`),
  `context?: string`, `targetUnit?: string`; imports `Quantity` and
  `NutrientKey` types
- `packages/core/calc/requirements/errors.ts` — Added
  `UnsupportedUnitError`, `InvalidQuantityError`,
  `IncompatibleDimensionError`, `InvalidNutritionalBasisError`,
  `MissingRequiredMetadataError`; validation functions
  `assertValidQuantity`, `assertSupportedUnit`,
  `assertValidNutritionalBasis`
- `packages/core/calc/requirements/resolver.ts` — `buildRequirementsMap`
  wraps each nutrient in `Quantity`, validates units via `parseUnit()`,
  matches nutrient keys against `KNOWN_NUTRIENT_KEYS`, resolves
  `targetUnit` from `defaultTargetUnitRegistry`; result building wrapped
  in try/catch for structured error conversion
- `packages/core/calc/requirements/index.ts` — Exported new error classes
  and validation functions
- `packages/core/test/requirements-nutrition-units.test.ts` — 28 tests
  covering unit representation, nutritional semantics, all seven species,
  regression, Quantity operations
- Core typecheck, build, full test suite (503 tests), data
  validate/test/generate-validate-only, format check all pass.

### Nutrient Requirements — Phase 04: End-to-End Integration

- `docs/nutrients/phase-04-end-to-end-integration.md` — Phase
  documentation: workflow architecture, input contract, Animal Status
  stage, Nutrient Requirements stage, output structure, error propagation,
  species-specific behavior, unit/nutritional metadata handling, E2E
  testing strategy, example usage, limitations
- `packages/core/calc/requirements/workflow.ts` — `resolveNutrientRequirements()`
  function: orchestrates Animal Status Resolver → Nutrient Requirement
  Resolver; returns discriminated union with stage information
- `packages/core/calc/requirements/index.ts` — Exported workflow
  types and function
- `packages/core/tsup.config.ts` — Added `calc/requirements/index.ts`
  as build entry point
- `packages/core/package.json` — Added `./requirements` export path
- `packages/core/test/requirements-workflow.test.ts` — 21 E2E tests
  covering horse regression, all seven species, failure scenarios,
  species isolation, determinism, output contract
- `packages/core/scripts/nutrient-requirements-e2e-runner.ts` — Comprehensive
  E2E runner: generates scenarios for all seven species, executes the real
  workflow, classifies against explicit expectations, audits unit/identity
  coverage, and emits a PASS/FAIL verdict + JSON report. Non-horse species use
  per-species mock status resolvers (only Horse ships a built-in resolver).
- `packages/core/test/nutrient-requirements-e2e-runner.test.ts` — 53 tests
  covering the runner (generation, classification, audits, reports, providers)
- `docs/nutrients/nutrient-requirements-e2e-testing.md` — E2E runner
  documentation (architecture, scenario categories, mock resolvers, verdict,
  CLI, report schema, limitations)
- Core typecheck, build, full test suite (577 tests incl. the 53 runner tests),
  data validate/test/generate-validate-only, format check all pass; runner
  CLI exits PASS with zero unexpected failures. Runtime ESM smoke test passes.

### Nutrient Requirements — Phase 05: Final Implementation Report

- `docs/nutrients/phase-05-final-implementation-report.md` — Final
  report: completed tasks, files created/modified, workflow architecture,
  public API, supported species, test coverage, validation results,
  remaining limitations
- `docs/nutrients/nutrient-requirements-e2e-testing.md` — E2E runner
  documentation (see Phase 04)
- Comprehensive E2E runner (`packages/core/scripts/nutrient-requirements-e2e-runner.ts`
  - 53 tests) with PASS/FAIL verdict, coverage audits, and JSON report;
    full core suite 577 tests, all data gates, typecheck, build, and format
    check pass.

### Nutrient Requirements — Phase 06: Bazel and Unit Normalization

**Status: complete.**

- `bazel build //...` succeeds across 75 targets; `bazel test //...` passes all
  9 Bazel test targets (Core typecheck + vitest, and all 7 feed-data vitest targets).
- Supported CP entries normalize to `kg`; Horse DE normalizes from `Mcal/day`
  to `Mcal/kg` using the actual animal weight. Original per-entry source value
  and unit metadata are preserved.
- Phase report: `docs/nutrients/phase-06-bazel-and-unit-normalization.md`.
- New test: `packages/core/test/requirements-cp-de-normalization.test.ts` — 22
  CP/DE normalization tests using real production `@vetwo/feed-data-*` data.
- Documented gaps (not blockers): Sheep `dm_percent: "% Body Weight"` is an
  unsupported `@vetwo/units` unit (blocks full sheep record lookups; CP
  conversion itself is correct); Rabbit DE `Kcal` basis is undocumented and
  Rabbit is weightless (rejected as `UNSUPPORTED_NUTRITIONAL_BASIS`); Beef/Goat
  lack `cp`/`de` keys; Poultry requirements empty.
- Core typecheck/build and all 720 Core tests pass. Data validation,
  production package sync, 300 data tests, validate-only generation, format
  check (modulo pre-existing website-file style issues), and `verify:domain`
  pass when run unrestricted. Canonical scientific data was not modified.

### Horse Consumption Data Provider — Phase 07

**Status: complete.**

- `docs/nutrients/horse-consumption-data-audit.md` — Task 1 audit: canonical
  source (`data/horse/consumption.json`, JSON), source format and ownership,
  complete 37-status Horse list, comparison against the canonical Animal
  Status set (identical: 37/37, no missing/extra/mismatched statuses),
  percentage representation (`1.5 = 1.5%`, evidenced by the legacy DFI
  `range / 100` computation), range validation (all `total` ranges well
  formed, finite, non-negative, ordered), missing/malformed entries (none),
  generation/sync requirements (`pnpm data:generate` / `pnpm data:check`),
  readiness `READY`.
- `docs/nutrients/phase-07-horse-consumption-provider.md` — Task 2 report:
  provider responsibilities, source of truth, lookup contract, range
  semantics, percentage representation, validation behavior, error behavior,
  tests, known limitations, next implementation step.
- `packages/core/calc/consumption/types.ts` — `HorseConsumptionEntry`,
  `HorseConsumptionData`, `TotalConsumptionRange`.
- `packages/core/calc/consumption/errors.ts` — `ConsumptionError`,
  `InvalidConsumptionDataError` (`INVALID_CONSUMPTION_DATA`),
  `UnknownHorseStatusError` (`HORSE_STATUS_NOT_FOUND`),
  `MissingTotalConsumptionError` (`MISSING_TOTAL_CONSUMPTION`),
  `InvalidConsumptionRangeError` (`INVALID_CONSUMPTION_RANGE`),
  `ConsumptionDataLoadError` (`CONSUMPTION_DATA_LOAD_ERROR`).
- `packages/core/calc/consumption/provider.ts` — `HorseConsumptionProvider`
  (`fromCanonical`, `getTotalConsumption`, `listHorseStatuses`,
  `hasHorseStatus`) and `loadCanonicalHorseConsumption()`; consumes
  `@vetwo/feed-data-horse` through its public interface, validates the full
  dataset on load, returns source values unconverted.
- `packages/core/calc/consumption/index.ts` — Public API barrel.
- `packages/core/test/consumption-provider.test.ts` — 31 tests (canonical
  data integration, synthetic validation, loader, error integrity, contract
  typing).
- `packages/core/tsup.config.ts` — Added `calc/consumption/index.ts` build
  entry point.
- `packages/core/package.json` — Added `./consumption` export path.
- Horse only; `total` only for the DFI-facing lookup; no DFI calculation,
  no Consumption Range Resolver, no `dailyFeedIntake()`; canonical scientific
  data unmodified.
- Core typecheck, build, full test suite (647 tests), data validate/test,
  generate-validate-only, format check, Bazel `build //...` (75 targets) and
  `test //...` (9 targets) all pass.

### Horse Consumption Range Resolver & DFI Calculator — Phase 08

**Status: complete.**

- `docs/nutrients/phase-08-horse-consumption-range-and-dfi-calculator.md` —
  Tasks 3 and 4 report: resolver responsibilities, input/output contracts,
  Horse-only scope, total-only behavior, percentage representation, DFI
  formula, weight and range validation, unit representation, error handling,
  test coverage, known limitations, next implementation step.
- `packages/core/calc/consumption/resolver.ts` — `resolveConsumptionRange()`:
  verifies species (Horse only), rejects unsupported species explicitly
  (`UNSUPPORTED_SPECIES`), retrieves `total` range from the Consumption
  Provider, returns `{ lowEnd, highEnd, unit: "%" }` unconverted.
- `packages/core/calc/consumption/calculator.ts` — `calculateDailyFeedIntake()`:
  pure calculation `DFI = (consumption / 100) * weightKg` via `@vetwo/units`
  `%` unit (toBaseFactor 0.01), result `{ lowEnd, highEnd, unit: "kg/day" }`.
- `packages/core/calc/consumption/types.ts` — Added `ConsumptionRangeInput`,
  `ConsumptionRange`, `DailyFeedIntakeInput`, `DailyFeedIntakeCalculation`.
- `packages/core/calc/consumption/errors.ts` — Added
  `UnsupportedConsumptionSpeciesError` (`UNSUPPORTED_SPECIES`),
  `InvalidConsumptionWeightError` (`INVALID_CONSUMPTION_WEIGHT`).
- `packages/core/calc/consumption/index.ts` — Exports resolver and calculator.
- `packages/core/test/consumption-resolver.test.ts` — 9 tests (real Horse data,
  all 37 statuses, total-only, errors).
- `packages/core/test/consumption-calculator.test.ts` — 31 tests (math
  contract incl. 333 kg → 4.995–6.66 kg/day, weight and range validation).
- Horse only; `total` only; no DFI orchestration (`dailyFeedIntake()` is
  reserved for Prompt 3); canonical scientific data unmodified.
- Core typecheck, build, full test suite (720 tests), data validate/test,
  generate-validate-only, Bazel `build //...` (75 targets) and
  `test //...` (9 targets) all pass.

### Horse DFI Public API & End-to-End Integration — Phase 09

**Status: complete.**

- `docs/nutrients/phase-09-horse-dfi-public-api-and-e2e.md` — Tasks 5 and 6
  report: public `dailyFeedIntake()` API, input/output contracts, execution
  flow, export integration, 15 E2E scenarios, mathematical validation, error
  handling, test coverage, known limitations.
- `packages/core/calc/consumption/workflow.ts` — `dailyFeedIntake()` public
  orchestrator: validates species (Horse only), calls
  `resolveConsumptionRange()` then `calculateDailyFeedIntake()`, returns
  `DailyFeedIntakeResult` with species, status, weight, consumption range,
  and DFI range. Does NOT resolve animal status itself.
- `packages/core/calc/consumption/types.ts` — `DailyFeedIntakeInput`,
  `DailyFeedIntakeResult` (added Phase 09; `DailyFeedIntakeCalculation` added
  Phase 08).
- `packages/core/calc/consumption/index.ts` — Exports `dailyFeedIntake`,
  `DailyFeedIntakeInput`, `DailyFeedIntakeResult`.
- `packages/core/test/consumption-dfi.test.ts` — 33 tests (public API, 15 E2E
  scenarios with `resolveAnimalStatus()` → `dailyFeedIntake()`, error
  handling, public export).
- Horse only; `total` only; canonical scientific data unmodified; no other
  species consumption or energy rules.
- Core typecheck, build, full test suite (720 tests), data validate/test,
  generate-validate-only, Bazel `build //...` (75 targets) and
  `test //...` (9 targets) all pass.

### Workflow Documentation (Mandatory — Tasks 1-6)

- `docs/workflows/horse-dfi-workflow.md` — Workflow definition with stable
  identifiers (DFI-01 through DFI-06), mermaid flowchart, step definitions,
  data provenance, units/dimensions/conversions, validation rules and failure
  paths, implemented vs not implemented matrix.
- `docs/diagrams/horse-dfi-workflow.svg` — SVG workflow diagram rendering the
  DFI execution flow: input → species validation → consumption range resolve
  → DFI calculation → result, with error branches and E2E feed from
  `resolveAnimalStatus()`.
- `docs/nutrients/horse-dfi-mathematical-transparency.md` — Mathematical
  transparency: percentage representation contract (`1.5 = 1.5%`), DFI formula
  `DFI = (consumption / 100) × weight` via `@vetwo/units` `%` unit
  (`toBaseFactor 0.01`), variable definitions, formula substitutions for 6
  calculator examples + 14 E2E examples with actual substituted values,
  numerical precision policy, non-mathematical operations table, source of
  every input value.
- `docs/nutrients/horse-dfi-execution-trace.md` — Actual execution traces
  from the test suite: provider load trace, resolver success/error traces,
  calculator success/error traces, `dailyFeedIntake()` public API trace,
  14 E2E integration traces (status → DFI range), error stage summary.

### Documentation Governance — Phase W1–W8

**Status: complete.**

- W1 Governance — Documentation standards, phase tracking, four-way data provenance classification (Canonical / Generated / Runtime / Derived), AGENTS.md/ROADMAP.md integration. Report: `docs/workflow-learning/phase-01-documentation-governance.md`. **Status: complete.**
- W2 Architecture — Canonical workflow definition schema and validation engine implemented in `@vetwo/feed-core` (`packages/core/calc/workflow/`). Schema supports stable workflow/step identifiers, ordered steps, transitions, inputs/outputs, implementation references, all four provenance categories, formula metadata, and structured validation diagnostics. Three verified workflow definitions: ANIMAL_STATUS, NUTRIENT_REQUIREMENTS, HORSE_DFI. Report: `docs/workflow-learning/phase-02-workflow-definition-architecture.md`. **Status: complete.**
- W3 Diagrams — Educational Design System and SVG/PNG workflow diagrams rendered from canonical workflow definitions. Report: `docs/workflow-learning/phase-03-educational-design-system-and-diagram-generator.md`. Output: `docs/diagrams/ANIMAL_STATUS.{svg,png}`, `docs/diagrams/NUTRIENT_REQUIREMENTS.{svg,png}`, `docs/diagrams/HORSE_DFI.{svg,png}`. CLI: `pnpm --dir packages/core diagrams:generate`. **Status: complete.**
- W4 Educational Docs — Educational Markdown, step-by-step explanations, data provenance records. Report: `docs/workflow-learning/phase-04-educational-documentation-generator.md`. Output: `docs/educational/{ANIMAL_STATUS,HORSE_DFI,NUTRIENT_REQUIREMENTS}-{overview,standard,deep-dive}.md`. CLI: `pnpm --dir packages/core docs:educational:generate`. **Status: complete.**
- W5 Runtime Tracing — Actual execution traces from test runs: input values, lookup keys, formulas, intermediate/final outputs, error stages. Report: `docs/workflow-learning/phase-05-runtime-tracing.md`. Implementation: `packages/core/calc/workflow/trace/`. Tests: `packages/core/test/trace.test.ts` (33 tests). **Status: complete.**
- W6 Web/PDF — Professional web learning pages (`/learn`, `/learn/[workflowId]`) and PDF study-guide generation from a shared publishing model (`packages/core/scripts/publishing-model.ts`, `packages/core/scripts/pdf-generator.ts`). 9 PDFs generated (3 workflows × 3 levels); 18 tests in `packages/core/test/pdf-generator.test.ts`. Report: `docs/workflow-learning/phase-06-professional-web-and-pdf-publishing.md`. **Status: complete.**
- W6.5 PDF Reproducibility & TypeScript Build Integrity — Deterministic PDF `CreationDate`/`ModDate` pinned to a sourceHash-derived date (byte-identical PDFs across repeated builds); root `tsconfig.json` excludes Bazel-generated output directories and workspace packages so stale Bazel artifacts no longer cause misleading root TypeScript failures. Report: `docs/workflow-learning/phase-06-5-reproducibility-and-typescript-remediation.md`. **Status: complete.**
- W7 Integration/Migration — Cross-document synchronization, consistency resolution, legacy migration. Report: `docs/workflow-learning/phase-07-final-integration-and-validation.md`. Validator: `packages/core/scripts/workflow-audit.ts`; manifest: `docs/workflow-learning/workflow-manifest.json`; CLI `pnpm --dir packages/core workflow:audit` / `workflow:audit:update`. **Status: complete.**
- W8 Bazel Vitest Sandbox & PDF Generator Resolution — Resolved EROFS writing to `docs/educational/` by routing test output to a temp directory and guarding `main()` in `educational-doc-generator.ts`; resolved `pdf-lib` module resolution by declaring `@pdf-lib/fontkit` and `pdf-lib` as `packages/core` dependencies and running `pnpm install`. Report: `docs/workflow-learning/phase-08-bazel-vitest-sandbox-fix.md`. `bazel build //packages/core:vitest` and `bazel test //packages/core:vitest` both pass (1038 tests). **Status: complete.**
- No implementation, science, API, data, or export changes. Documentation only.

---

## Bun-First Monorepo Migration

### Phase 01 — Repository Audit & Migration Architecture (**Status: complete**)

Report: `docs/migrations/bun-first/phase-01-repository-audit-and-migration-architecture.md`

- Workspace inventory: 8 packages (root + 7 feed-data + core), Next.js web app at root `app/`
- `apps/web` referenced in `pnpm-workspace.yaml` but does not exist (dangling reference, RISK-009)
- Bun 1.4.0 installed via mise; minimum required is 1.5.0 (blocker, RISK-001)
- `mise.toml` empty; no centralized version management (RISK-002)
- Three lockfiles exist: `pnpm-lock.yaml` (pnpm, exclusive), root `package-lock.json` (stray npm), `packages/core/package-lock.json` (stray npm), `packages/core/bun.lock` (Bun format)
- `packages/core/lib/highs.wasm` — Highs WASM LP solver; Bun supports WASM natively, verification needed
- No tools classified INCOMPATIBLE with Bun; all `node:` imports and `process.*` usage are Bun-compatible
- Next.js 16, Playwright, tsup, ESLint classified as SPECIALIZED_TOOL_REQUIRED
- TypeScript 7 readiness assessed; TypeScript pinned to 6.0.3 after the 2026-12-21
  latest-dependency upgrade (TS 7.1.2 deferred — incompatible with typescript-eslint
  8.76 / eslint-config-next 16.5.3 peer range `<6.1.0`). See
  `docs/migrations/bun-first/dependency-upgrade-latest.md`.
- Baseline: all 1038 tests pass, typecheck clean, workflow audit PASS, Bazel build/test pass

Supporting documents:

- `docs/migrations/bun-first/compatibility-matrix.md`
- `docs/migrations/bun-first/node-dependency-inventory.md`
- `docs/migrations/bun-first/typescript-7-readiness.md`
- `docs/migrations/bun-first/migration-risk-register.md`

### Phase 02 — Bun Runtime Foundation (**Status: complete**)

Report: `docs/migrations/bun-first/phase-02-bun-runtime-foundation.md`

- Bun upgraded to 1.5.0 via mise; `mise.toml` pins bun/node/pnpm (`idiomatic_version_file_enable_tools = ["bun"]`)
- Runtime guard `scripts/runtime-check.ts` + `runtime:check` script enforce Bun >= 1.5.0, pnpm-lock presence, `packageManager=pnpm@12.21.0`, and no Bun-owned lockfile (strays = preserved warnings)
- `packageManager: pnpm@12.21.0` set; pnpm remains exclusive (no bun/npm install; no bun.lock created); pre-existing stray lockfiles preserved
- Verified under mise-managed Bun 1.5.0 (`mise exec bun@1.5.0 -- bun run runtime:check` PASSES; bare-shell 1.4.0 is a PATH artifact, not a repo defect)

### Phase 03 — TypeScript 7.1.2 Evaluation & Version Decision (**Status: complete / SUCCESS**)

Report: `docs/migrations/bun-first/phase-03-typescript-7-migration.md`

- TypeScript 7.1.2 evaluated and **NOT adopted**: native port with no full JS Compiler API (`createProgram`/`createLanguageService`/`sys` undefined), no `tsserver`, and breaks latest lint peer range (`typescript-eslint`/`eslint-config-next` require TS `<6.1.0`)
- Repository pinned to **6.0.3** (latest fully-functional: full API + `tsserver` + lint-compatible); root `typescript` reverted `7.1.2` → `catalog:` (6.0.3); lockfile regenerated; all gates green
- Bazel now uses TS 6.0.3 (`aspect_rules_ts 3.10.1`, aligned with pnpm catalog); full typecheck and vitest targets verified under Bazel's TS 6.0.3
- Revisit TS 7.1.2 only when lint tooling + full API + `tsserver` support land (go/no-go in report)
- Verified at 6.0.3: core 1038/1038, typecheck:domain (8 pkgs) clean, web lint 0 errors, web build OK, workflow:audit PASS, frozen-lockfile in sync, bazel build/test PASSED, pdf suite 19/19

### Phase 04 — Bun Build / tsup-esbuild Replacement (**Status: executed on feed-data packages; core retained on tsup**)

Report: `docs/migrations/bun-first/phase-04-bun-build-and-compiler-migration.md`

- All 7 `@vetwo/feed-data-*` packages migrated from tsup to `bun build` (JS) + `rollup`/`rollup-plugin-dts` (bundled `dts`). `index.d.ts` byte-identical to tsup baseline for every package; JS exports/values equivalent.
- Gates green: per-package tests, `typecheck:domain` (8 pkgs), `web build`, core suite 1038/1038, `bazel build`/`test //packages/core:vitest` PASSED, `pnpm install --frozen-lockfile` up to date.
- `packages/core` retains tsup (multi-entry `noExternal` build + Bazel build_tool coupling); tsup retained as a devDependency in feed-data packages solely as Bazel's `node_modules/tsup` input (each feed-data `BUILD.bazel:12` build_tool copies `node_modules/tsup`).
- Full tsup removal from the repo deferred (would require rewiring Bazel's build_tool away from tsup).

### Phase 05 — Bun Test Migration Evaluation (**Status: complete / SUCCESS**)

Report: `docs/migrations/bun-first/phase-05-bun-test-migration.md`

- Evaluated vitest → Bun Test Runner migration.
- **Decision: RETAIN vitest.** Bun Test Runner lacks browser test mode, `--project` multi-project filtering, `--ui` mode, and Vite plugin integration; Bazel `vetwo_vitest` macro would need replacement. All 1073 tests pass on vitest.
- Follow-up: vitest version alignment (feed-data `^4.1.10` → catalog `5.1.2`).

### Phase 06 — Bun Lint/Format Migration Evaluation (**Status: complete / SUCCESS**)

Report: `docs/migrations/bun-first/phase-06-bun-lint-format-migration.md`

- Evaluated ESLint + Prettier → Bun tooling migration.
- **Decision: RETAIN ESLint + Prettier.** Bun 1.5.0 ships no linter or formatter. AGENTS.md designates this as non-goal ("do NOT replace ESLint/Prettier").

### Phase 07 — Bazel, CI & Developer Experience Integration (**Status: complete / SUCCESS**)

Report: `docs/migrations/bun-first/phase-07-bazel-ci-and-developer-experience.md`

- Created `.github/workflows/ci.yml` — GitHub Actions pipeline with pinned Bun 1.5.0, pnpm 12.21.0, frozen-lockfile, and the required execution order (lint/format → typecheck → test → data validation → workflow audit → build → Bazel).
- No `turbo.json` existed; Turbo not introduced — root `package.json` scripts serve as task orchestrator per change-safety rules.
- Bazel already functional and hermetic (9.3.2, rules_nodejs 6.7.7, aspect_rules_ts 3.10.1); no changes needed.
- Created `docs/migrations/bun-first/final-architecture.md` — consolidated architecture document with tool ownership matrix, canonical commands, compatibility exceptions, known limitations.
- Developer command reference established for setup, install, verification, typecheck, test, lint, format, build, Bazel, data validation, and workflow audit.

### Phase 08 — Final Migration, Consolidation & Comprehensive Verification (**Status: complete / SUCCESS**)

Report: `docs/migrations/bun-first/phase-08-final-migration-and-comprehensive-verification.md`

- Consolidated status matrix across all 8 migration phases (all SUCCESS).
- Dependency and configuration consolidation: all candidates evaluated, none removed (each has a documented technical reason for retention).
- TypeScript 6.0.3 baseline confirmed; Issue B (core tsup dts at `validator.ts:59:35`) resolved; Issue A (`scripts/data/` Zod diagnostics) all resolved — `tsc --noEmit` reports 0 errors across the entire repository.
- Testing integrity: 1073 tests across 8 packages, all passing; no test suites removed; scientific workflows verified.
- Build and output integrity: feed-data dts byte-identical to tsup baseline; core ESM + DTS build green; web build passes; Bazel build/test pass.
- Lockfile integrity: `pnpm-lock.yaml` sole authority; no Bun lockfile; `--frozen-lockfile` passes.
- Final architecture document created; AGENTS.md and ROADMAP.md updated.
- **Overall migration verdict: ALL GO**

### Dependency Maintenance (2026-12-21) — latest versions upgraded

All direct/transitive dependencies upgraded to latest via `pnpm update --latest` +
catalog reconciliation (see `docs/migrations/bun-first/dependency-upgrade-latest.md`).
Key: next 16.5.3, typescript 6.0.3 (TS 7 deferred — lint peer range), vitest 5.1.2,
zod 4.6.7, eslint 10.17.0, tsup 9.0.0, @types/node 26.6.12. Fixed pnpm catalog
blocker (added `next`), `tsconfig.base.json` (`types: ["node"]` for @types/node 26),
core `vitest.config.ts` (testTimeout 30s for ImageMagick-spawning diagram tests),
and 2 ESLint 10 react-hooks errors (SmoothScrolling ref-during-render + latent
context bug; ThemeProvider setState-in-effect → useSyncExternalStore). All 7
feed-data `vitest` pinned to `catalog:`. Verification: core 1038/1038, feed-data
35/35, web build+lint, data validate/check/test (300), madge circular, workflow
audit PASS, Bazel build/test PASS. All `scripts/data/` typecheck errors resolved (0 remaining); core tsup `--dts` sourcemap error fixed in `validator.ts`; advisory esbuild peer warning.

## Backlog

- Extend automatic resolution to additional species (cattle, sheep, poultry)
- Integrate Animal Condition output into LP coefficient calculation
- Add body condition score (BCS) adjustment factors
- Add seasonal forage quality adjustments
- Build CLI for feed formulation (`apps/`)

## Maintenance

- Keep `packages/feed-data-horse/requirements.json` and condition resolver in sync
- Age 24-month boundary resolved: classified as `growing_24m`
- Minimum formulation age is strictly 4 months for all registered species;
  ages < 4 are rejected with `AGE_BELOW_FORMULATION_MINIMUM` and receive no
  status (exact age preserved, no rounding); age 4 is accepted
- TUI harness (`packages/core/scripts/animal-condition-tui.ts`) migrated to unified `resolveAnimalStatus` API
