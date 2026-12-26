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
- **Next consumer:** Phase 11 optimization model (not implemented; requires Q7 and
  explicit authorization).
- **Test coverage:** `test/formulation/nutrientConstraints/` (81 tests), including
  real 500 kg integration and the Phase 09 DFI regression.

## Step 8 — Optimization model

- **Responsibility:** Solver-independent mathematical representation.
- **Input contract:** `OptimizationModelHandoff`.
- **Output contract:** Existing `Solver.types.ts` model representation
  (variables, bounds, constraints, objective).
- **Preconditions:** Handoff complete.
- **Postconditions:** No solver-specific knowledge in the model.
- **Dependencies:** `calc/types/Solver.types.ts`.
- **Must not do:** Invoke HiGHS/GLPK/solver; know animal physiology.
- **Next consumer:** Solver adapter.
- **Planned test coverage:** None in Phase 01 (model not built here).

## Step 9 — Solver adapter

- **Responsibility:** Translate model to solver input; call solver; translate
  status/values to typed result; report diagnostics.
- **Input contract:** Optimization model.
- **Output contract:** `SolverResultHandoff` with `SolverStatus`
  (optimal/feasibleNotOptimal/infeasible/unbounded/interrupted/solverError/
  invalidOutput), variable values, diagnostics, mapping gaps.
- **Preconditions:** Model assembled; solver configured.
- **Postconditions:** Solver statuses mapped to domain distinctions; mapping
  gaps documented where adapter doesn't support a status.
- **Errors:** `UNSUPPORTED_CAPABILITY` for statuses/fields not supported by
  adapter.
- **Dependencies:** `calc/solver/` + `highs` (referenced, not invoked).
- **Must not do:** Calculate requirements, classify feeds, invent constraints.
- **Next consumer:** Verified result construction.
- **Planned test coverage:** None in Phase 01 (solver not invoked).

## Step 10 — Solution reconstruction and verification

- **Responsibility:** Map solver variable values back to feed quantities;
  compute nutrient totals; verify against requirements.
- **Input contract:** `SolverResultHandoff` + `NormalizedFormulationInput`.
- **Output contract:** `FormulationResult` (`FormulationSuccess` or
  `FormulationFailure`).
- **Preconditions:** Solver result available.
- **Postconditions:** Failure results contain no fabricated zero-valued rows.
- **Errors:** Solver-error propagation; verification failures as warnings.
- **Dependencies:** None new in Phase 01.
- **Must not do:** Independently recompute nutrients; fabricate rows on
  failure.
- **Next consumer:** Presentation model.
- **Planned test coverage:** Contract representation tests.

## Step 11 — Formulation table presentation model

- **Responsibility:** Table-oriented presentation of verified results.
- **Input contract:** `FormulationResult` (verified).
- **Output contract:** `PresentationModel` (rows, totals, DFI range, requirement
  comparisons, status, warnings).
- **Preconditions:** Verified formulation result.
- **Postconditions:** Consumes verified results; does not alter the solution.
- **Dependencies:** None new in Phase 01.
- **Must not do:** Reimplement nutrient calculations; implement rendering or
  formatting logic.
- **Next consumer:** UI/PDF rendering (future phase).
- **Planned test coverage:** Contract representation tests.
