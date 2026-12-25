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

## Step 4 — Formulation request assembly

- **Responsibility:** Assemble the raw formulation input from horse context,
  selected feeds, and analyses.
- **Input contract:** Horse reference, selected feeds, analyses, optional
  settings, source ids.
- **Output contract:** `RawFormulationRequest` (unvalidated, unnormalized).
- **Preconditions:** Steps 1–3 outputs available.
- **Postconditions:** Stable feed identifiers preserved; source ids recorded
  for traceability.
- **Errors:** `EMPTY_FEED_LIST`, `UNKNOWN_FEED_ID`, `DUPLICATE_FEED_ID`.
- **Dependencies:** Outputs of steps 1–3.
- **Must not do:** Validate or normalize; perform calculations.
- **Next consumer:** Input validation.
- **Planned test coverage:** `contract-types.test.ts` (valid horse request
  shape, required CP/DE fields, raw vs normalized distinction).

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
