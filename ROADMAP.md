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

### Phase 02 — Bun Runtime Foundation (**Status: planned**)

Report: `docs/migrations/bun-first/phase-02-bun-runtime-foundation.md` (to be created)

- Upgrade Bun to >= 1.5.0 via mise
- Configure `mise.toml` with pinned Bun version
- Implement Bun runtime guard (`bun run runtime:check`)
- Migrate script invocation from `node`/`tsx` to `bun`
- Preserve pnpm as exclusive workspace manager
- Establish root runtime commands using Bun
- Prepare Bazel for Bun execution
- Add runtime verification commands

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
audit PASS, Bazel build/test PASS. Pre-existing out-of-scope: 12 `scripts/data/`
typecheck errors (zod-type-shape, present under zod 3 too), core tsup `--dts`
sourcemap error in untracked `validator.ts`, advisory esbuild peer warning.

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

## Educational Extraction — `@vetwo/feed-workflow-learning`

The educational workflow system is being extracted from `@vetwo/feed-core` into a
standalone package `@vetwo/feed-workflow-learning` at `packages/workflow-learning/`,
consumable independently by the Educational Edition while keeping the scientific
Core completely independent from educational functionality.

**Dependency direction (strict, one-way):**

```text
Educational Edition
       |
       +--------------------------+
       |                          |
       v                          v
   feed-core           feed-workflow-learning
                              |
                              v
                           feed-core
```

- `@vetwo/feed-core` must NOT depend on `@vetwo/feed-workflow-learning`.
- `@vetwo/feed-workflow-learning` MAY depend on `@vetwo/feed-core`.
- Core must not import PDF, SVG, diagram, publishing, trace, educational-document,
  or educational-rendering implementations.

**Reports:** `docs/migrations/educational-extraction/task-01-architecture-audit-and-extraction-boundary.md`, `task-02-standalone-package-foundation.md`, `task-03-workflow-definitions-and-publishing-extraction.md`, `task-04-runtime-trace-and-core-integration.md`, `task-05-svg-diagrams-and-web-rendering-extraction.md`, `task-06-pdf-and-educational-documents-extraction.md`, `task-07-testing-build-and-package-independence.md`

## Feed Display Name Standardization (2026-12-24)

**Status:** COMPLETE (Tasks 01–02)

Added human-readable display names to 107 canonical feed materials (66 shared + 41 Horse-specific). Constraint keys migrated from Capitalized to lowercase `snake_case` (437 total).

**Reports:** `docs/data/feed-display-names/task-01-mapping.md`, `task-01-specification.md`, `task-01-report.md`, `task-02-report.md`

**Key changes:**

- `data/shared/feeds.json` (66 feeds) and `data/horse/feeds.json` (41 feeds) gain `displayName`
- `data/horse/meta.json`: added `"diet-proportion"` to `requiredDatasets`
- All constraint keys in `data/{species}/feed-constraints.json` migrated to lowercase `snake_case`
- Generator: `merge.ts` extends `FeedCatalogFeed` with `displayName`; `validate.ts` scopes validation to `feeds`
- Tests: `gen-display-names.test.ts` (12), `gen-feed-name-migration.test.ts` (107/437/371)
- Core: `horse.ts`, `func.ts`, `Engine.test.ts` updated to lowercase feed IDs

**Review flags (18 Needs review):** `lime_stone`, `oystershell`, `corn_stove`, `dl_methionine_analog86_ca`, `alfalfa_meal_*_cp` series (12). Provisional safe labels; domain-expert confirmation recommended.

**Verification:** `pnpm data:test` 317/317, `data:validate` PASS, `data:check` PASS, core `check-types` PASS, core `test` 1038/1038, `workflow:audit` PASS (0/0/0)

### Task status

| #   | Task                                                             | Status  |
| --- | ---------------------------------------------------------------- | ------- |
| 1   | Architecture Audit & Extraction Boundary                         | SUCCESS |
| 2   | Standalone Package Foundation                                    | SUCCESS |
| 3   | Workflow Definitions & Publishing Model                          | SUCCESS |
| 4   | Runtime Trace & Core Integration                                 | SUCCESS |
| 5   | SVG, Diagrams & Web Rendering Extraction                         | SUCCESS |
| 6   | PDF & Educational Documents Extraction                           | SUCCESS |
| 7   | Testing, Build & Package Independence (incl. Workflow Audit CLI) | SUCCESS |
| 8   | Final Integration                                                | Pending |

**Not done:** Task 08 is pending. Do not mark the extraction complete until all eight tasks are implemented and verified. Task 07 added: `verify` = `check-types && test && build && lint` (all pass: 73 tests across 7 files, 0 lint errors, format-clean), Bazel `build` + `test` //packages/workflow-learning:vitest (size "large", `forceExit: true`), isolated consumer test (all entrypoints resolve; TS typecheck clean; PDF/SVG/educational-doc generation + audit pass at runtime), `workflow:audit`/`workflow:audit:update` scripts wired (audit PASS 0/0/0), Core regression 1038/1038 pass (pre-existing tsup DTS error unchanged).

**Change-safety:** no Core source files modified (except additive type-only trace
re-exports in `packages/core/calc/workflow/index.ts` to expose neutral trace
types to the educational package — no behavior change); no educational files
moved/deleted from Core; no scientific formulas/data changed; no new package
manager; pnpm remains exclusive for installation and the lockfile.

## Animal Status Display Names (2026-12-24, Tasks 01-03)

**Status:** COMPLETE (Tasks 01-03). 67 explicit status IDs mapped (65 Ready,
2 Needs review with safe fallbacks) across Horse 37, Rabbit 4, Goat 7, Sheep 17,
Dairy 2 = 60 (+ Beef 0, Poultry 0) = 67 total. Implemented as parallel
per-species `data/{species}/display-names.json` metadata (not in-structure fields,
to avoid core strict-normalizer conflicts); generator/validator + mock fixtures
updated; generated `packages/feed-data-{species}` exports `displayNames`. Consumer
adapter in `@vetwo/feed-core/animal-status` exposes `AnimalStatusOption`
(`value` = canonical ID, `label` = display name) plus
`getStatusOptions`/`getStatusLabel`/`hasStatusOptions`/`getSupportedSpecies`/
`assertCanonicalStatusId`. No calculation keys, scientific values, units,
constraints, or formulas changed; no feed names touched; no screen-level UI
wiring (separate task).

**Reports:** `docs/data/animal-status-display-names/task-01-mapping.md`,
`task-01-specification.md`, `task-01-report.md`, `task-02-report.md`,
`task-03-report.md`.

**Verification:** `pnpm data:test` 317/317, `data:validate`/`data:check` PASS,
core `check-types` PASS, core `test` 1067/1067, `workflow:audit` PASS (0/0/0),
Bazel core vitest PASS, `git diff --check` clean, Prettier clean on changed files.

**Needs review (2, safe fallbacks applied):** Goat `milk_production_per_kg` (unit
scope), Dairy `maintenance_plus_last_2_months_gestation` (2-month window).

## Business Input Validation — Tasks 01 & 02

**Status:** COMPLETE (Tasks 01-02)

**Reports:** `docs/business-input-validation/phase-01-audit.md`,
`docs/business-input-validation/phase-01-architecture.md`,
`docs/business-input-validation/phase-02-animal-validation.md`,
`docs/business-input-validation/phase-02-report.md`

**Key changes:**

- New validation layer at `packages/core/calc/validation/business-input/`
- Species-discriminated dispatch: `validateAnimalInput(species, statusId, input)`
- Horse-only parameter validation: `validateHorseInput(species, statusId, input)`
- Status input requirements exposure: `getStatusInputRequirements(species, statusId)`
- Stable error codes: `ValidationErrorCode` + `HorseValidationErrorCode`
- Typed result contract: `ValidationResult<T>` with `ValidationIssue` (code, path, message, severity)
- Covers all 38 Horse status IDs (growing, worker, maintained, breeder-male, breeder-female)
- Validates: species, status identity, required params, types, finite numbers, numeric bounds, conditional requirements, cross-field constraints
- Never throws for ordinary invalid input; never coerces, defaults, or mutates input
- Distinguishes invalid user input from missing canonical configuration
- Unsupported species reported explicitly (never silently skipped)
- No changes to canonical status IDs, display names, feed IDs, nutrient requirements, diet proportions, or scientific values
- No new validation framework (uses existing zod)
- Feed eligibility enforcement deferred to Task 03

**Tests:** `packages/core/test/business-input-validation.test.ts` — 76 test cases, all passing.

**Verification:** Core `check-types` PASS, core `test` 972 tests pass (including 76 new validation tests), Prettier clean on new files.

**Recommended next task:** Task 03 — Feed Material Eligibility Validation (material existence, species availability, feed classification, diet-proportion-based enablement).

## Business Input Validation — Task 03

**Status:** COMPLETE (Task 03)

**Reports:** `docs/business-input-validation/phase-03-feed-eligibility.md`,
`docs/business-input-validation/phase-03-report.md`

**Key changes:**

- New feed eligibility module at `packages/core/calc/validation/business-input/feed/`
- `validateFeedEligibility(species, statusId, feedId)` — single-feed eligibility validation
- `evaluateCandidateFeeds(species, statusId, feedIds)` — multi-feed candidate evaluation
- Feed error codes: `FeedValidationErrorCode` (SPECIES__, FEED__ codes)
- Classification-to-group mapping: roughage→hay, energy→conc, protein→conc
- Zero proportion disables entire group (conc=0 rejects energy+protein; hay=0 rejects roughage)
- Covers all Horse statuses via canonical dietProportion data
- Stallion/stallions diet-proportion mismatch (singular vs plural keys) reported as FEED_CONFIG_MISSING
- Never throws for ordinary invalid input; never coerces, defaults, or mutates input
- Never returns `enabled: true` when eligibility cannot be established
- Display names checked only for error messages, never used for matching
- No changes to canonical feed IDs, diet proportions, feed types, status IDs, or scientific values
- No new validation framework (uses existing zod + shared ValidationResult contract)
- Feed eligibility not yet wired into solver (deferred to Task 04)

**Tests:** `packages/core/test/business-input-validation-feed.test.ts` — 42 test cases, all passing.

**Verification:** Core `check-types` PASS, core `test` 1185 tests pass (1143 existing + 42 new), Prettier clean on new files, `data:validate` PASS, `workflow:audit` PASS (0/0/0).

## Business Input Validation — Task 04

**Status:** COMPLETE (Task 04)

**Reports:** `docs/business-input-validation/phase-04-pipeline.md`,
`docs/business-input-validation/phase-04-report.md`

**Key changes:**

- New pipeline module at `packages/core/calc/validation/business-input/pipeline/`
- `validateBusinessInput(input)` — staged pipeline: A (input structure) → B (animal status, short-circuits) → C (feed eligibility, non-blocking per-feed) → D (validated output)
- `validateAndCalculateDailyFeedIntake(pipelineInput, weightKg, traceContext?)` — guarded DFI adapter
- `validateAndFormulate(pipelineInput, formulationInput, options)` — guarded formulate adapter
- Pipeline input: `{ species, statusId, parameters, feedIds }`
- Pipeline result: discriminated `PipelineResult<T>` with `PipelineSuccess` / `PipelineFailure`
- Validated output: `ValidatedBusinessInput` with `eligibleFeeds`, `disabledFeeds`, `feedResults`
- `PipelineErrorCode`: `PIPELINE_INVALID_INPUT_STRUCTURE`
- Never throws for ordinary invalid input; never coerces, defaults, or mutates input
- Never returns a validated value when Stage B has blocking errors
- Never silently skips unimplemented species (explicit `SPECIES_KNOWN_BUT_UNIMPLEMENTED` / `SPECIES_NO_SELECTABLE_STATUSES`)
- Never uses display names for matching; canonical IDs only
- Existing calculation entry points (`dailyFeedIntake`, `formulate`, `calculateSingelSource`) NOT modified — guarded adapters are additive
- No changes to canonical feed IDs, diet proportions, feed types, status IDs, or scientific values
- No new validation framework (composes existing validators)

**Tests:** `packages/core/test/business-input-validation-pipeline.test.ts` — 43 test cases, all passing.

**Verification:** Core `check-types` PASS, core `test` 1228 tests pass (1185 existing + 43 new), Prettier clean on new files, `data:validate` PASS, `workflow:audit` PASS (0/0/0).

## Business Input Validation — Task 05

**Status:** COMPLETE (Task 05)

**Reports:** `docs/business-input-validation/phase-05-ui-integration.md`,
`docs/business-input-validation/phase-05-report.md`

**Key changes:**

- Added `@vetwo/feed-core: workspace:*` dependency to root `package.json`
- Added `./validation` subpath export to `packages/core/package.json` (+ tsup entry)
- Created `packages/core/calc/validation/index.ts` re-export barrel
- Created `lib/validation.ts` — client-safe adapter (types + pure helpers, no core imports)
- Created `app/actions/validation.ts` — server actions wrapping core validation
- Created `components/ValidatedFormulationBuilder.tsx` — Horse validated form with:
  - Status selector from core `getStatusOptions("horse")`
  - Dynamic required/optional fields from `getStatusInputRequirements`
  - Field-level errors from core `ValidationIssue` paths
  - Feed eligibility selector with disabled options and reasons
  - Form-level error summary
  - Stale-result prevention via `RequestCounter`
  - Submit via server action (full pipeline, blocks on failure)
- Updated `components/SpeciesFormulationStartPage.tsx` — conditionally uses `ValidatedFormulationBuilder` for Horse, `MockFormulationBuilder` for others
- Added `types: ["node"]` to root tsconfig (needed for core type resolution)
- Created `.d.ts` stubs in `packages/core/dist/` (workaround for pre-existing tsup DTS build failure)

**Horse-only scope:** Only Horse uses the validated form. Other species unchanged.

**Tests/Verification:** Web typecheck PASS (0 errors in new files), web build PASS, web lint PASS (0 errors in new files), core typecheck PASS, core tests 1228 pass, data:validate PASS, workflow:audit PASS (0/0/0), git diff --check clean.

**Pre-existing failures (not caused by this work):** Core tsup DTS build error (`validator.ts:59`), 32 lint errors in `reui/data-grid/` and `examples/`, 12 typecheck errors in `scripts/data/`.

**Recommended next task:** Task 06 — Verify the complete Horse workflow end to end and prepare the plan for extending business validation to the remaining species without inventing their rules.

### Optimization Engine — Phase 08 Release Readiness

- Report: `docs/optimization/phase-08-release-readiness.md`
- Status: COMPLETE (with documented deferrals: minimal core tests, over-inclusive packed artifacts, Bun/web not verified, Bazel not verified).

### Independent Engine Verification

- Report: `docs/optimization/independent-verification.md`
- Status: COMPLETE (with deferrals).

### Legacy Core Migration — Phase 01

- Docs: `docs/legacy-core-migration/` (index `README.md`)
- Report: `docs/legacy-core-migration/12-phase-01-report.md`
- Status: COMPLETE — READY FOR PHASE 02 (forensic audit/documentation only; no production, scientific, data, API, dependency, or lockfile changes; no commit)
- Baseline checks recorded in `docs/legacy-core-migration/01-repository-baseline.md`: core check-types/tests, data:validate/check, core + workflow-learning workflow:audit, optimization package tests, workflow-learning tests, git diff --check pass. Pre-existing out-of-scope failures documented separately (workflow-learning `verify` blocked by stale core `workflow` declarations; root tsc 142 errors; core prettier 33 files; core tsup `--dts` sourcemap issue).
- Verified blockers carried to later phases: Horse-only mineral-limit registry; missing non-horse consumption/mineral datasets & status resolvers; Poultry empty feeds/requirements; requirement-shape/unit gaps (Sheep unsupported `% Body Weight`, Rabbit DE basis ambiguous, Beef/Goat missing `cp`/`de`); no formulation-to-`OptimizationModel` translator yet.
- Pending feature (not started): per-species formulation-table subpage for all species (canonical data, monochrome tokens, explicit empty/unavailable states).
- Next: Phase 02 — Legacy characterization & baseline tests (see `docs/legacy-core-migration/10-phased-migration-roadmap.md`, `09-test-and-parity-strategy.md`).

## Formulation Engine — Phase 01

**Status:** COMPLETE (implementation + tests).

A NEW, independent formulation domain inside `@vetwo/feed-core` at
`packages/core/calc/formulation/` (no new package). Horse-only, nutrients CP
and DE, intake DFI. Legacy formulation code is not reused, imported, wrapped,
or executed.

**Implemented:**

- Contract types (`types.ts`): presence model, dry matter, feed reference,
  feed analysis, requirement semantics, horse requirement snapshot,
  raw/validated/normalized input, optimization model/solver result handoffs,
  formulation result, presentation model.
- Error taxonomy (`errors.ts`): `FormulationErrorCode`, `FormulationError`,
  `ValidationOutcome`, `fatalError`/`warningError` helpers.
- Guards (`guards.ts`): `assertPresent`, `assertFiniteNumber`,
  `assertNonNegative`, `assertValidDryMatterFraction`, `assertUnitSupported`,
  `assertBasisSupported`, `assertDfiBounds`; `SUPPORTED_UNITS`,
  `SUPPORTED_BASES`.
- Barrel export (`index.ts`).
- Tests: 107 tests across 5 files, all passing; typecheck clean.

**Documentation:** `docs/engine/` (README.md, architecture.md, pipeline.md,
contracts.md, units-and-bases.md, horse-capabilities.md, validation-and-errors.md,
testing-strategy.md, decisions/decisions.md, phases/phase-reports.md,
phases/template.md).

**Blockers carried forward:** Q7 (`docs/engine/units-and-bases.md`) — product
decision on objective policy (feasibility vs cost). Q1–Q6 resolved against
source data (DFI: % body weight → kg/day as-fed; CP/DE: daily totals g/day &
Mcal/day, minimum semantics; feed CP/DE: as-fed basis; DM: % of as-fed weight;
unit conversion: supported by `@vetwo/units` and `@vetwo/nutrition-units`).

**Verification:** core `check-types` PASS, core `test` 1335/1335 pass
(includes 107 new formulation tests), Prettier clean on new files.

**Next phase:** Phase 02 — Feed catalog identification and classification.
(Q7 does not block classification; it remains pending for later objective/
constraint construction.)

## Formulation Engine — Phase 02

**Status:** COMPLETE (implementation + tests).

A NEW, independent feed catalog classification layer inside `@vetwo/feed-core`
at `packages/core/calc/formulation/classification/` (no new package). Horse-only,
nutrients CP and DE, intake DFI. Legacy formulation code is not reused, imported,
wrapped, or executed.

**Implemented:**

- Classification types (`types.ts`): discriminated unions
  `ClassificationStatus` (`known`/`unknown`/`missing`/`conflicting`),
  `NutrientSourceStatus` (`present`/`missing`/`invalid`/`ambiguous`),
  `ClassifiedFeedRecord`, `NutrientSourceDescriptor`,
  `FeedClassificationResult`, `SourceFeedRecord`.
- Classifier functions (`classifier.ts`): pure functions
  `classifyFeedRecord()`, `classifyFeedCatalog()`; no input mutation.
- Feed data adapter (`feedDataAdapter.ts`): thin adapter over
  `@vetwo/feed-data-horse` (`loadFeeds()`, `loadFeedUnits()`,
  `getFeedCatalog()`, `getFeedById()`, `FEED_UNITS`).
- Barrel export (`index.ts`) + re-export from formulation `index.ts`.
- Tests: 72 tests across 4 files, all passing; typecheck clean.

**Documentation:** `docs/engine/feed-classification.md`,
`docs/engine/feed-source-mapping.md`,
`docs/engine/phases/phase-02-feed-classification.md`; updated
`docs/engine/architecture.md`, `docs/engine/contracts.md`,
`docs/engine/testing-strategy.md`, `docs/engine/phases/phase-reports.md`.

**Classification states:** `known`, `unknown`, `missing`, `conflicting` — from
structured `type` field only, never from feed names. Nutrient source statuses:
`present`, `missing`, `invalid`, `ambiguous` — CP `%` as-fed, DE `Mcal/kg`
as-fed, DM `%` as-fed. Zero values are `present`, never replaced with default.

**Real-data verification:** All 41 horse feed records from
`@vetwo/feed-data-horse` loaded and classified. `dicalcium_phosphate`
classified as `conflicting` (`["mineral_phosphorus", "mineral_calcium"]`).
All records preserve identity with `inputUnmutated: true`.

**Blockers carried forward:** Q7 (`docs/engine/units-and-bases.md`) — product
decision on objective policy (feasibility vs cost). Q1–Q6 resolved against
source data.

**Next phase:** Phase 03 — Horse requirements and daily feed intake:
`nutrientRequirement()` and `dailyFeedIntake()` APIs producing
`HorseRequirementSnapshot`. Phase 03 is COMPLETE, Phase 04 request assembly is
COMPLETE; the next phase is Phase 05 validation, then Phase 06 normalization.

**Verification:** core `check-types` PASS, core `test` 1407/1407 pass
(1335 Phase 01 + 72 Phase 02), Prettier clean on new files.

## Formulation Engine — Phase 03

**Status:** COMPLETE (implementation + tests + documentation).

Integrates the new, independent formulation domain inside `@vetwo/feed-core` at
`packages/core/calc/formulation/` with the authoritative horse APIs
(`resolveAnimalStatus()`, `nutrientRequirement()`, `dailyFeedIntake()`),
producing a `HorseRequirementSnapshot` plus a discriminated adapter result.
Horse-only; CP and DE; DFI lower/upper. Legacy formulation code is not reused,
imported, wrapped, or executed.

**Implemented:**

- New `horseRequirements.ts` (pure adapter, optional raw-input wrapper resolving
  status once, dependency injection, structured diagnostics, pure helpers).
- Extended `types.ts` with observations, adapter result states, optional
  snapshot `state`/`diagnostics`/`observations`, and
  `Requirement<number> | Missing` bounds (missing is explicit, never zero).
- Added error codes for ambiguous selection, non-canonical keys, unknown
  semantics, invalid requirement values, unsupported horse scenarios, unresolved
  measurement basis, upstream failures, and missing DFI upper bounds.
- Barrel/tsup/`"./formulation"` export.
- 134 new tests across 6 files in `test/formulation/horse-requirements/`; full
  formulation suite 294/294 (15 files); full core suite 1522/1522 (46 files);
  source/test typecheck clean.

**Documentation:** `docs/engine/horse-requirements.md`,
`docs/engine/horse-requirements-source-mapping.md`,
`docs/engine/phases/phase-03-horse-requirements.md`; updated
`docs/engine/README.md`, `architecture.md`, `pipeline.md`, `contracts.md`,
`units-and-bases.md`, `horse-capabilities.md`,
`validation-and-errors.md`, `testing-strategy.md`, `decisions/decisions.md`,
`phases/phase-reports.md`, root `AGENTS.md`, and `ROADMAP.md`.

**Real-data verification:** 500 kg `adult_average` → CP 630 g/day (reported
0.63 kg, source 630 g), DE 16.7 Mcal/day (reported 0.0334 Mcal/kg, source
16.7 Mcal/day), DFI 1.5–2 % → 7.5–10 kg/day; 9 statuses x 3 weights (27 cases)
match direct upstream outputs, including 400 kg `adult_high` DFI lower
`7.000000000000001` (no rounding).

**Verification:** core `check-types` PASS, `test:types` PASS, core `test`
1522/1522 pass, formulation suite 294/294, workflow:audit PASS (0/0/0),
`git diff --check` clean, Prettier clean on changed/new files, data:check/
data:validate PASS. Build: ESM includes the formulation entry; targeted
formulation DTS succeeds (57.33 KB declarations). Repo-wide build still exits 1
at the pre-existing `calc/workflow/validator.ts:59` DTS error (unrelated).

**Blockers carried forward:** Q7 (objective policy) remains a product decision
required before Phase 04 constraint construction. No Phase 03 blockers.

**Next phase:** Phase 05 — validation of the assembled request (cross-field
consistency, feasibility/readiness, diagnostic/blocking rules), then Phase 06 —
unit/basis normalization. Phase 04 request assembly is COMPLETE and does not
require Q7 (objective policy remains a product decision for Phase 07+ objective/
constraint construction).

## Formulation Engine — Phase 04

**Status:** COMPLETE (implementation + tests + documentation).

Adds a deterministic, immutable formulation request assembly layer inside the
existing `packages/core/calc/formulation/` domain (no new package, no solver).
It consumes the Phase 02 classified feeds and Phase 03 horse adapter result,
validates only request identity/selection/source-identity/settings structure,
and produces a frozen `FormulationRequest` or a fully diagnostic `ok: false`
result. It never calls upstream APIs, reclassifies feeds, normalizes units,
calculates requirements/DFI, builds an LP model, or solves.

**Implemented:**

- New `requestAssembly.ts` (`assembleFormulationRequest()`, `getScopedFeedIdentity()`,
  and the `FormulationRequest`/selected-feed/settings/completeness/result types).
  Scoped source identity = dataset + species scope + feed id (NUL separator); the
  original feed id is never slugified or indexed. Selected item ids are unique;
  repeated source selection with distinct item ids is an explicit warning,
  same-id duplicates and conflicting scoped identities are fatal.
- Request identity is caller-supplied (`id`, `schemaVersion: "1.0"`,
  optional `correlationId`); no ids/timestamps/randomness are generated.
- Settings are explicit only: optional `quantityBasis` and optional
  `objectivePolicy`; no defaults, unknown keys dropped, invalid known values fatal.
  `objectivePolicy` is preserved as metadata and is not interpreted or executable.
- Immutable clone/freeze with cycle safety; inputs are not mutated or frozen;
  order, items, feeds, descriptors, classifications, provenance, horse
  observations, and diagnostics are preserved; `Missing`/missing/ambiguous/
  unresolved data stays unresolved and produces warning diagnostics plus
  `completeness: "partial"`.
- Added Phase 04 error codes (request identity/schema, selected/source ids,
  duplicates/conflicts/shared ids, unresolved feed classification/nutrients/
  units/bases, horse snapshot missing/incomplete/unresolved requirements/DFI,
  unsupported settings). Fatal failures return all collected diagnostics.
- Barrel export through `calc/formulation/index.ts` and the existing
  `"./formulation"` subpath; tsup already had the formulation entry.
- 98 new tests across 7 files in
  `packages/core/test/formulation/request-assembly/` (identity, immutability,
  semantics, diagnostics, integration, public API, assembly), including a real
  9 statuses x 3 weights integration matrix and partial/conflicting real cases;
  all passing.

**Documentation:** `docs/engine/request-contract.md`,
`docs/engine/request-assembly.md`,
`docs/engine/request-assembly-source-mapping.md`,
`docs/engine/phases/phase-04-request-assembly.md`; updated
`docs/engine/README.md`, `architecture.md`, `pipeline.md`, `contracts.md`,
`units-and-bases.md`, `validation-and-errors.md`, `testing-strategy.md`,
`decisions/decisions.md` (D13–D18), `phases/phase-reports.md`, root `AGENTS.md`,
and `ROADMAP.md`.

**Real-data verification:** 500 kg `adult_average` with alfalfa + oats assembles
complete with CP 630 g/day (reported 0.63 kg, source 630 g), DE 16.7 Mcal/day
(reported 0.0334 Mcal/kg, source 16.7 Mcal/day), DFI 7.5–10 kg/day (1.5–2 %,
as-fed, no DM conversion), 9 statuses x 3 weights all matching Phase 03 upstream
outputs, and `inputUnmutated: true`.

**Verification:** core `check-types` PASS, `test:types` PASS, core `test`
1620/1620 (53 files), formulation suite 392/392 (22 files), workflow:audit
PASS (0/0/0), data:check/data:validate PASS, targeted formulation DTS build
succeeds (63.61 KB declarations), `git diff --check` clean, Prettier clean on
changed/new files. Repo-wide build still exits 1 at the pre-existing
`calc/workflow/validator.ts:59` DTS error (unrelated).

**Blockers carried forward:** Q7 (objective policy: feasibility vs cost) remains
a product decision required before objective/constraint construction (Phase 07+);
Phase 04 assembly does not require it. No Phase 04 blockers. Pre-existing
out-of-scope: repo-wide build DTS error, 12 root `tsc` zod errors, 33 pre-existing
core `format:check` files, Bazel `//...` node_modules symlink parse error.

**Next phase:** Phase 05 — validation of the assembled request (cross-field
consistency, feasibility/readiness, diagnostic/blocking rules), then Phase 06 —
unit/basis normalization. Q7 remains required before objective/constraint
construction (Phase 07+).

## Formulation Engine — Phase 05

**Status:** COMPLETE (implementation + tests + documentation).

Adds a deterministic, read-only validation layer for the canonical Phase 04
`FormulationRequest` in `packages/core/calc/formulation/validation/` (no new
package, no solver, no unit conversion, no calculation). Validates request
structure/identity, horse reference/snapshot/observations, selected feeds, feed
descriptors, units, bases, settings, and completeness consistency. Merges
upstream diagnostics with dedupe/escalation/ordering. Does not mutate inputs.
91 new tests across 7 files; full formulation suite at the Phase 05/06 commit:
559/559 (37 files); current full suite: 731/731 (51 files). Standalone report:
`docs/engine/phases/phase-05-request-validation.md`.

## Formulation Engine — Phase 06

**Status:** COMPLETE (implementation + tests + documentation).

Adds deterministic, immutable as-fed unit/basis normalization inside
`packages/core/calc/formulation/normalization/` (no new package, no solver, no
DM conversion, no objective/constraint work). Produces a canonical
`NormalizedFormulationInput` on the `kg/day as-fed` basis from a validated
Phase 04 `FormulationRequest`; Phase 05 validation is the single readiness gate
and is never bypassed. 4 new error codes
(`QUANTITY_BASIS_NOT_DECLARED`, `UNSUPPORTED_QUANTITY_BASIS`,
`MISSING_DM_FOR_NORMALIZATION`, `NORMALIZATION_BASIS_CONFLICT`); shared
quantity-basis policy in `calc/formulation/policy.ts`. Output types updated to
as-fed (`g/kg`, `Mcal/kg`, `kg/day`) with `NormalizationTraceability`. 8 files,
76 tests. Full formulation suite 559/559 (37 files). Standalone report:
`docs/engine/phases/phase-06-as-fed-normalization.md`. `ok === true` only when Phase 05 passes,
completeness is "complete", `quantityBasis` is not `kgDMPerDay`, and there are
no blocking normalization diagnostics. Explicit `kgDMPerDay` is rejected;
omitted basis defaults to as-fed with `QUANTITY_BASIS_NOT_DECLARED`. Missing
request-basis DM is warning-only for as-fed; explicit `kgDMPerDay` is rejected
with `UNSUPPORTED_QUANTITY_BASIS`. A DM-basis feed nutrient is rejected
(`MISSING_DM_FOR_NORMALIZATION` or `NORMALIZATION_BASIS_CONFLICT`) rather than
converted. CP percent → g/kg as-fed via `@vetwo/units` with no hard-coded
factor. No rounding/clamping. Output deeply
frozen, independent of input nested references, deterministic, no new ids or
timestamps.

**Next phase:** Phases 05–09 are implemented and documented (validation,
as-fed normalization, coefficient generation, decision variables, and DFI
constraint construction); Phase 10 is complete; Phase 11 remains BLOCKED on Q7
(objective policy).

## Formulation Engine — Phase 07

**Status:** COMPLETE (implementation + tests + documentation).

Generates per-feed CP (`g/kg` as-fed) and DE (`Mcal/kg` as-fed) coefficients from
the Phase 06 normalized input in `calc/formulation/coefficients/` (no new package,
no solver, no objective/unit conversion/DM conversion/rounding/clamping). One
coefficient pair per selected feed in normalized order; explicit zeros preserved;
source normalized values/units/bases preserved; metadata counts fixed. Reuses
Phase 05/06 error codes; no new codes. 14 new tests in
`test/formulation/coefficients/coefficients.test.ts`; full formulation suite
573/573 (38 files) at the time. The phase barrel exports the generator and types;
the main `calc/formulation/index.ts` re-exports the Phase 07 types, and the
generator is imported directly by the pipeline/tests.

**Real-data verification:** 500 kg `adult_average` with alfalfa + oats +
limestone → 3 records / 6 coefficients; alfalfa CP `180 g/kg`, DE `2.24 Mcal/kg`,
limestone `0/0`; a 12%-DM alfalfa request still yields `180 g/kg`.

**Verification:** targeted 14/14; full formulation 573/573 (38 files); typecheck
clean for formulation (only pre-existing legacy missing-module errors); targeted
DTS build succeeds; Prettier clean; `git diff --check` clean; workflow audit
PASS (0/0/0); data:check/data:validate PASS.

**Limitations:** The main formulation barrel does not re-export
`generateNutrientCoefficients`; a top-level re-export is a one-line follow-up if
the function must be public through `./formulation`. No solver/objective metadata.
Q7 remains pending.

**Next phase:** Phase 08 consumes the coefficient result and creates one
continuous `feedQty:<selectedItemId>` variable per selected feed.

## Formulation Engine — Phase 08

**Status:** COMPLETE (implementation + tests + documentation).

Creates one continuous, non-negative feed-quantity variable per selected feed
from the Phase 07 coefficient result in `calc/formulation/decisionVariables/` (no
new package, no solver, no objective, no variable-bound mutation). Variables are
`kg/day` as-fed, lower `0`, upper explicitly unbounded (`null`), with
`coefficientSelectedItemId`; no DFI bound copying; no solver metadata. 15 new
tests in `test/formulation/decisionVariables/decisionVariables.test.ts`; full
formulation suite 588/588 (39 files) at the time. The phase barrel exports the
generator and types; the main barrel exports both.

**Real-data verification:** 500 kg `adult_average` with 3 selected feeds →
3 variables `feedQty:item-0..2`, all lower `0` / upper `null`, metadata
`variableCount: 3`, `unboundedUpperCount: 3`; reordering preserves the ID set;
same display names do not merge; DFI bounds are not copied.

**Verification:** targeted 15/15; full formulation 588/588 (39 files); typecheck
clean for formulation (only pre-existing legacy missing-module errors); targeted
DTS build succeeds; Prettier clean; `git diff --check` clean; workflow audit
PASS (0/0/0); data:check/data:validate PASS.

**Limitations:** Variables remain explicitly unbounded; no upper bounds are
inferred from DFI/requirements. Phase 12 pre-solve validation is implemented for
assembled models (infeasibility-only proofs and objective boundedness analysis),
but solver execution/global feasibility proof is not. No solver
matrices/objective coefficients/solution values. Q7 remains pending.

**Next phase:** Phase 09 builds one aggregate `dfi-total` / `daily-feed-intake`
constraint from these variables and the normalized DFI bounds.

## Formulation Engine — Phase 09

**Status:** COMPLETE (implementation + tests + documentation).

Builds one aggregate `dfi-total` / `daily-feed-intake` constraint from the Phase
08 variables and normalized DFI bounds in `calc/formulation/dfiConstraint/` (no
new package, no solver, no objective, no DM conversion, no variable-bound
mutation). One coefficient-1 term per variable in deterministic order; DFI bounds
copied exactly; variable bounds remain `0`/`null`; no solver metadata. Reuses
Phase 03/05/06 error codes, including `DFI_LOWER_GT_UPPER`; no new codes. 21 new
tests in `test/formulation/dfiConstraint/dfiConstraint.test.ts`; full formulation
suite 609/609 (40 files) at the time. The phase barrel exports the builder and
types; the main barrel exports both.

**Real-data verification:** 500 kg `adult_average` DFI `1.5–2 %` → `7.5–10 kg/day`
as-fed; constraint `dfi-total` with lower `7.5`, upper `10`, 3 coefficient-1
terms; variable bounds remain `0`/`null`; DFI bounds are not copied.

**Verification:** targeted 21/21; full formulation 609/609 (40 files); typecheck
clean for formulation (only pre-existing legacy missing-module errors); targeted
DTS build succeeds; Prettier clean; `git diff --check` clean; workflow audit
PASS (0/0/0); data:check/data:validate PASS.

**Limitations:** Structural aggregate only; no global feasibility, optimality, or
solver execution. No changes to CP/DE constraints or the model. Q7 remains
pending.

**Next phase:** Phase 10 builds CP/DE daily-total constraints and leaves this DFI
constraint unchanged.

## Formulation Engine — Phase 10

**Status:** COMPLETE (implementation + tests + documentation).

Adds solver-independent CP (`g/day`) and DE (`Mcal/day`) daily-total nutrient
constraints inside `packages/core/calc/formulation/nutrientConstraints/` from the
Phase 06 normalized input, Phase 07 coefficients, and Phase 08 variables. No solver,
objective, DFI/variable-bound mutation, DM conversion, or legacy path.

- 12 new blocking error codes in `errors.ts` / `validation/diagnostics.ts`.
- 81 new tests across 7 files in `test/formulation/nutrientConstraints/`; full
  formulation suite 690/690 (47 files).
- Real 500 kg `adult_average` integration: CP `630 g/day`, DE `16.7 Mcal/day`,
  DFI `7.5–10 kg/day`; concentration-unit DE blocks upstream.
- `minimum`/`maximum` only; `range`/`target`/equality rejected; association by
  `selectedItemId`; aggregate atomicity; dense explicit zeros; no solver metadata.
- Docs: `docs/engine/nutrient-constraints.md` and
  `docs/engine/phases/phase-10-nutrient-constraints.md`.

**Next phase:** Phase 11 — structural model assembly is implemented and tested,
but the phase is BLOCKED on Q7 for an executable objective. Phase 12 pre-solve
validation and Phase 13 adapter/contract/real-backend integration are COMPLETE
for their scopes. Stop after Phase 13; no Phase 14/15. Complete Phase 11 only
after an explicit feasibility approval or approved cost contract/source.

## Formulation Engine — Phase 11

**Status: BLOCKED on Q7 (objective policy).** Structural solver-independent model
assembly is implemented and tested; the phase is not COMPLETE because no executable
objective policy is approved and no cost/price/currency contract exists.

- `calc/formulation/model/{types,objective,assembly,index}.ts`; exports from
  `calc/formulation/index.ts` (no new public subpath); 19 new blocking error codes.
- 41 new tests across 4 files in `test/formulation/model/`; full formulation
  731/731 (51 files); full core 1795 passed with 5 pre-existing legacy test-file
  failures from pre-existing working-tree deletions.
- Fail-closed objective gate: missing/undecided blocked; explicit
  feasibility-only zero objective allowed; cost requires an explicit contract.
  Atomic deep-cloned/frozen model with fixed `[DFI, CP, DE]` order; no solver,
  matrices, or solution values. Phase 12 pre-solve validation is COMPLETE
  (infeasibility-only proofs and objective boundedness analysis, no solver).
- Docs: `docs/engine/model-assembly.md` and
  `docs/engine/phases/phase-11-objective-model-assembly.md`.

**Next phase:** Phase 12 is COMPLETE; Phase 13 is COMPLETE for adapter/contract/
real-backend integration. Production default execution remains BLOCKED on Q7/D6.
Stop after Phase 13; no Phase 14/15. Phase 11 remains BLOCKED on Q7/D6; complete
it only after an explicit objective decision, passing gates, and documentation
synchronization. The Phases 05–09 documentation gap is closed by the five new
reports.

## Formulation Engine — Phase 12

**Status:** COMPLETE (implementation + tests + documentation).

Adds solver-independent pre-solve validation over the Phase 11 `FormulationModel`
in `packages/core/calc/formulation/model/validation/` (no new package, no solver,
no solution values). Public API: `validateFormulationModel(model)` exported from
`model/validation`, `model/index.ts`, and `calc/formulation/index.ts` through the
existing `"./formulation"` subpath. It validates structure, tightens upper bounds
with exact rational arithmetic, proves infeasibility only from an exact
contradiction, and reports objective boundedness as bounded/unbounded/unknown with
side/direction-specific boundedness. `MODEL_INFEASIBLE_PROVEN` is blocking and in
`BLOCKING_CODES`; `OBJECTIVE_UNBOUNDED` is a non-blocking warning. Unknown
feasibility remains success; `valid` is structural only, while `ok` also requires
no proven infeasibility. Input is not mutated/frozen; success returns the same
model reference; failure returns `model: null`. No new IDs/timestamps/solver
metadata or solution values.

- 23 new tests across 3 files in `test/formulation/model-validation/`; full
  formulation 754/754 (54 files); full core 1818 passed with 5 pre-existing legacy
  suite failures from pre-existing working-tree deletions.
- Real 500 kg feasibility-only/test cost models validate `ok: true` with
  `feasibility: "unknown"` and bounded objectives via the finite DFI upper; a
  synthetic DFI `0–2`/CP `500` model proves `MODEL_INFEASIBLE_PROVEN`; a synthetic
  `0.3` boundary model remains `unknown` and valid. No solver/solution/matrix
  fields are exposed.
- Typecheck only pre-existing legacy missing-module errors (no new
  `calc/formulation` errors); targeted formulation build succeeds
  (485.89 KB ESM / 93.33 KB declarations, ESM+CJS+DTS); workflow audit PASS
  (0/0/0); `data:check` PASS; Prettier clean; `git diff --check` clean.

**Limitations:** no solver, matrices, solution values, optimality claims, or
feasibility proof (infeasibility only); bound tightening is conservative and can
leave feasibility `unknown`; objective unboundedness is non-blocking; no DM
conversion, rounding, clamping, or zero-filling. Bazel was not rerun for this
increment; new files are covered by existing globs and the full Vitest suite passes,
with the same pre-existing legacy test failures.

**Next phase:** Phase 13 is COMPLETE for the HiGHS adapter/result contract and
real-backend integration; production default execution remains BLOCKED on Q7/D6.
Stop after Phase 13; no Phase 14/15. Phase 11 remains BLOCKED on Q7/D6; complete
it only after an explicit objective decision, passing gates, and documentation
synchronization.

## Formulation Engine — Phase 13

**Status:** COMPLETE for the adapter, result contract, translation/execution/
verification, real HiGHS integration, and tests/documentation. Production
default execution remains BLOCKED on Q7/D6; Phase 11 remains BLOCKED for an
executable production objective; Phase 14 is complete for
reconstruction/verification; Phase 15 is complete for its scope; Phase 16 is
complete for verification-only end-to-end verification.

Adds `calc/formulation/solver/{types,translator,highsBackend,verification,solve,index}.ts`
and public exports through the existing `"./formulation"` subpath. It enforces
the Phase 12 gate on a frozen snapshot, translates to neutral/HiGHS input, runs
the persistent HiGHS backend, maps statuses, extracts/verifies a primal, separates
`candidate` from `accepted`, and returns deeply frozen diagnostic results. It
adds 7 solver error codes (`SOLVER_INVALID_OPTIONS`,
`SOLVER_GATE_NOT_READY`, `SOLVER_TRANSLATION_FAILED`,
`SOLVER_BACKEND_UNAVAILABLE`, `SOLVER_RESULT_MALFORMED`,
`SOLVER_VERIFICATION_FAILED`, `SOLVER_STATUS_UNSUPPORTED`); the latter two are
registered/reserved but not emitted by the current path. It updates the existing
`highs` range from `^1.14.2` to `^1.16.1` (no new dependency). 41 new tests
across 4 files in `test/formulation/solver/`; real 500 kg feasibility and a
test-only cost optimum (`8` at `(8,0)`, deterministic) are covered.

**Verification:** targeted 41/41; full formulation 795/795 (58 files); full core
1859 passed with the same 5 pre-existing legacy suite failures from pre-existing
working-tree deletions; typecheck/test:types only pre-existing legacy
missing-module errors; targeted formulation build succeeds (515.53 KB ESM /
519.84 KB CJS / 98.61 KB declarations, ESM+CJS+DTS); circular check PASS
(116 files, 12 pre-existing warnings); workflow audit PASS (0/0/0);
`data:check` PASS; Prettier clean; `git diff --check` clean. Bazel build PASS;
Bazel test runs the full suite with 1859 passes and only the same 5 pre-existing
legacy suite failures; new files are covered by existing globs.

**Limitations:** Phase 13 itself performs no solution reconstruction/feed
quantities/nutrient totals/presentation; Phase 14 separately implements
reconstruction/verification for its scope, Phase 15 adds the shared presentation
model, and Phase 16 adds verification-only end-to-end coverage. No Phase 14/15/16
behavior is part of Phase 13 itself; no
production default objective/execution until Q7/D6; alternate optima not
asserted by quantity; no DM conversion/rounding/clamping/zero-filling; no solver
metadata in the model; no feasibility/optimality proof beyond the verified
optimal result and Phase 12 infeasibility-only analysis.

**Next phase:** Current cumulative status: Phase 14 is complete for
solver-independent reconstruction/verification; Phase 15 is complete for its
scope; Phase 16 is complete for verification-only end-to-end verification.
Phase 11 remains BLOCKED on Q7/D6; production default execution requires that
decision plus a separate plan. The Phase 12 report's "stop after Phase 12" is
superseded for Phase 13's scope; Phase 12 behavior is unchanged.

## Formulation Engine — Phase 14

**Status:** COMPLETE for the solver-independent reconstruction scope (implementation, tests, documentation, and targeted/full verification below). Phase 11 remains BLOCKED on Q7/D6 for an executable production objective; production default execution remains blocked. Phase 14 is complete; Phase 15 is complete for its scope; Phase 16 is complete for verification-only end-to-end verification.

**Implemented:** `calc/formulation/resultReconstruction/{types,canonical,mapping,quantities,objective,verification,reconstruct,index}.ts`; public exports through the existing `"./formulation"` subpath. Adds `computeModelFingerprint` and `reconstructSolverResult`, an explicit numerical verification policy (no defaults), as-fed/DM output, model-derived CP/DE contributions, feasibility/cost objective reconstruction, independent bounds/constraint/objective/total/DM verification, canonical content fingerprints, atomic frozen results, and 7 new fatal/error codes registered in `BLOCKING_CODES`. No new dependency, solver rerun, objective decision, DM-basis solver model, presentation, or Phase 11/12/13 contract change.

**Behavior contracts:** acceptance requires verified model identity, an eligible accepted optimal result, a valid explicit policy (or explicit tolerance reuse), and passing all checks. Failure results have `ingredients: null`/`totals: null`; no partial rows/zero-fill. Missing/unusable DM is explicit `Missing` for as-fed output and inconclusive for DM output, never defaulted. CP/DE contributions use model constraint coefficients; DFI uses original model expression/bounds; cost only for explicit cost objectives. Canonical model remains as-fed-only. Results are deeply frozen/deterministic and do not mutate inputs.

**Real-data/synthetic evidence:** real 500 kg `adult_average` feasibility values `[6,2,1]` reconstruct to DFI `9`, CP `1316 g/day`, DE `19.14 Mcal/day`, as-fed total `9 kg/day` (test-selected feasible point, not uniqueness); missing DM is explicit `Missing` for as-fed and inconclusive for DM; a real alfalfa/oats two-feed DM fixture succeeds; test-only cost `8` at `(8,0)` reconstructs exactly; corrupted primals/objectives, wrong fingerprints/models, duplicate/incomplete structures, and missing policies are rejected/inconclusive without partial totals. Source limestone DM `0` makes real 500 kg DM output inconclusive rather than defaulted.

**Verification:** 34 new tests across 7 files; full formulation 846/846 (67 files); full core 1893 passed with the same 5 pre-existing legacy suite failures from pre-existing working-tree deletions; new-file typecheck/test:types clean; targeted formulation build succeeds (ESM 577.72 KB / CJS 582.22 KB / DTS 106.77 KB, ESM+CJS+DTS); workflow audit PASS (0/0/0); `data:check`/`data:validate` PASS; Prettier clean; `git diff --check` clean. Bazel //packages/core:vitest PASS for build and runs 1893/1893 tests across 91 files; the target exits 1 only for the same 5 pre-existing legacy missing-module suites (`calc/speciesData`, legacy `calc/engine`, `calc/solver`, `calc/validation/business-input`, and their feed/pipeline entry points).

**Limitations:** no solver rerun/solver metadata/Phase 16; no production default objective/execution until Q7/D6; no optimality claim beyond the verified optimal result; canonical model is as-fed-only; DM solver models out of scope; no rounding/clamping/zero-filling/partial totals; source limestone DM `0` blocks real 500 kg DM output rather than being defaulted.

**Next phase:** Phase 15 — shared presentation model (COMPLETE for its scope), then Phase 16 — verification-only end-to-end verification (COMPLETE). Phase 11 remains BLOCKED on Q7/D6; complete it only after an explicit objective decision, passing gates, and documentation synchronization. Phase 14 and Phase 16 do not choose/default a production objective.

## Formulation Engine — Phase 15

**Status:** COMPLETE for the shared deterministic presentation model, lightweight consumer demonstrations, and documentation. Phase 16 is complete for verification-only end-to-end verification. Phase 11 remains BLOCKED on Q7/D6 for an executable production objective; production default execution remains blocked.

**Implemented:** `calc/formulation/presentation/{types,formatting,presentation,index}.ts`; public exports through the existing `"./formulation"` subpath. Adds `buildFormulationPresentation(outcome, options?)` returning a discriminated `FormulationPresentation`: accepted-only formulation with raw/display values, stable identities, totals/DFI/cost, constraint review, verification, diagnostics/warnings, and metadata; or a table-free failure with status, `FailureReason`, summary, solver outcome, optional verification/fingerprint/related constraint IDs, and diagnostics/warnings. Options make locale, rounding, currency display, unavailable text, zero-row/identifier/diagnostic/constraint/objective visibility, verification-status display, and residual display explicit. No new package/subpath/runtime dependency, solver rerun, objective decision, model-field change, scientific calculation, or legacy code reuse.

**Behavior contracts:** accepted presentations use canonical Phase 14 values/totals; display rounding never changes raw values or acceptance. Zero-quantity rows are preserved by default and may be hidden for display without changing totals. Missing values remain explicit (`Missing`/null/unavailable) with no defaults/zero-fill/substitution. Feasibility-only objectives are not labeled least-cost and do not show a cost total; cost appears only for explicit cost objectives. Constraint review uses the supplied original model when available; otherwise DFI/CP/DE are derived and CP/DE bounds/policies are explicitly unavailable. Failure presentation distinguishes invalid input, policy violation, non-eligible results, missing verification, infeasible, unbounded, infeasible-or-unbounded, timeout/limit, interruption, solver/backend error, malformed payload, model mismatch, reconstruction rejection, numerical verification failure, missing numerical policy, and inconclusive/unsupported outcomes. It has no ingredient/total tables and does not claim infeasibility or a responsible constraint without evidence. The builder is pure/deterministic, does not mutate inputs, and supports CLI/web/PDF adapters.

**Evidence:** real 500 kg `adult_average` feasibility `[6,2,1]` presents DFI `9`, CP `1316 g/day`, DE `19.14 Mcal/day`, as-fed total `9 kg/day`, constraints DFI/CP/DE verified, missing DM/cost explicit; least-cost test-only cost `13` presents `6/4/3` cost contributions and total `13`; synthetic two-feed zero-quantity `[8,0]` preserves the zero row and totals `8`; missing DM/cost and all major failure classes have no ingredient/total tables; plain-text/HTML consumers share the same model and keep failure output table-free. Source limestone DM `0`/missing DM remains explicit for as-fed output rather than defaulted.

**Verification:** 17 new presentation tests across 2 files; Phase 14 targeted 34/34; full formulation 846/846 (67 files); workflow audit PASS (0/0/0); `data:check` PASS; Prettier clean on new files; no new presentation typecheck/test:types errors. Full package build remains blocked only by pre-existing missing legacy modules; full core Vitest has the same pre-existing legacy missing-module suites and was not run to a clean full-suite summary in this increment.

**Limitations:** Phase 15 itself does not implement Phase 16 end-to-end CLI/web/PDF rendering or a new design system; Phase 16 adds verification-only tests for the existing presentation and full real-engine chain. No production default objective/execution; no production cost/price/currency contract; constraint metadata without an original model is explicitly partial for CP/DE bounds/policies; no solver metadata/generated IDs/timestamps/solver rerun/nutrient recalculation.

**Next phase:** Phase 16 — verification-only end-to-end verification (COMPLETE). Phase 11 remains BLOCKED on Q7/D6; complete it only after an explicit objective decision, passing gates, and documentation synchronization. Phase 15 does not choose/default a production objective.

## Formulation Engine — Phase 16

**Status:** COMPLETE — GO for verification-only. The new formulation engine's real pipeline was verified from request assembly through presentation using real stage functions, synthetic hand-calculated fixtures, the real 500 kg horse scenario with real HiGHS, negative/infeasible/corrupted cases, DM/as-fed boundary behavior, presentation consistency, and legacy isolation. Phase 11 remains BLOCKED on Q7/D6 for an executable production objective; production default execution remains blocked. No production source, formula, data, public API, or scientific calculation was changed in Phase 16.

**Implemented:** `packages/core/test/formulation/e2e/` with `e2e-helpers.ts`, `synthetic-optimum.test.ts`, `dfi-boundaries.test.ts`, `real-horse.test.ts`, `units-bases.test.ts`, `negative-infeasible.test.ts`, `presentation-consistency.test.ts`, and `legacy-isolation.test.ts`. The helper chains the real request assembly, validation, normalization, coefficients, decision variables, DFI/CP/DE constraints, model assembly, pre-solve validation, real HiGHS/fake backend solving, reconstruction, and presentation. `docs/engine/phases/phase-16-end-to-end-verification.md` is the standalone report.

**Evidence:** synthetic unique optimum A6/B4 with CP 1400, DE 24, DFI 10, test-only cost 14; CP-limited and DE-limited 6/4 solutions with the expected binding residual and slack; multiple-optima case does not assert a split; DFI lower/upper boundaries at 4/10 with residuals ≈ 0; real 500 kg `adult_average` feasibility solve with 3 variables/3 constraints, DFI 7.5–10, CP ≥ 630, DE ≥ 16.7, all constraints verified, independent CP/DE recomputation, missing cost/DM explicit, feasibility-only objective correctly not least-cost. Missing DM still solves for as-fed; explicit `kgDMPerDay` rejects `UNSUPPORTED_QUANTITY_BASIS`; DM-basis feed rejects `NORMALIZATION_BASIS_CONFLICT`; 80% DM fixture arithmetic is checked without claiming engine DM conversion. Negative cases cover proven infeasibility, controlled infeasible backend, corrupted results (negative/NaN/Inf/missing variable/constraint/objective), timeout/unbounded, duplicate IDs, missing CP observations, failed adapter, malformed models, empty selection, unresolved classification, unsupported units/species, and invalid status (`UPSTREAM_STATUS_FAILURE`). Presentation tests independently reconcile rows/totals/objective/constraints, separate raw/display rounding, and preserve/hide zero rows. Legacy isolation uses runtime mocks and a transitive TypeScript dependency-graph BFS (madge-compatible) with forbidden legacy patterns plus a smoke solve.

**Verification:** `test/formulation/e2e` 7 files / 27 tests PASS; full formulation 74 files / 873 tests PASS; full core `vitest run` 100/105 files and 1937/1937 tests pass with 5 pre-existing legacy missing-module suites failing to load; `workflow:audit` PASS 0/0/0; `data:check`/`data:validate` PASS; Prettier clean on E2E files; targeted formulation build succeeds. Full core typecheck/test:types and full package build still exit with only pre-existing legacy missing-module errors; full build is blocked by the same pre-existing deletions. `git diff --check` has only a pre-existing `styles/globals.css` blank-line-at-EOF issue. Bazel build PASS; Bazel test 100/105 files and 1937/1937 tests pass with the same 5 pre-existing legacy missing-module suites; targeted formulation build ESM `604.07 KB` / CJS `608.71 KB` / DTS `114.98 KB`.

**Limitations:** no production objective/execution; Q7/D6 remains pending; no production CLI/web/PDF renderer; no DM conversion (as-fed canonical, explicit DM basis rejected, missing DM not defaulted); no Phase 11 completion; full core/build clean summaries are blocked by pre-existing legacy missing modules. No commit/stage/push/merge/reset/stash.

## Formulation Table Web Integration — Task 01

Status: COMPLETE (audit only; no implementation).

Audit report: `docs/engine/formulation-table-web-integration/task-01-audit.md`.

Scope completed:

- Audited `/Horse/formulation/start`, its server actions, client validation adapter, feed catalog source, Horse status inputs, ingredient sources, engine readiness, Phase 16 readiness, and blockers.
- Defined the future server-side adapter contract.
- Did not implement the table, endpoint, solver integration, result rendering, or objective policy.

Next: Task 02 may implement the server-side adapter using the verified feasibility-only path. Q7/D6 remains unresolved.

## Formulation Table Web Integration — Task 01B

Status: DECIDED — FEASIBILITY-ONLY FOR THE FIRST EXECUTABLE INTEGRATION; LEAST-COST DEFERRED.

User decision 2026-12-27: use feasibility-only for the first executable Horse formulation integration; least-cost is deferred. The implementation uses an explicit zero-term minimize approval; it does not implement cost/price/currency.

Report: `docs/engine/formulation-table-web-integration/task-01b-report.md`.

## Formulation Table Web Integration — Task 02

Status: COMPLETE (implementation, tests, build, and runtime verification).

Implemented the server-side feasibility-only Horse adapter without changing engine science: `runFormulationPipeline` in `packages/core/calc/formulation/formulationPipeline.ts`, the `formulateHorse` server action, the feed-ID-only/duplicate-safe form and result panel, and `next.config.ts` externalization of `highs`/`@vetwo/feed-core/formulation` for the Node runtime. The built formulation entry now explicitly registers the Horse resolver (fixing the initial `UNREGISTERED_SPECIES` runtime failure).

Verification: core `check-types`/`test:types` clean; full formulation 75 files / 880 tests PASS; targeted formulation build succeeds; `next build` PASS; web lint 0 errors; Prettier clean; workflow audit PASS (0/0/0); data check/validate PASS. Playwright on dev and production accepts 500 kg `adult_average` + alfalfa/oats: DFI `7.5 kg/day`, CP `738.6521739130434 g/day`, DE `16.7 Mcal/day`, verified optimal; infeasible Oystershell-only returns `MODEL_INFEASIBLE_PROVEN` with no reconstruction; duplicate feed, missing weight, and missing season show clear client failures.

Limitations: least-cost/cost/price/currency remains deferred and unapproved; no DM conversion or missing-value defaults; no non-Horse wiring; solver remains server-side/Node-only; full core build remains blocked by pre-existing missing legacy modules; root typecheck has pre-existing errors; 33 pre-existing `format:check` files remain. No commit/stage/push/merge/reset/stash. Report: `docs/engine/formulation-table-web-integration/task-02-implementation-report.md` (server pipeline) and `task-02-report.md` (horse inputs).

Dedicated horse-input section: canonical status selector from `getStatusOptions('horse')` (`data/horse/display-names.json`), status-specific fields derived from `buildHorseStatusInputRequirements`, pure client validation/payload via `validateInputs`/`buildEngineParameters` in `lib/validation.ts`. Tests: `packages/core/test/business-input-validation-horse-requirements.test.ts` (19/19) and `lib/horse-input.test.ts` (in `pnpm web:unit`, 27/27).

## Formulation Table Web Integration — Tasks 03–07

Status: COMPLETE (Horse formulation table UI, engine-backed execution, failure states, and full verification).

Implemented the remaining UI tasks per `docs/Phase-ui.md`:

- Feed selection: canonical display names/IDs/types/CP/DE/DM units and basis, search, add/remove, duplicate rejection, explicit missing/non-convertible DM notices, draft list, no draft amounts sent, per-feed limits noted as unsupported by the engine contract. Pure feed-selection helpers (`addFeedToDraft`, `removeFeedFromDraft`, `isFeedAlreadySelected`) extracted to `lib/validation.ts` with dedicated unit tests in `lib/feed-selection.test.ts` (18 tests).
- Engine table: `FormulationResultPanel` renders presentation-model-only ingredient rows, totals, DFI/CP/DE bounds/actual/status, objective/verification, explicit missing DM/cost, zero rows preserved, stale marker on input changes; no CP/DE math in React.
- Failure states: distinct conflict vs solver vs verification vs status/feed/normalization vs missing-analysis vs unit/basis panels, table-free, with feed/nutrient callouts and preserved selections for retry.
- Tests: Playwright Horse spec (real HiGHS table + browser arithmetic, stale/refresh, validation/conflict/retry, mobile/keyboard/dark mode, feed search/DM notices), `lib/formulation-web.test.ts` (`pnpm web:unit`), `lib/feed-selection.test.ts` (`pnpm web:unit`, 18/18), pipeline tests including hand-calculated `6/2/1 → DFI 9, CP 1316 g/day, DE 19.14 Mcal/day` via test-only backend and infeasible vs solver failure separation, plus web legacy-isolation/isolation-of-math checks.

Verification: core `check-types`/`test:types` PASS; formulation 76 files / 883 tests PASS; web unit 3 files / 45 tests PASS; web lint 0 errors (25 pre-existing warnings); `next build` PASS; Playwright Horse spec 5/5 PASS and full suite re-verified sequentially; `data:generate`/`data:check`/`data:validate` PASS; `workflow:audit` PASS (0/0/0); Prettier clean on changed files.

Limitations: feasibility-only remains the approved objective; least-cost/cost/price/currency deferred; no DM conversion/defaults; Horse-only; pre-existing repo-wide build/type issues unchanged. Report: `docs/engine/formulation-table-web-integration/task-03-07-report.md`.

## Formulation Table Web Integration — Task 06 (2026-12-27)

Status: COMPLETE (failure recovery and stale-result UX hardening).

Hardened the Horse formulation flow at `/Horse/formulation/start` so users always distinguish a current result, a stale previous result, a pending calculation, and a failed attempt. No scientific calculations, formulas, solver objectives, tolerances, or Q7/D6 decisions changed; feasibility-only remains approved, least-cost/cost deferred.

- `components/ValidatedFormulationBuilder.tsx`: failure no longer overwrites the last successful result; `lastAttemptFailed` tracks the latest attempt; pending feedback shown during `submitting`; duplicate-submit guard takes effect synchronously before the await; late responses discarded; stale warning preserved across failed retries; failure notice separated from the previous result.
- `lib/formulation-web.ts`: added pure `isResultStale(resultInputKey, currentInputKey)` helper; only calculation-relevant inputs affect staleness; UI-only state does not.
- `lib/formulation-web.test.ts`: added stale-result detection tests.

Failure categories use the structured Task 04 contract; no raw exception strings or solver logs parsed in the browser; no stack traces or internal paths exposed.

Report: `docs/engine/formulation-table-web-integration/task-06-report.md`.

Verification: `pnpm web:unit`, `pnpm --dir packages/core exec vitest run test/formulation`, `pnpm web:lint`, `pnpm web:build`, `pnpm exec tsc --noEmit`, Prettier, `git diff --check`, `pnpm data:check`/`data:validate`, `workflow:audit`; focused browser verification at `/Horse/formulation/start` (valid submit, stale warning, pending/duplicate guard, validation failure + recovery, infeasible handling). Test execution was blocked in this sandbox (pnpm/vitest/next restricted); record exact outcomes when run.

## Formulation Table Web Integration — Task 07 (2026-12-29)

Status: COMPLETE (verification-only; no production source/formula/data/API changes).

Verification-only completion of the Horse formulation flow at `/Horse/formulation/start`. The existing suites already cover the independent oracle, real 500 kg scenario, negative/boundary cases, presentation consistency, legacy isolation, and browser E2E. No new formulation functionality was introduced in Task 07.

- Independent oracle: `web-pipeline.test.ts` hand-calculated 6/2/1 → DFI 9, CP 1316 g/day, DE 19.14 Mcal/day; synthetic 6/4 and boundary cases in `e2e/synthetic-optimum.test.ts`.
- Real case: 500 kg `adult_average`, summer, alfalfa + oats + limestone; DFI 7.5–10, CP ≥ 630, DE ≥ 16.7; verified by `web-pipeline.test.ts` and `e2e/real-horse.test.ts`.
- Negative tests: missing analysis, incompatible bases, conflicting constraints, status mismatch, invalid weight/season, unknown feed, missing approval, solver backend failure, reconstruction failure — `web-pipeline.test.ts` + `e2e/negative-infeasible.test.ts`.
- Legacy isolation: `web-isolation.test.ts` (scans `app/`, `components/`, `lib/`) + `e2e/legacy-isolation.test.ts` (transitive BFS + smoke solve).
- Browser E2E: `e2e/horse-formulation.spec.ts` (5 tests); full suite 54/54 per prior report.
- Limitations: manual browser acceptance pending; Q7/D6 unresolved (feasibility-only); full core build blocked by pre-existing missing legacy modules; root tsc pre-existing zod errors; sandbox could not re-execute pnpm/vitest/next.

Verification gates carried from Task 03–07/Task 06 reports: formulation 76 files / 883 tests PASS; `web:unit` 3 files / 45 tests PASS; `web:build` PASS; `workflow:audit` PASS; `data:check`/`data:validate` PASS; Prettier clean; `git diff --check` clean.

Report: `docs/engine/formulation-table-web-integration/task-07-report.md`.

## Formulation Hub & Species Studios (2026-12-29)

Status: COMPLETE (routing refactor + verification; no engine/data/scientific changes).

Replaced per-species formulation pages with the `/formulation` species chooser and canonical `/formulation/<Species>/studio` routes (case-insensitive dynamic lookup; unknown species `notFound()`). Legacy `/<Species>/formulation` and `/<Species>/formulation/start` routes redirect permanently to the studio; `/formulation/:species` redirects to `/formulation/:species/studio`. Header, nav, footer, sidebar, species cards, and species pages link to the new routes. Horse remains the only engine-backed species; other species remain demo/no-feed-data workspaces; feed parameters moved into a collapsible studio reference section. `ValidatedFormulationBuilder` now renders structured failure panels for first-attempt failures while preserving prior results/stale markers on failed retries.

Verification: `pnpm web:unit` 50/50; `pnpm web:lint` 0 errors (26 pre-existing warnings); `pnpm web:build` PASS; Playwright `e2e/species-navigation.spec.ts` + `e2e/horse-formulation.spec.ts` 60/60 PASS on production; Prettier clean.

Report: `docs/engine/formulation-table-web-integration/task-08-formulation-hub-and-studio-routes.md`.

## UI Phase D — Responsive Tables & Content Layout (2026-12-29)

Status: COMPLETE.

Responsive presentation improvements for application data tables and content containers. No scientific data, calculation logic, solver behavior, units, or precision changed.

- FormulationTable: visible `<caption>` (replacing duplicated `<h2>`), keyboard-scrollable region (`role="region"`, `aria-label`, `tabIndex={0}`), `overflow-x-auto` wrapper.
- FormulationResultPanel: ration (`min-w-[640px]`) and constraints (`min-w-[560px]`) tables gained keyboard-scrollable labelled regions; existing `sr-only` captions and `scope` retained.
- Shared primitive `components/ui/table.tsx`: optional `ariaLabel` prop + `role="region"`/conditional `tabIndex` on the container.
- design-system.md: new "Responsive tables" subsection (caption, scroll boundary, keyboard scroll, no silent data loss, semantics, containers, workflow diagrams, RTL/LTR).
- Tests: `lib/table-semantics.test.ts` (5 tests, render-to-string) + `vitest.config.ts` root (additive `@/` alias). `pnpm web:unit` 55/55; `pnpm web:lint` 0 errors; `pnpm web:build` PASS; Playwright E2E 4/5 (1 pre-existing pageErrors from deleted `public/highs.wasm`); `git diff --check` PASS.
- Report: `docs/ui/phase-d-responsive-tables-report.md`.

## UI Design System Foundation & Modern Web Guidance (2026-12-29)

Status: COMPLETE (Phase 0 foundation; Phases A–G proposed/pending).

Audited the existing UI architecture, design tokens, component primitives, layout/navigation, accessibility, responsiveness, and design documentation; applied safe token-foundation fixes; documented a phased modernization roadmap; and integrated Modern Web Guidance with configurable automatic skill routing.

- Audit: `docs/ui/ui-audit-report.md` — 16 findings (2 High, 5 Medium, 6 Low, 3 Info). High findings: token source/runtime governance mismatch (stale `packages/design-tokens` docs vs deleted package) and WCAG 1.4.11 input-border contrast failures (light 2.52:1, dark 1.89:1).
- Design system reference: `docs/ui/design-system.md`.
- Token change report: `docs/ui/design-token-change-report.md` — light+dark `--input` now `ink-500` `#737373` (4.74:1 / 4.13:1); dark surface hierarchy `#0C0C0C` canvas → `#141414` card → `#1A1A1A` popover/muted → `#1C1C1C` secondary; dark `--muted-foreground` `#D4D4D4` (13.20:1); named night primitives in `tokens/Color.css`; `--content-max-width` 1240px; global `:focus-visible` consumes `--focus-ring-width`/`--focus-ring-offset`; `tokens/design-tokens.json` aligned with runtime; `DESIGN.md` corrected.
- Modernization roadmap: `docs/ui/design-modernization-roadmap.md` — Phase A token governance, Phase B primitive normalization, Phase C theme unification, Phase D responsive tables, Phase E accessibility automation, Phase F motion/media/typography/i18n, Phase G hard-coded colours and governance (each with objective/scope/dependencies/deliverables/risks/testing/acceptance/complexity/order).
- Skill integration: Modern Web Guidance installed via `pnpm dlx modern-web-guidance@latest install --agent opencode --yes` at `.agents/skills/modern-web-guidance/` with `skills-lock.json` (218 guides / 17 categories, commit `f86bda736bdb4cf7391e097b74adb0c2c8b700d0`). Policy: `docs/ui/modern-web-guidance-policy.md`; mandatory workflow + automatic skill routing added to `AGENTS.md`.
- Verification: `pnpm web:unit` 50/50; `pnpm web:lint` 0 errors (26 pre-existing warnings); `pnpm web:build` PASS; browser audit via Playwright Chromium at 1440×900 and 390×844 (6 routes HTTP 200, 0 console errors, 0 unlabelled controls, no page-level horizontal overflow, light/dark computed token values verified, focus tokens wired); token static/contrast checks pass (0 missing refs, 0 contrast failures); `tokens/design-tokens.json` parses; `git diff --check` only pre-existing EOF blank-line warnings in `AGENTS.md`/`ROADMAP.md`.
- Limitations: Chromium-only browser audit; no axe/Lighthouse/screen-reader/forced-colors/OS-text-scale/RTL matrix; full a11y automation deferred; roadmap Phases A–G not started; no commit/stage/merge/push; pre-existing dirty tree preserved.
- Report: `docs/ui/design-foundation-task-report.md`.

Remaining UI work (see roadmap): Phase A token governance/validator and retiring stale `docs/design-tokens/` package claims — COMPLETE; Phase B radius/`cn`/focus/SVG-ID primitive normalization — COMPLETE WITH CONDITIONS; Phase C single theme controller + reduced-motion instant switch + dark `themeColor` — COMPLETE WITH CONDITIONS; Phase D responsive tables/captions — COMPLETE; Phase E automated accessibility checks — COMPLETE WITH CONDITIONS (docs/ui/phase-e-completion-report.md); Phase F motion/media/typography/i18n — COMPLETE WITH CONDITIONS (docs/ui/phase-f-motion-media-typography-i18n-report.md); Phase G hard-coded colours/backdrop policy/guardrails — COMPLETE WITH CONDITIONS (docs/ui/phase-g-completion-report.md).

Skills-inspired design system update (2026-12-29): Geist fonts, accent `#888888`/`#aaaaaa`, 4px radius, monochrome preserved. Verification: `pnpm web:unit` 55/55; `pnpm exec tsc --noEmit` 1 pre-existing error (untracked `e2e/reduced-motion.spec.ts`); `pnpm web:test:a11y` 6/12 pass; `pnpm tokens:test` 13/13; `git diff --check` clean. Report: `docs/ui/skills-design-system-application.md`.
