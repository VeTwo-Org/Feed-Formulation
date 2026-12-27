# Formulation Engine — Pipeline Contracts

Each pipeline step below documents: responsibility, input contract, output
contract, preconditions, postconditions, errors, dependencies, what the step
must not do, next consumer, and planned test coverage.

## Step 1 — Feed identification and classification

- **Responsibility:** Resolve selected feeds to stable catalog references and
  attach classification metadata from source data.
- **Input contract:** Selected feed identifiers (user-provided).
- **Output contract:** `FeedReference[]` with stable `feedId`, `classification`,
  `speciesScope`, optional `displayName`, optional `sourceRef`.
- **Preconditions:** Feed identifiers exist in the catalog; classification is
  present in source data.
- **Postconditions:** Every feed has a stable id; feeds are not identified by
  array index or display name alone.
- **Errors:** `EMPTY_FEED_LIST`, `UNKNOWN_FEED_ID`, `DUPLICATE_FEED_ID`,
  `MISSING_CLASSIFICATION`.
- **Dependencies:** Feed catalog data (`data/*/feeds.json`), business-input
  feed eligibility (context only).
- **Must not do:** Infer classification from feed name; invent a
  classification; use display name as a lookup key.
- **Next consumer:** Feed analysis input assembly.
- **Planned test coverage:** `feed-selection.test.ts` — one feed, multiple
  feeds, duplicate IDs, same display name/different IDs, unknown ID, missing
  classification, missing optional display metadata, reordered list.

## Step 2 — Feed analysis and unit extraction

- **Responsibility:** Attach CP and DE analyses (and dry matter when present)
  to each selected feed, preserving original unit and measurement basis.
- **Input contract:** `FeedReference[]` plus source feed analysis data.
- **Output contract:** `FeedAnalysis[]` with `cp` and `de` as
  `NutrientAnalysis` (Present/Missing/NotAvailable), optional `DryMatterInfo`.
- **Preconditions:** Feed references resolved; unit symbols parseable.
- **Postconditions:** Missing values are explicit, never zero. Numeric zero is
  distinguishable from missing. CP and DE may carry different units/bases.
- **Errors:** `MISSING_CP_ANALYSIS`, `MISSING_DE_ANALYSIS`,
  `MISSING_DRY_MATTER`, `UNKNOWN_UNIT`, `UNSUPPORTED_MEASUREMENT_BASIS`.
- **Dependencies:** Feed catalog analysis fields, `@vetwo/units` unit parser.
- **Must not do:** Assume CP and DE share unit/basis; treat missing as zero;
  assume unlabeled percentage is a fraction; assume all analyses are DM basis.
- **Next consumer:** Raw formulation request assembly.
- **Planned test coverage:** `unit-semantics.test.ts`, `feed-selection.test.ts`.

## Step 3 — Animal requirements and daily feed intake (Phase 03)

- **Responsibility:** Resolve horse CP requirement, DE requirement, and DFI
  lower/upper bounds from the source APIs, preserving units, basis, requirement
  semantics (minimum/maximum/range/target), original and normalized values, and
  provenance. Produces a `HorseRequirementSnapshot` plus a discriminated
  adapter result (`complete`/`partial`/`failed`) with structured diagnostics.
- **Input contract:** Resolved horse context (`AnimalStatusResultSuccess`:
  species/statusId/statusDefinition/parametersUsed) plus `weightKg`, via
  `adaptHorseRequirements()`; or a raw horse status input for
  `adaptHorseRequirementsFromStatusInput()` (which resolves status once and
  delegates). Options allow dependency injection (`provider`,
  `nutrientRequirementFn`, `dailyFeedIntakeFn`, `traceContext`) and a
  test-only `syntheticSemanticsOverride`.
- **Output contract:** `HorseRequirementsAdapterResult`:
  - `complete`: CP, DE, and both DFI bounds obtained and valid; includes
    `horse`, `snapshot`, `observations`, empty blocking diagnostics.
  - `partial`: at least one observation preserved but a blocking diagnostic
    exists; explicitly not usable; includes `horse`, `snapshot` (with
    `Missing` for unavailable bounds), observations, diagnostics.
  - `failed`: no usable observations; no snapshot (horse reference present when
    weight/status are known).
  - `HorseRequirementSnapshot`: `horse`, `cp`, `de`, `dfiLower`, `dfiUpper`
    (`Requirement<number> | Missing`), `source`, plus optional `state`,
    `diagnostics`, `observations`. CP/DE are the original daily totals
    (`g/day`, `Mcal/day`); observations separately carry reported normalized
    values (`kg`, `Mcal/kg`) and source values/units. DFI bounds are
    `kg/day` as-fed with `minimum`/`maximum` semantics.
- **Preconditions:** Animal status resolved (or raw input resolves); weight is a
  finite positive number; species is horse; upstream calls are injectable/
  deterministic.
- **Postconditions:** CP/DE semantics preserved (real data is `minimum` only per
  Q2; target/range/maximum only via explicit synthetic override); normalized
  CP (`kg`) and DE (`Mcal/kg`) never replace the original daily totals; missing
  data is `Missing`/absent observation, never zero; DFI percent and kg/day
  ranges preserved exactly (no rounding/clamping/DM conversion); equal bounds
  allowed; zero preserved (not missing); partial/failed not usable; inputs not
  mutated; result frozen and deterministic.
- **Errors:** `MISSING_ANIMAL_CONTEXT` (invalid weight/status input),
  `UNSUPPORTED_SPECIES`, `UPSTREAM_STATUS_FAILURE`, `MISSING_CP_REQUIREMENT`,
  `MISSING_DE_REQUIREMENT`, `MISSING_DFI_LOWER`, `AMBIGUOUS_REQUIREMENT_SELECTION`,
  `NON_CANONICAL_REQUIREMENT_KEY` (warning),
  `UNKNOWN_REQUIREMENT_SEMANTICS`, `INVALID_REQUIREMENT_VALUE`,
  `NON_FINITE_NUMERIC_VALUE`, `INCOMPATIBLE_UNIT_CONVERSION`,
  `UNRESOLVED_MEASUREMENT_BASIS`, `UNSUPPORTED_HORSE_SCENARIO`,
  `DFI_LOWER_GT_UPPER`, `NEGATIVE_QUANTITY_OR_ANALYSIS`,
  `UPSTREAM_DOMAIN_FAILURE`. Missing/ambiguous/invalid required items yield
  `partial` or `failed` with a specific diagnostic; no zero/default fill.
- **Dependencies:** `calc/requirements` (`nutrientRequirement()`),
  `calc/consumption` (`dailyFeedIntake()`), `calc/animal-status`
  (`resolveAnimalStatus()` — only in the raw wrapper), and the formulation
  error/guard/type modules.
- **Must not do:** Convert target to minimum/equality without policy; invent
  upper limits for CP/DE; infer DFI basis without checking; infer daily energy
  from a per-kilogram value; treat normalized CP/DE as daily totals; map other
  protein fields to CP; round/clamp DFI or CP/DE; perform DM conversion; build
  the LP or call a solver; silently upgrade partial/failed to complete.
- **Next consumer:** Raw formulation request assembly (Step 4) and, later,
  normalization/model handoff (Steps 6–7), which must treat `partial`/`failed`
  as not usable and carry all diagnostics.
- **Planned test coverage:** `horse-requirements/` —
  `adapter-status.test.ts`, `cp-de.test.ts`, `dfi.test.ts`,
  `pure-helpers.test.ts`, `real-integration.test.ts`, `public-api.test.ts`
  (status integration/no re-resolution, CP/DE source preservation, missing/
  ambiguous/incompatible/no-zero semantics, DFI bounds/validation/rounding,
  pure helpers, 27-case real-data matrix, public/type-level API).

## Step 4 — Formulation request assembly (Phase 04)

- **Responsibility:** Assemble the canonical, immutable formulation request from
  the Phase 03 horse adapter result and explicitly selected Phase 02 classified
  feeds, plus caller-supplied identity and explicit settings. Performs only
  minimal structural checks; it is an assembly/snapshot-integrity boundary, not
  validation, normalization, optimization, or solving.
- **Input contract:** `FormulationRequestAssemblyInput`:
  - `identity`: `FormulationRequestIdentity` (`id`, `schemaVersion: "1.0"`,
    optional `correlationId`) — caller-supplied, never generated.
  - `horse`: `HorseRequirementsAdapterResult` from Phase 03 (complete/partial/
    failed; snapshot may contain `Missing` values).
  - `selectedFeeds`: ordered `FormulationSelectedFeed[]` (explicit unique
    `itemId` plus full `ClassifiedFeedRecord`).
  - `settings?`: explicit `FormulationSettings` (`quantityBasis`,
    `objectivePolicy`); omission means omission, never a default.
- **Output contract:**
  - `{ ok: true, request }` where `FormulationRequest` carries the cloned horse
    result, selected feeds in caller order, explicit settings, `completeness`
    (`"complete"`/`"partial"`), and assembler diagnostics. The request is
    deeply frozen and does not alias caller-owned data.
  - `{ ok: false, diagnostics }` for fatal structural/assembly failures, with all
    collected diagnostics and no partial request.
- **Preconditions:** Steps 1–3 outputs available; request identity is present;
  selected feeds are non-empty; selected items have unique non-empty `itemId`s;
  selected feed identities/source references are valid; settings (if supplied)
  use explicit known values.
- **Postconditions:** Source feed ids are preserved and never slugified/indexed;
  scoped source identity is `sourceDataset\u0000speciesScope\u0000feedId`;
  repeated source selection with distinct item ids is preserved with a warning;
  conflicting scoped identities/duplicate item ids/missing identities are fatal;
  `Missing`/missing/ambiguous/unresolved data is preserved (never zero-filled);
  `complete` requires a complete horse snapshot and resolved feed
  classifications/nutrients; otherwise `partial`; request is frozen and
  deterministic; inputs are not mutated or frozen.
- **Errors:** `MISSING_REQUEST_ID`, `INVALID_REQUEST_ID`,
  `UNSUPPORTED_REQUEST_SCHEMA_VERSION`, `INVALID_SELECTED_ITEM_ID`,
  `DUPLICATE_SELECTED_ITEM_ID`, `INVALID_SOURCE_FEED_IDENTITY`,
  `MISSING_FEED_SOURCE_REFERENCE`, `UNRESOLVED_FEED_CLASSIFICATION`,
  `MISSING_FEED_CP_ANALYSIS`, `MISSING_FEED_DE_ANALYSIS`,
  `MISSING_FEED_DM_ANALYSIS`, `INVALID_FEED_NUTRIENT_ANALYSIS`,
  `AMBIGUOUS_FEED_NUTRIENT_ANALYSIS`, `UNKNOWN_FEED_NUTRIENT_UNIT`,
  `UNSUPPORTED_FEED_MEASUREMENT_BASIS`, `DUPLICATE_SOURCE_FEED_IDENTITY`
  (warning), `CONFLICTING_SOURCE_FEED_IDENTITY`,
  `FEED_ID_SHARED_ACROSS_NAMESPACES` (warning), `EMPTY_FEED_LIST`,
  `MISSING_HORSE_SNAPSHOT`, `UNSUPPORTED_SPECIES`, `INCOMPLETE_HORSE_SNAPSHOT`
  (warning), `UNRESOLVED_CP_REQUIREMENT`, `UNRESOLVED_DE_REQUIREMENT`,
  `UNRESOLVED_DFI_LOWER`, `UNRESOLVED_DFI_UPPER` (warnings), and
  `UNSUPPORTED_FORMULATION_SETTING`. Fatal codes yield `ok: false`; unresolved
  codes yield warning-only `ok: true` with `completeness: "partial"`.
- **Dependencies:** Phase 02 classification
  (`ClassifiedFeedRecord`, `NutrientSourceDescriptor`, `FeedClassificationResult`),
  Phase 03 adapter (`HorseRequirementsAdapterResult`,
  `HorseRequirementSnapshot`, observations), formulation errors/types, and
  `requestAssembly.ts`.
- **Must not do:** Reclassify/filter/substitute/reorder feeds; slugify or replace
  source feed ids; generate ids/timestamps/randomness; add settings defaults;
  normalize units/bases or DM-convert DFI; calculate requirements/DFI; interpret
  `objectivePolicy`; build an LP model; call a solver; zero-fill or discard
  missing data; treat `partial` as feasible/usable.
- **Next consumer:** Phase 05 validation (cross-field consistency, feasibility/
  readiness, diagnostic/blocking rules), then Phase 06 normalization and later
  model handoff. All must preserve `partial`/diagnostics and not treat them as
  complete.
- **Planned test coverage:** `request-assembly/` — `request-assembly.test.ts`,
  `request-identity.test.ts`, `request-immutability.test.ts`,
  `request-semantics.test.ts`, `request-diagnostics.test.ts`,
  `request-integration.test.ts`, `request-public-api.test.ts` (98 tests, including
  a real 9 statuses x 3 weights matrix and partial/conflicting real cases).

## Step 5 — Validation

- **Responsibility:** Structural and domain checks on the raw request.
- **Input contract:** `RawFormulationRequest`.
- **Output contract:** `ValidationOutcome` (collected errors + stopped-early
  flag) or `ValidatedFormulationInput`.
- **Preconditions:** Raw request assembled.
- **Postconditions:** Missing required scientific data is fatal (not a
  warning). Multiple independent errors collected where safe; stop at first
  unsafe condition.
- **Errors:** All taxonomy codes applicable to raw input.
- **Dependencies:** `calc/formulation/errors.ts`, `calc/formulation/guards.ts`.
- **Must not do:** Coerce, default, or mutate input; downgrade missing data to
  a warning.
- **Next consumer:** Normalization.
- **Planned test coverage:** `errors-guards.test.ts` (error codes, field
  paths, severity, guard behavior).

## Step 6 — Normalization

- **Responsibility:** Normalize validated input into a single consistent
  mathematical basis for decision variables.
- **Input contract:** `ValidatedFormulationInput`.
- **Output contract:** `NormalizedFormulationInput` with declared quantity
  basis (proposed `kg DM/day`, subject to source verification), CP/DE/DFI
  coefficients on compatible bases, traceability to originals.
- **Preconditions:** Validated input; unit conversions supported (not yet
  implemented in Phase 01).
- **Postconditions:** CP coefficients in g/kg DM; DE coefficients in
  Mcal/kg DM; DFI bounds on the quantity basis; CP/DE requirements on
  compatible daily-total bases.
- **Errors:** `INCOMPATIBLE_UNIT_CONVERSION`, `UNKNOWN_UNIT`,
  `UNSUPPORTED_MEASUREMENT_BASIS`, `INVALID_DRY_MATTER_FRACTION`.
- **Dependencies:** `@vetwo/units`, `@vetwo/nutrition-units` (BasisConverter,
  NutritionMath) — referenced, conversion algorithms not implemented in Phase 01.
- **Must not do:** Implement unit conversion algorithms; claim `kg DM/day`
  basis feasible before source audit confirms; round source values.
- **Next consumer:** Optimization model handoff.
- **Planned test coverage:** `unit-semantics.test.ts` (contract representation
  - guards; conversions documented as pending fixtures).

## Step 7 — Variables and constraints

- **Responsibility:** Map normalized feeds to decision variables; define
  intake and nutrient constraint identifiers and bounds.
- **Input contract:** `NormalizedFormulationInput`.
- **Output contract:** `OptimizationModelHandoff` (feed→variable map,
  constraint references, nutrient ids, units, bounds, objective policy note,
  provenance).
- **Preconditions:** Normalized input; objective policy decided (feasibility vs
  cost — deferred).
- **Postconditions:** Stable variable ids; constraint ids with provenance;
  units declared for variables/coefficients/bounds.
- **Errors:** `ENERGY_SYSTEM_MISMATCH`, `AMBIGUOUS_REQUIREMENT_SEMANTICS`.
- **Dependencies:** `calc/types/Solver.types.ts` (reused model).
- **Must not do:** Build the LP model; implement CP/DE/DFI constraints;
  select zero-cost objective silently; require horse physiology/feed names.
- **Next consumer:** Optimization model assembly.
- **Planned test coverage:** Contract representation tests (no solver).

## Phase 05 — Request validation

The legacy Step 5/6 descriptions above predate Phases 05–06; these sections are
the current contracts.

- **Responsibility:** Read-only validation and readiness gating of the canonical
  Phase 04 `FormulationRequest`, including structure/identity, horse reference/
  snapshot/observations, selected feeds/descriptors, units/bases, settings, and
  completeness. Merges upstream diagnostics deterministically.
- **Input contract:** `FormulationRequest` from Phase 04, with explicit
  `identity`, horse adapter result, ordered selected feeds, settings, and
  completeness/diagnostics.
- **Output contract:** `FormulationValidationResult` (`ok`, `completeness`, the
  original request reference, ordered `diagnostics`, `blocking`, `warnings`,
  safe `metadata`, `stoppedEarly`, optional `stoppedAtCode`). `ok` is true only
  when complete and blocking is empty; partial requests are never ready.
- **Preconditions:** Phase 04 output exists; identity/schema/feeds/horse are
  structurally inspectable; no conversion or calculation is assumed.
- **Postconditions:** No input mutation/freeze/clone; missing values/units/bases
  are not invented; `objectivePolicy` remains metadata only; DM is warning-only
  for as-fed and blocking for DM basis; all failures retain diagnostics and the
  original request reference.
- **Errors:** `INVALID_REQUEST_STRUCTURE`, `INCONSISTENT_REQUEST_COMPLETENESS`,
  `INCONSISTENT_HORSE_REFERENCE`, `INCONSISTENT_REQUIREMENT_OBSERVATION`,
  `FEED_INPUT_MUTATED`, `INVALID_FEED_DM_VALUE`,
  `MISSING_REQUIREMENT_OBSERVATIONS`, plus reused Phase 03/04 codes. All are
  blocking; warnings are non-blocking.
- **Dependencies:** `validation/`, shared `errors.ts`/`diagnostics.ts`, and
  `@vetwo/units`/`@vetwo/nutrition-units`; `policy.ts` for the DM decision.
- **Must not do:** Convert units/bases, calculate/normalize, build a model, invoke
  a solver, zero-fill/default, interpret or execute `objectivePolicy`, or treat
  partial as ready.
- **Next consumer:** Phase 06 normalization.
- **Test coverage:** `test/formulation/validation/` (91 tests across 7 files),
  including API, request identity/structure, horse/observations, feeds/units,
  diagnostics/blocking/order, immutability, real 9×3 matrices, and pipeline
  integration.

## Phase 06 — As-fed normalization

- **Responsibility:** Convert a Phase 05-ready request to the canonical
  `kgAsFedPerDay` basis: CP/DE feed coefficients in `g/kg`/`Mcal/kg` as-fed, DFI
  bounds in `kg/day`, daily CP/DE requirements in `g/day`/`Mcal/day`, and full
  traceability. Calls Phase 05 as the single readiness gate.
- **Input contract:** Successful Phase 04 request with complete horse snapshot,
  selected feeds, and explicit settings; no explicit `kgDMPerDay`.
- **Output contract:** Frozen `NormalizedFormulationInput` with horse reference,
  canonical quantity basis, ordered feeds, aligned CP/DE coefficients, DFI
  lower/upper, CP/DE requirements, and `NormalizationTraceability[]`; plus
  `diagnostics`, empty `blocking`, warnings, metadata, and
  `stoppedEarly: false`. Failures return `normalized: null` and all diagnostics.
- **Preconditions:** Phase 05 `ok`, complete, and no blocking; basis is
  `kgAsFedPerDay` or omitted; feed CP/DE are as-fed or compatible convertible
  units; feed nutrient bases are as-fed; DM-basis feed nutrients are not
  converted; requirements/DFI are daily totals with the required semantics/units.
- **Postconditions:** CP percent → `g/kg` as-fed; DE compatible units →
  `Mcal/kg` as-fed; explicit zeros preserved; DFI bounds/requirements copied
  without rounding/clamping; no new ids/timestamps; deeply frozen and independent
  of input nested references; no DM conversion; no solver/objective metadata.
- **Errors:** `QUANTITY_BASIS_NOT_DECLARED` (warning),
  `UNSUPPORTED_QUANTITY_BASIS` (explicit `kgDMPerDay`),
  `MISSING_DM_FOR_NORMALIZATION`, `NORMALIZATION_BASIS_CONFLICT`, plus reused
  Phase 03/05 codes. All are blocking for the normalization result.
- **Dependencies:** `validation/`, `policy.ts`, `normalization/units.ts`,
  `@vetwo/units`/`@vetwo/nutrition-units`, and shared formulation types/errors.
- **Must not do:** DM-convert, support `kgDMPerDay`, round/clamp, zero-fill,
  interpret/execute an objective, build a model, or invoke a solver.
- **Next consumer:** Phase 07 coefficient generation; later Phases 08–11.
- **Test coverage:** `test/formulation/normalization/` (76 tests across 8 files),
  including API, as-fed conversion, basis/DM rules, feed units, real 9×3
  matrices, immutability, diagnostics, and pipeline integration.

## Phase 07 — Nutrient coefficient generation

- **Responsibility:** Generate per-feed CP (`g/kg` as-fed) and DE (`Mcal/kg`
  as-fed) coefficients from the Phase 06 normalized input, preserving source
  normalized values and explicit zeros.
- **Input contract:** `NormalizedFormulationInput` with aligned `feeds`,
  `cpCoefficients`, and `deCoefficients` arrays on `kgAsFedPerDay` / `asFed`.
- **Output contract:** `NutrientCoefficientGenerationResult` with one
  `FeedNutrientCoefficients` per feed, `NutrientCoefficient` values/units/bases,
  source-normalized value/unit/basis, metadata counts, and diagnostics. Failures
  return `feeds: null`.
- **Preconditions:** Phase 06 succeeded; the normalized feed list is non-empty;
  selected item ids are unique; CP/DE arrays match the feed count; units/bases
  are canonical.
- **Postconditions:** One coefficient pair per feed in normalized order; CP is
  `g/kg` and DE is `Mcal/kg` as-fed; explicit zeros are retained; metadata is
  `feedCount = n`, `coefficientCount = 2n`; no input mutation; deterministic.
- **Errors:** Reuses Phase 05/06 codes only (`EMPTY_FEED_LIST`,
  `DUPLICATE_SELECTED_ITEM_ID`, `INCONSISTENT_REQUEST_COMPLETENESS`,
  `INVALID_FEED_NUTRIENT_ANALYSIS`, `INCOMPATIBLE_UNIT_CONVERSION`,
  `NORMALIZATION_BASIS_CONFLICT`, `INVALID_REQUEST_STRUCTURE`,
  `INVALID_SELECTED_ITEM_ID`, `INVALID_SOURCE_FEED_IDENTITY`). All are blocking;
  no new codes were added.
- **Dependencies:** Phase 06 normalization, shared formulation errors/diagnostics.
- **Must not do:** Build an objective/LP, invoke a solver, convert units, DM
  convert, round/clamp, zero-fill missing data, use display names as keys, or
  mutate input.
- **Next consumer:** Phase 08 variable generation; later Phase 10/11 constraint
  construction and model assembly.
- **Test coverage:** `test/formulation/coefficients/coefficients.test.ts` (14
  tests), including canonical coefficients, 12%-DM integration, multi-feed
  identities/totals, explicit zeros, precision, failure modes, purity, determinism,
  provenance, and metadata.

## Phase 08 — Decision variable generation

- **Responsibility:** Create one continuous, non-negative feed-quantity variable
  per selected feed from the Phase 07 coefficient result.
- **Input contract:** Successful `NutrientCoefficientGenerationResult` with
  `quantityBasis: kgAsFedPerDay`.
- **Output contract:** `DecisionVariableGenerationResult` with
  `DecisionVariable[]` (`variableId` `feedQty:<selectedItemId>`, kind
  `feedQuantity`, domain `continuous`, quantity unit `kg/day`, quantity basis
  `kgAsFedPerDay`, lowerBound `0`, upperBound `null`, coefficientSelectedItemId)
  and metadata (`variableCount`, `unboundedUpperCount`). Failures return
  `variables: null`.
- **Preconditions:** Phase 07 succeeded; feeds are non-empty; selected item ids
  are unique; CP/DE units/bases/denominators are canonical.
- **Postconditions:** One variable per feed in coefficient order; IDs are stable
  and unique; upper bound is explicitly unbounded (`null`), not missing; no DFI
  or requirement bounds are copied; no solver metadata; deterministic.
- **Errors:** Reuses Phase 05/06 codes only (`EMPTY_FEED_LIST`,
  `DUPLICATE_SELECTED_ITEM_ID`, `INCONSISTENT_REQUEST_COMPLETENESS`,
  `INCOMPATIBLE_UNIT_CONVERSION`, `NORMALIZATION_BASIS_CONFLICT`,
  `INVALID_REQUEST_STRUCTURE`, `INVALID_SELECTED_ITEM_ID`,
  `INVALID_SOURCE_FEED_IDENTITY`). All are blocking; no new codes.
- **Dependencies:** Phase 07 coefficients, shared formulation errors/diagnostics.
- **Must not do:** Add upper bounds from DFI/requirements, build an objective/LP,
  invoke a solver, emit solver matrices/objective coefficients, mutate input, or
  merge feeds by display name.
- **Next consumer:** Phase 09 DFI constraint construction; later Phase 10/11.
- **Test coverage:** `test/formulation/decisionVariables/decisionVariables.test.ts`
  (15 tests), including single/multiple feeds, stable IDs, reordered inputs,
  duplicate display names, no DFI copying, basis/coefficient failures, empty/
  duplicate IDs, mathematical association, purity, determinism, and no solver
  metadata.

## Phase 09 — Daily Feed Intake constraint construction

- **Responsibility:** Build one aggregate `daily-feed-intake` constraint
  (`dfi-total`) from Phase 08 variables and the normalized DFI lower/upper bounds.
- **Input contract:** `DfiConstraintGenerationInput` with `variables`,
  `dfiLower`, and `dfiUpper` on `kgAsFedPerDay` / `asFed`.
- **Output contract:** `DailyFeedIntakeConstraint` with id `dfi-total`, kind
  `daily-feed-intake`, copied bounds, quantity unit `kg/day`, quantity basis
  `kgAsFedPerDay`, and one coefficient-1 term per variable (variableId,
  selectedItemId); metadata `termCount`/bounds. Failures return `constraint: null`.
- **Preconditions:** Phase 08 succeeded; variables are non-empty with unique IDs;
  DFI bounds are finite, non-negative, `kg/day`, as-fed, and `lower <= upper`.
- **Postconditions:** One term per variable in order with coefficient `1`; DFI
  bounds are copied exactly; variable bounds remain `0`/`null` and are not
  mutated; no solver metadata; deterministic.
- **Errors:** Reuses Phase 03/05/06 codes only, including `EMPTY_FEED_LIST`,
  `INVALID_REQUEST_STRUCTURE`, `DUPLICATE_SELECTED_ITEM_ID`,
  `INCOMPATIBLE_UNIT_CONVERSION`, `NORMALIZATION_BASIS_CONFLICT`,
  `NON_FINITE_NUMERIC_VALUE`, `NEGATIVE_QUANTITY_OR_ANALYSIS`, and
  `DFI_LOWER_GT_UPPER`. All are blocking; no new codes.
- **Dependencies:** Phase 08 variables, Phase 06 DFI bounds, shared formulation
  errors/diagnostics.
- **Must not do:** Build an objective/LP, invoke a solver, convert to DM,
  round/clamp/zero-fill, mutate variables, add per-feed DFI variables, or change
  CP/DE constraints.
- **Next consumer:** Phase 10 CP/DE constraint construction; later Phase 11 model
  assembly.
- **Test coverage:** `test/formulation/dfiConstraint/dfiConstraint.test.ts` (21
  tests), including aggregate construction, term/variable references, equal/zero
  bounds, reversed/non-finite bounds, wrong units/bases, duplicates/missing IDs,
  DFI lower > upper, mathematical evaluation, purity, determinism, no solver
  metadata, and real-pipeline integration.

## Phase 10 — CP/DE nutrient constraint construction (solver-independent)

- **Responsibility:** Build CP and DE daily-total nutrient constraints from the
  Phase 06 normalized input, Phase 07 coefficients, and Phase 08 variables.
- **Input contract:** `NutrientConstraintGenerationInput` (`normalized`,
  `coefficients`, `variables`), with matching counts and ID sets.
- **Output contract:** `cp-daily-total` and `de-daily-total` constraints with
  nullable bounds, `g/day`/`Mcal/day` expression units, dense terms in variable
  order, and provenance. The aggregate is atomic; failures return
  `constraints: null` and all diagnostics.
- **Preconditions:** Phase 05 validation passed (or the input is an already
  validated normalized/coefficient/variable set); basis is `kgAsFedPerDay`;
  requirements use `minimum`/`maximum`; CP is `g/day` and DE is `Mcal/day`.
- **Postconditions:** CP/DE constraints reference the correct variables by
  `selectedItemId`; explicit zero terms are retained; DFI and variable bounds are
  unchanged; no objective/solver metadata is produced.
- **Errors:** unsupported requirement semantics/time basis, missing/invalid
  coefficient/variable sets, unknown/mismatched IDs, missing associations,
  unsupported variable quantity, and basis/identity conflicts. All are blocking
  for the aggregate.
- **Dependencies:** Phase 06 normalization, Phase 07 coefficients, Phase 08
  variables; shared formulation errors/diagnostics.
- **Must not do:** Build an LP/objective, invoke HiGHS/GLPK, convert to DM, change
  variable bounds or the Phase 09 DFI constraint, mutate inputs, or fabricate
  range/target/equality bounds.
- **Next consumer:** Phase 11 optimization model (structural assembly implemented;
  BLOCKED on Q7 for the executable objective).
- **Test coverage:** `test/formulation/nutrientConstraints/` (81 tests), including
  real 500 kg integration and the Phase 09 DFI regression.

## Phase 11 — Objective and solver-independent model assembly

- **Responsibility:** Merge validated Phase 08 variables, Phase 09 DFI, and Phase
  10 CP/DE constraints with an explicit objective into one deterministic,
  immutable, solver-independent model.
- **Input contract:** `ModelAssemblyInput` (`variables`, `dfi`, `nutrients`,
  `objective`); upstream results must be successful, non-empty, and free of
  blocking diagnostics.
- **Output contract:** `FormulationModel` with variables in upstream order, fixed
  `[dfi-total, cp-daily-total, de-daily-total]` constraints, an explicit
  `LinearObjective` (feasibility-only zero-term `minimize`/`none`, or cost with an
  explicit contract), and `ModelMetadata`; or a structured failure with
  `model: null`/`metadata: null` and all diagnostics.
- **Preconditions:** Phase 05–10 components valid; canonical
  `kgAsFedPerDay` basis; objective policy explicit — feasibility-only requires
  `approved: true` and a non-empty `approvalSource`, cost requires a contract with
  currency/basis/direction/one finite price term per variable. Q7/D6 remain
  undecided, so the phase is BLOCKED for an executable production objective.
- **Postconditions:** Deterministic ordering and immutable deep-cloned model; no
  solver indices/matrix/solution values; no feasibility/optimality claim; no DM
  conversion; no partial model.
- **Errors:** Missing/blocked upstream components, duplicate/unknown IDs, invalid
  bounds, identity/basis/unit/nutrient mismatches, missing/undecided objective,
  missing cost contract, non-finite/invalid objective coefficients, and currency/
  basis incompatibilities; all blocking. See `validation-and-errors.md`.
- **Dependencies:** Phase 06–10; shared formulation errors/diagnostics;
  `calc/formulation/model/`.
- **Must not do:** Invoke HiGHS/GLPK/solver; build solver-specific matrices;
  produce solution values; select a default objective; invent price/currency/
  conversion/missing-price policy; convert to DM; implement Phase 12 solver
  execution; mutate inputs. Phase 12 pre-solve validation is complete and separate.
- **Next consumer:** Phase 12 global pre-solve validation is COMPLETE
  (`validateFormulationModel`; infeasibility-only proofs and objective
  boundedness analysis, no solver/solution). Phase 12 does not require Q7 for
  structural/feasibility analysis. A solver adapter remains unauthorized and
  not implemented.
- **Test coverage:** `test/formulation/model/` (41 tests), including structural
  assembly, reordered inputs, immutability/determinism, failure atomicity, the
  objective gate, cost-contract validation, and real 500 kg integration.

## Step 9 — Solver adapter (Phase 13 implemented)

- **Responsibility:** Validate the model with the Phase 12 gate; translate it to
  a neutral solver input and HiGHS `ModelData`; execute HiGHS through the
  persistent API; map statuses; extract/verify a primal; separate a candidate
  from an accepted verified optimal solution; and return a fully diagnostic
  result.
- **Input contract:** Phase 11 `FormulationModel` (variables, fixed
  `[dfi-total, cp-daily-total, de-daily-total]` constraints, explicit
  objective, metadata). The public entry point is `solveFormulationModel(model,
options?, backend?)` from `calc/formulation/index.ts` / the existing
  `"./formulation"` subpath; there is no new public subpath. The legacy
  `OptimizationModelHandoff`/`Solver.types.ts` path is not used. A deep-frozen
  snapshot is validated and executed; the original model is not mutated/frozen.
- **Output contract:** `SolverResult` with `ok`, `outcome`
  (`optimal`/`infeasible`/`unbounded`/`infeasibleOrUnbounded`/`limitReached`/
  `interrupted`/`unknown`/`verificationFailed`/`gateFailed`/
  `translationFailed`/`backendUnavailable`/`malformedResult`/`error`),
  `accepted` (only a verified optimal solution), `candidate` (unverified primal
  when safely mappable), `model`, internal `validation`, `diagnostics`,
  `backend` (`id`/`version`), normalized `options`, and `failureStage`. `ok` is
  true only for an accepted optimal solution; definitive negative outcomes still
  return `ok: false`.
- **Preconditions:** Model assembled; Phase 12 `validateFormulationModel()`
  passes (no blocking diagnostics; unknown feasibility remains success). Q7/D6
  remain undecided, so production default execution is blocked; explicit
  feasibility approvals or explicit test-only cost contracts make a validated
  model executable for verification/test-only execution, but Phase 13 does not
  choose or default a production objective.
- **Postconditions:** Solver statuses mapped to domain outcomes; candidate/accepted
  separation; full verification evidence; validated snapshot/result/result
  immutability; no solver metadata, generated IDs, timestamps, solution values
  in the model, zero-fill, or relaxation. No feasibility/optimality claim beyond
  the verified optimal result; Phase 12 proves infeasibility only.
- **Errors:** `SOLVER_INVALID_OPTIONS` (error/options), `SOLVER_TRANSLATION_FAILED`
  (translation), `SOLVER_BACKEND_UNAVAILABLE` (backend exception/error status),
  `SOLVER_RESULT_MALFORMED` (not set/empty/malformed primal/objective), and
  `SOLVER_VERIFICATION_FAILED` (verification failure). Phase 12 codes
  (`MODEL_INFEASIBLE_PROVEN`, structural model errors) gate execution before the
  backend. `SOLVER_GATE_NOT_READY` and `SOLVER_STATUS_UNSUPPORTED` are registered
  taxonomy entries not emitted by the current path.
- **Dependencies:** `calc/formulation/solver/` plus the existing `highs`
  dependency (range updated to `^1.16.1` for its persistent API; no new
  dependency); Phase 12 validation and Phase 11 model are the current
  representation.
- **Must not do:** Choose/default an objective policy; resolve Q7/D6; execute a
  production default without authorization; calculate requirements, classify
  feeds, invent constraints, convert units/DM, zero-fill, relax tolerances,
  mutate/freeze the input, accept unverified solutions, or build/retain solver
  matrices/solver metadata in the model. Legacy solver/engine code is not
  reused, imported, wrapped, or executed.
- **Next consumer:** Phase 14 is COMPLETE for solver-independent reconstruction:
  it consumes the verified result for feed quantities, CP/DE/cost contributions,
  as-fed/DM output, objective reconstruction, and independent verification.
  Presentation or later DM-basis work requires separate plans; production default
  execution remains blocked on Q7/D6.
- **Test coverage:** 41 targeted tests across
  `test/formulation/solver/` — translation/CSC/IDs, verification edge cases,
  fake-backend gate/status/verification/lifecycle/option/exception tests, and
  real HiGHS 500 kg feasibility + test-only cost/determinism/no-metadata
  integration. Full formulation suite 846/846 (67 files) after Phase 15; full core 1893 passed
  with the same 5 pre-existing legacy suite failures. Phase 14 adds 34 tests
  across 7 files in `test/formulation/resultReconstruction/`.

## Step 10 — Solution reconstruction and verification (Phase 14 implemented)

- **Responsibility:** Map a verified Phase 13 solver result back to feed quantities; compute CP/DE/cost contributions from original model coefficients; reconstruct objectives; verify bounds, all constraints, totals, objective/cost, and DM conversions; and return one atomic accepted or diagnostic result.
- **Input contract:** `SolverResult` (accepted optimal primal + model snapshot) plus `ReconstructionContext` (optional pre-solve model, expected fingerprint, Phase 04 request, optional Phase 06 normalized snapshot, output basis, explicit numerical policy, optional tolerance-reuse opt-in). Public API: `reconstructSolverResult(result, context)` and `computeModelFingerprint(model)` from `calc/formulation/index.ts` / the existing `"./formulation"` subpath.
- **Output contract:** `ReconstructionResult` with status (`accepted`, `rejected_invalid_input`, `rejected_policy_violation`, `unavailable_non_eligible_result`, `inconclusive_missing_verification`), ingredients/totals/objective only when accepted, verification checks/residuals, diagnostics/warnings, fingerprint/model identity, and solver outcome. Failure results have `ingredients: null` and `totals: null`.
- **Preconditions:** The solver result is an eligible accepted optimal solution; a validated model is available (pre-solve or result snapshot); the numerical policy is valid and supplied for acceptance (or tolerance reuse is explicitly approved); DM output has usable DM for every selected feed when that basis is requested.
- **Postconditions:** Accepted results are deeply frozen/deterministic, preserve precision, do not mutate inputs, and include explicit `Missing` for optional unavailable DM. Failure results contain no fabricated zero rows/partial totals. No solver rerun, relaxation, rounding/clamping, or objective-policy decision.
- **Errors:** New fatal/error codes `MODEL_IDENTITY_UNAVAILABLE`, `RECONSTRUCTION_CONSTRAINT_VIOLATION`, `RECONSTRUCTION_OBJECTIVE_MISMATCH`, `RECONSTRUCTION_POLICY_VIOLATION`, `RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE`, `RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED`, and `RECONSTRUCTION_RESULT_UNAVAILABLE`; all are in `BLOCKING_CODES`. Reused Phase 12/13 structural codes may appear for invalid model/input/mapping.
- **Dependencies:** `calc/formulation/resultReconstruction/` plus the existing Phase 11 model and Phase 13 solver result contracts. No new package/subpath/dependency.
- **Must not do:** Rerun the solver; choose/default an objective or resolve Q7/D6; independently recompute CP/DE from raw feed analyses; fabricate rows/totals on failure; zero-fill/default/round/clamp/relax; accept unverified solutions; mutate/freeze inputs; build a DM-basis solver model; or perform presentation. Legacy formulation/solver code is not reused.
- **Next consumer:** Phase 15 is COMPLETE for the shared presentation model; it consumes the Phase 14 result and adds no solver/calculation behavior. Phase 16 is COMPLETE for verification-only end-to-end coverage using the real pipeline and the shared presentation model; it adds no production CLI/web/PDF renderer and does not choose/default a production objective. Production default execution remains blocked on Q7/D6; Phase 11 remains BLOCKED for an executable production objective.
- **Test coverage:** 34 new tests across 7 files in `test/formulation/resultReconstruction/` (API, mapping, quantities/DM, objective/cost, verification/corruption, immutability/real integration, corrupted/incomplete models). Full formulation 846/846 (67 files) after Phase 15; full core 1893 passed with the same 5 pre-existing legacy suite failures. Targeted formulation build succeeds (ESM 577.72 KB / CJS 582.22 KB / DTS 106.77 KB, ESM+CJS+DTS); new-file typecheck/test:types clean; workflow audit PASS (0/0/0); `data:check`/`data:validate` PASS; Prettier clean; `git diff --check` clean. Bazel //packages/core:vitest PASS for build and runs 1893/1893 tests across 91 files; the target exits 1 only for the same 5 pre-existing legacy missing-module suites (`calc/speciesData`, legacy `calc/engine`, `calc/solver`, `calc/validation/business-input`, and their feed/pipeline entry points).

## Step 11 — Shared formulation presentation model (Phase 15 implemented)

- **Responsibility:** Build one deterministic, pure presentation model from the canonical Phase 14 `ReconstructionResult` for CLI, web, and PDF consumption. It preserves raw values and display text, stable identities, explicit missing/partial states, constraint review, objective/cost semantics, and table-free failure presentations.
- **Input contract:** `ReconstructionResult` (Phase 14) plus optional `PresentationOptions` (`format`, `includeObjective`, `model`). Public API: `buildFormulationPresentation(outcome, options?)` from `calc/formulation/index.ts` / the existing `"./formulation"` subpath. `PresentationFormatPolicy` makes locale, rounding, currency display, unavailable text, zero-row/identifier/diagnostic/constraint/objective visibility, verification-status display, and residual display explicit.
- **Output contract:** `FormulationPresentation`, a discriminated union. `kind: "formulation"` contains ingredients, totals/DFI/cost, a least-cost or feasibility-only objective summary, constraint review, verification, diagnostics/warnings, and metadata. `kind: "failure"` contains status, `FailureReason`, summary, solver outcome, optional fingerprint/model identity, partial verification, related constraint IDs, diagnostics/warnings, and metadata; it has no ingredient or total tables.
- **Preconditions:** A Phase 14 reconstruction outcome is available. Acceptance is already established by Phase 14 (verified model identity, eligible accepted optimal result, explicit numerical policy or approved tolerance reuse, and passing checks). Optional original model metadata enables complete CP/DE bounds/policies; without it, DFI/CP/DE entries are derived and CP/DE bounds are explicitly unavailable.
- **Postconditions:** The builder is pure/deterministic, does not mutate the reconstruction outcome, preserves raw precision separately from display text, derives totals from canonical totals, preserves zero-quantity rows unless the display policy hides them, and never defaults, zero-fills, rounds scientifically, rounds/clamps in the model, reruns the solver, recalculates nutrients, converts units/DM, chooses an objective, or fabricates failure data. Accepted presentations include raw/display values, units/bases, constraint review with residuals/status/tolerance/policy reference, and explicit missing fields. Failure presentations have no normal ingredient/total tables, no zero totals, and no unsupported infeasibility or responsible-constraint claims.
- **Errors:** No new error codes. The builder consumes Phase 14 diagnostics/warnings and uses `INVALID_MODEL_INPUT` only for malformed presentation input. Failure reasons are derived from Phase 14 status/solver outcome/diagnostic codes; missing numerical policy, model mismatch, timeout/limit, interruption, solver/backend error, malformed payload, numerical verification failure, and inconclusive/unsupported outcomes remain distinct. Non-accepted results never produce ingredient/total tables.
- **Dependencies:** `calc/formulation/presentation/` plus existing Phase 14 result reconstruction and optional Phase 11 model types. No new package/subpath/runtime dependency.
- **Must not do:** Perform presentation before a Phase 14 outcome; rerun the solver; choose/default an objective or resolve Q7/D6; recalculate CP/DE or nutrients; convert units/DM; invent constraints/values; mutate/freeze inputs; add solver metadata/generated IDs/timestamps; or build a DM-basis solver model. Legacy formulation/solver code is not reused.
- **Next consumer:** Future CLI/web/PDF renderers consume only `FormulationPresentation`; lightweight plain-text/HTML adapters demonstrate the contract. Phase 16 is COMPLETE for verification-only end-to-end coverage using the real pipeline and the shared presentation model; it adds no production CLI/web/PDF renderer and does not choose/default a production objective. Production default execution remains blocked on Q7/D6; Phase 11 remains BLOCKED for an executable production objective.
- **Test coverage:** New `presentation.test.ts` (14 tests) and `presentation-consumers.test.ts` (2 tests) cover accepted/multi/zero rows, raw/display and locale/rounding, missing DM/cost, feasibility vs least-cost, objective omission, determinism/immutability, derived and model-backed constraint review, all major failure classes without tables, invalid input, and shared consumer outputs. Full formulation suite 846/846 (67 files); Phase 14 targeted 34/34; full core/Bazel remains subject to the same 5 pre-existing legacy missing-module suite exits. `workflow:audit` PASS (0/0/0); `data:check` PASS; Prettier clean on new files. Full package build remains blocked only by pre-existing missing legacy modules.

## Phase 16 — Verification-only end-to-end verification (Phase 16 implemented)

- **Status:** COMPLETE — GO for verification-only. The real formulation pipeline was verified from request assembly through presentation using real stage functions, synthetic hand-calculated fixtures, the real 500 kg horse scenario with real HiGHS, negative/infeasible/corrupted cases, DM/as-fed boundary behavior, presentation consistency, and legacy isolation. Phase 11 remains BLOCKED on Q7/D6 for an executable production objective; production default execution remains blocked. No production source, formula, data, public API, or scientific calculation was changed.
- **Coverage:** 7 E2E test files / 27 tests under `packages/core/test/formulation/e2e/`, plus `e2e-helpers.ts` chaining the real stages. Synthetic unique CP-limited/DE-limited/ambiguous optima, DFI lower/upper boundaries, real 500 kg horse solve, as-fed/DM basis behavior, negative/infeasible/corrupted results, presentation consistency, and legacy isolation (runtime mocks plus a transitive TypeScript dependency-graph BFS, madge-compatible) are covered.
- **Verification:** `test/formulation/e2e` 7/7 files and 27/27 tests pass; full formulation 74/74 files and 873/873 tests pass; full core Vitest 100/105 files and 1937/1937 tests pass with the same 5 pre-existing legacy missing-module suites; `workflow:audit` PASS 0/0/0; `data:check`/`data:validate` PASS; Prettier clean on E2E files. Bazel build PASS; Bazel test 100/105 files and 1937/1937 tests pass with the same 5 pre-existing legacy missing-module suites; targeted formulation build ESM `604.07 KB` / CJS `608.71 KB` / DTS `114.98 KB`. Full typecheck/build still report only pre-existing legacy missing-module errors.
- **Limits:** no production objective/execution (Q7/D6 pending); no production CLI/web/PDF renderer; no DM conversion (as-fed canonical, explicit DM basis rejected, missing DM not defaulted); no Phase 11 completion; full core/build clean summaries are blocked by pre-existing legacy missing modules.
