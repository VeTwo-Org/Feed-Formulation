# Formulation Engine — Contracts

Each pipeline contract below documents its fields, rationale, and what it must
NOT do. Types live in `packages/core/calc/formulation/types.ts`.

## 6.1 — HorseReference

Identifies the resolved animal context for formulation.

| Field      | Type      | Rationale                                         |
| ---------- | --------- | ------------------------------------------------- |
| `species`  | `"horse"` | Literal, species-scoped domain (Phase 01).        |
| `statusId` | `string`  | Resolved animal status id (e.g. `adult_average`). |
| `weightKg` | `number`  | Body weight used for requirement lookup.          |
| `source`   | `string?` | Provenance of the animal context.                 |

Must NOT resolve animal status itself; consumes an already-resolved context.

## 6.2 — FeedReference

Stable identification of a feed, never array index or display name alone.

| Field            | Type      | Rationale                                                           |
| ---------------- | --------- | ------------------------------------------------------------------- |
| `feedId`         | `string`  | Canonical lowercase snake_case id.                                  |
| `displayName`    | `string?` | Human-readable, informational only, never a lookup key.             |
| `speciesScope`   | `string`  | Catalog scope (`horse`, `shared`, …).                               |
| `classification` | `string`  | Source classification (`roughage`, `energy`, `protein`, `mineral`). |
| `sourceRef`      | `string?` | Provenance.                                                         |

Must NOT infer classification from feed name; must NOT use `displayName` as a lookup key.

## 6.3 — NutrientAnalysis

Presence model: missing data is explicit, never silently zero.

| Form                                      | Meaning                                  |
| ----------------------------------------- | ---------------------------------------- |
| `{ kind: "present", value, unit, basis }` | A numeric analysis value.                |
| `{ kind: "missing" }`                     | Absent; must NOT be interpreted as zero. |
| `{ kind: "notAvailable" }`                | Not applicable for this context.         |

Unit/basis preserved exactly as declared by source. CP and DE may carry different
units/bases and are never assumed interchangeable.

## 6.4 — DryMatterInfo

Dry matter information preserving original unit/basis.

| Field    | Type              |
| -------- | ----------------- |
| `value`  | `number`          |
| `unit`   | `string`          |
| `basis`  | `"asFed" \| "DM"` |
| `source` | `string?`         |

Optional because source may omit dry matter; absence blocks DM-basis conversion,
it does not default to a value.

## 6.5 — FeedAnalysis

Analysis of a single feed, original units/bases preserved.

| Field       | Type                       |
| ----------- | -------------------------- |
| `feedId`    | `string`                   |
| `cp`        | `NutrientAnalysis<number>` |
| `de`        | `NutrientAnalysis<number>` |
| `dryMatter` | `DryMatterInfo?`           |
| `source`    | `string?`                  |

Must NOT treat missing CP/DE as zero; must not assume CP and DE share unit/basis.

## 6.6 — Requirement

A single nutrient requirement with unit, basis, semantics.

| Field       | Type                   | Rationale                                      |
| ----------- | ---------------------- | ---------------------------------------------- |
| `semantics` | `RequirementSemantics` | `minimum` \| `maximum` \| `range` \| `target`. |
| `value`     | `number`               | The required value.                            |
| `unit`      | `string`               | Unit symbol (e.g. `g/day`, `Mcal/day`).        |
| `basis`     | `"asFed" \| "DM"?`     | When specified by source.                      |
| `source`    | `string?`              | Provenance to the requirement API.             |

Must NOT convert `target` to `minimum`/`equality` without an explicit policy
decision.

## 6.7 — HorseRequirementSnapshot

Horse CP, DE, and DFI requirement snapshot. Phase 01 fields are preserved; CP/DE/DFI bounds are `Requirement<number>` when available and the explicit `Missing` sentinel otherwise (never zero).

| Field          | Type                                               | Rationale                                          |
| -------------- | -------------------------------------------------- | -------------------------------------------------- |
| `horse`        | `HorseReference`                                   | Resolved animal context.                           |
| `cp`           | `Requirement<number> \| Missing`                   | CP daily total when available.                     |
| `de`           | `Requirement<number> \| Missing`                   | DE daily total when available.                     |
| `dfiLower`     | `Requirement<number> \| Missing`                   | DFI lower bound (kg/day as-fed) when available.    |
| `dfiUpper`     | `Requirement<number> \| Missing`                   | DFI upper bound (kg/day as-fed) when available.    |
| `source`       | `string?`                                          | Overall provenance.                                |
| `state`        | `RequirementsAdapterState?` (Phase 03)             | Adapter result state; absent for legacy snapshots. |
| `diagnostics`  | `ReadonlyArray<FormulationErrorEntry>?` (Phase 03) | Structured diagnostics.                            |
| `observations` | `HorseRequirementsObservations?` (Phase 03)        | Extracted CP/DE/DFI observations.                  |

Traces back to `nutrientRequirement()` and `dailyFeedIntake()`. Missing bounds must not be replaced with zero or inferred.

## 6.18 — RequirementObservation (Phase 03)

Observation of a selected CP/DE entry, preserving the original daily total and the resolver-reported normalized value.

| Field                            | Type                                   | Rationale                                                            |
| -------------------------------- | -------------------------------------- | -------------------------------------------------------------------- |
| `nutrientKey`                    | `"cp" \| "de"`                         | Nutrient identity.                                                   |
| `semantics`                      | `RequirementSemantics \| "unresolved"` | Declared/synthetic semantics; unresolved never usable.               |
| `value` / `unit`                 | `number` / `string`                    | Original daily total (e.g. `630`, `g/day`).                          |
| `reportedValue` / `reportedUnit` | `number` / `string`                    | Resolver-reported value/unit (may be normalized, e.g. `0.63`, `kg`). |
| `sourceValue` / `sourceUnit`     | `number?` / `string?`                  | Source value/unit before reporting normalization (e.g. `630`, `g`).  |
| `normalization`                  | `string?`                              | Provenance/normalization explanation (no recomputation).             |
| `basis`                          | `"asFed" \| "DM"?`                     | Optional reporting basis; undefined in real data.                    |
| `timeBasis`                      | `"dailyTotal" \| "unknown"`            | Daily total vs unresolved.                                           |
| `semanticEvidence`               | `string?`                              | Why semantics were chosen (Q2 or synthetic override).                |
| `identity`                       | `NutrientKey?`                         | Resolver identity when available.                                    |
| `source`                         | `string?`                              | Upstream call/source provenance.                                     |
| `diagnostics`                    | `ReadonlyArray<FormulationErrorEntry>` | Observation-level diagnostics.                                       |

Must not treat a normalized value as the original daily total; must not guess timeBasis/semantics.

## 6.19 — DfiObservation (Phase 03)

Observation of the horse daily feed intake bounds.

| Field                   | Type                                   | Rationale                                        |
| ----------------------- | -------------------------------------- | ------------------------------------------------ |
| `species`               | `"horse"`                              | Species scope.                                   |
| `statusId` / `weightKg` | `string` / `number`                    | Resolved context used.                           |
| `consumptionRange`      | `{ lowEnd; highEnd; unit: "%" }`       | Original percent body-weight range, unconverted. |
| `dailyFeedIntake`       | `{ lowEnd; highEnd; unit: "kg/day" }`  | As-fed daily intake bounds.                      |
| `basis`                 | `"asFed" \| "DM" \| "unresolved"`      | Measurement basis of the kg/day bounds.          |
| `basisEvidence`         | `string?`                              | Q1 evidence (no DM conversion).                  |
| `source`                | `string?`                              | Upstream call provenance.                        |
| `diagnostics`           | `ReadonlyArray<FormulationErrorEntry>` | Observation-level diagnostics.                   |

Must not relabel as kg DM/day, round/clamp, or convert independently.

## 6.20 — HorseRequirementsAdapterResult (Phase 03)

Discriminated adapter result.

| State      | Meaning                                                                   | Required fields                                                               |
| ---------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `complete` | CP, DE, and both DFI bounds obtained and valid; usable.                   | `state`, `horse`, `snapshot`, `observations`, `diagnostics` (empty blocking). |
| `partial`  | Some observations preserved but a blocking diagnostic exists; not usable. | `state`, `horse`, `snapshot`, `observations`, `diagnostics`.                  |
| `failed`   | No usable observations; no snapshot.                                      | `state`, `observations`, `diagnostics`; `horse?`/`snapshot?` optional.        |

`partial`/`failed` must not be treated as complete/usable by downstream consumers.

## 6.21 — Adapter inputs/options and pure helpers (Phase 03)

- `HorseRequirementsAdapterInput`: `{ statusResult: AnimalStatusResultSuccess; weightKg: number }`.
- `HorseStatusInput`: raw horse status fields + `species: "horse"`, `season`, `weightKg` (one-shot wrapper resolves once).
- `HorseRequirementsAdapterOptions`: `provider?`, `nutrientRequirementFn?`, `dailyFeedIntakeFn?`, `traceContext?`, `syntheticSemanticsOverride?` (test-only).
- Pure helpers: `adaptRequirements`, `adaptRequirementEntry`, `adaptDfi`, `selectRequirement`, `classifyRequirement`, `validateDfiBounds`, plus `createDiagnostic` internals.

Must not re-resolve status in the default path; must not infer non-minimum semantics for real data; must not normalize/LP/solve.

## 6.8 — RawFormulationRequest

Assembled, unvalidated, unnormalized input.

| Field           | Type                           |
| --------------- | ------------------------------ |
| `horse`         | `HorseReference`               |
| `selectedFeeds` | `ReadonlyArray<FeedReference>` |
| `analyses`      | `ReadonlyArray<FeedAnalysis>`  |
| `settings`      | `FormulationSettings?`         |
| `sourceIds`     | `ReadonlyArray<string>?`       |

Must NOT validate, normalize, or calculate.

## 6.9 — ValidatedFormulationInput

Branded input guaranteeing structural/domain checks passed.

| Field                              | Type                            |
| ---------------------------------- | ------------------------------- |
| `__validatedFormulationInputBrand` | `unique symbol` (never)         |
| `horse`                            | `HorseReference`                |
| `selectedFeeds`                    | `ReadonlyArray<FeedReference>`  |
| `analyses`                         | `ReadonlyArray<FeedAnalysis>`   |
| `settings`                         | `Required<FormulationSettings>` |
| `sourceIds`                        | `ReadonlyArray<string>`         |

The brand distinguishes validated input from raw input at the type level.

## 6.10 — NormalizedFormulationInput (Phase 06)

Single canonical quantity basis: `kg/day as-fed`; traceable to originals.

| Field            | Type                                                          |
| ---------------- | ------------------------------------------------------------- |
| `horse`          | `HorseReference`                                              |
| `quantityBasis`  | `"kgAsFedPerDay"`                                             |
| `feeds`          | `{ itemId, feedId, displayName? }[]` in request order         |
| `cpCoefficients` | `NormalizedCPCoefficient[]` (`g/kg as-fed`, basis `asFed`)    |
| `deCoefficients` | `NormalizedDECoefficient[]` (`Mcal/kg as-fed`, basis `asFed`) |
| `dfiLower`       | `NormalizedDFIBound` (`kg/day as-fed`, minimum)               |
| `dfiUpper`       | `NormalizedDFIBound` (`kg/day as-fed`, maximum)               |
| `cpRequirement`  | `Requirement<number>` (`g/day`, minimum)                      |
| `deRequirement`  | `Requirement<number>` (`Mcal/day`, minimum)                   |
| `traceability`   | `NormalizationTraceability[]`                                 |

CP percent is converted to `g/kg as-fed` via `@vetwo/units` (no hard-coded
factor); DE passes through compatible units; DFI bounds and daily-total
requirements copy snapshot values exactly, with no rounding/clamping.

## 6.11 — OptimizationModelHandoff

Mapping normalized data to solver-independent model.

| Field                  | Type                                                  |
| ---------------------- | ----------------------------------------------------- |
| `feedToVariable`       | `FeedVariableMapping[]`                               |
| `constraintReferences` | `ConstraintReference[]`                               |
| `nutrientIdentifiers`  | `{ nutrientKey, unit, basis? }[]`                     |
| `units`                | variable/coefficient/requirement units                |
| `bounds`               | dfiLower/dfiUpper/cpRequirement/deRequirement numbers |
| `objectivePolicy`      | `"feasibility" \| "cost"`                             |
| `provenance`           | `ValueTraceability[]`                                 |

Must NOT build the LP model, invoke a solver, or know animal physiology.

## 6.12 — SolverResultHandoff

Distinguishes solver outcomes the domain cares about.

| Field            | Type                                                                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `status`         | `SolverStatus` (`optimal` \| `feasibleNotOptimal` \| `infeasible` \| `unbounded` \| `interrupted` \| `solverError` \| `invalidOutput`) |
| `variableValues` | `ReadonlyMap<string, number>?`                                                                                                         |
| `objectiveValue` | `number?`                                                                                                                              |
| `diagnostics`    | `{ code, message, severity }[]`                                                                                                        |
| `mappingGaps`    | `string[]`                                                                                                                             |

Must NOT calculate requirements, classify feeds, or invent constraints.

## 6.13 — FormulationResult

Verified result (`FormulationSuccess`) or failure (`FormulationFailure`).

Failure results must contain no fabricated zero-valued rows (`rows: never`).

## 6.14 — PresentationModel

Table-oriented presentation model consuming verified results only.

Must NOT reimplement nutrient calculations; no rendering/formatting logic.

## 6.15 — ClassifiedFeedRecord (Phase 02)

A classified feed record with identity, provenance, classification, and nutrient source descriptors preserved from source data.

| Field            | Type                       | Rationale                                                                                                         |
| ---------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `identity`       | `FeedRecordIdentity`       | Stable feed identification + provenance (feedId, displayName, speciesScope, sourceDataset, sourceRef).            |
| `classification` | `FeedClassificationResult` | Discriminated status: `known` \| `unknown` \| `missing` \| `conflicting`; never inferred from feed name.          |
| `cp`             | `NutrientSourceDescriptor` | CP source: status, value?, unit (`%`), basis (`asFed`), fieldPath (`cp`), source (`data/horse/feeds.json`).       |
| `de`             | `NutrientSourceDescriptor` | DE source: status, value?, unit (`Mcal/kg`), basis (`asFed`), fieldPath (`de`), source (`data/horse/feeds.json`). |
| `dryMatter`      | `NutrientSourceDescriptor` | DM source: status, value?, unit (`%`), basis (`asFed`), fieldPath (`dm`), source (`data/horse/feeds.json`).       |
| `inputUnmutated` | `boolean`                  | Guarantee that input record was not modified.                                                                     |

Must NOT convert units, normalize to DM basis, or replace missing values with zero.

## 6.16 — ClassifiedFeedCatalogResult (Phase 02)

Catalog-level classification result accounting for every input feed exactly once.

| Field             | Type                                    |
| ----------------- | --------------------------------------- |
| `classified`      | `ReadonlyArray<ClassifiedFeedRecord>`   |
| `diagnostics`     | `{ feedId, code, message, severity }[]` |
| `inputCount`      | `number`                                |
| `classifiedCount` | `number`                                |

Invariant: `inputCount === classifiedCount`.

## 6.17 — NutrientSourceDescriptor (Phase 02)

Descriptor of a single nutrient source value read from a feed record.

| Field        | Type                                                                  |
| ------------ | --------------------------------------------------------------------- |
| `status`     | `"present" \| "missing" \| "invalid" \| "ambiguous"`                  |
| `value`      | `number?` (present when status is `present`)                          |
| `unit`       | `string?` (original unit symbol from source)                          |
| `basis`      | `("asFed" \| "DM")?` (measurement basis)                              |
| `fieldPath`  | `string` (source field name: `cp`, `de`, `dm`)                        |
| `source`     | `string` (source dataset or package)                                  |
| `diagnostic` | `{ code, message, severity }?` (present when status is not `present`) |

Zero values are `present`, not missing or invalid.

## 6.22 — FormulationRequestIdentity (Phase 04)

Caller-supplied identity; the assembler never generates ids, timestamps, or
random values.

| Field           | Type      | Rationale                                                            |
| --------------- | --------- | -------------------------------------------------------------------- |
| `id`            | `string`  | Stable caller-supplied request id; non-empty, no control characters. |
| `schemaVersion` | `string`  | Contract schema version; must equal `"1.0"`.                         |
| `correlationId` | `string?` | Optional caller correlation/reference metadata, copied verbatim.     |

`FORMULATION_REQUEST_SCHEMA_VERSION` is `"1.0"`. A missing/invalid id, unsupported
schema version, or control characters in `id` are fatal assembly errors. Identity
is preserved in the request; no generated or index-based ids are introduced.

## 6.23 — FormulationSelectedFeed (Phase 04)

One explicit selected feed: a caller-chosen item id plus the authoritative
Phase 02 classified source record.

| Field    | Type                   | Rationale                                                                          |
| -------- | ---------------------- | ---------------------------------------------------------------------------------- |
| `itemId` | `string`               | Stable selection id within the request; unique and non-empty.                      |
| `feed`   | `ClassifiedFeedRecord` | Full Phase 02 record (identity, classification, CP/DE/DM descriptors, provenance). |

The `itemId` is distinct from the source feed id; the same source feed may be
selected repeatedly under different `itemId`s with a warning. Same `itemId`
twice is fatal. The source feed id is never slugified, indexed, or replaced.

## 6.24 — FormulationRequest (Phase 04)

Canonical assembled request.

| Field           | Type                                     | Rationale                                                                                               |
| --------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `id`            | `string`                                 | Caller-supplied request id.                                                                             |
| `schemaVersion` | `"1.0"`                                  | Contract schema version.                                                                                |
| `correlationId` | `string?`                                | Optional caller metadata.                                                                               |
| `horse`         | `HorseRequirementsAdapterResult`         | Canonical Phase 03 result, content-identical clone (state, horse, snapshot, observations, diagnostics). |
| `selectedFeeds` | `ReadonlyArray<FormulationSelectedFeed>` | Caller order preserved; each item has an explicit unique item id.                                       |
| `settings`      | `Readonly<FormulationSettings>?`         | Explicit settings only; omitted when not supplied.                                                      |
| `completeness`  | `"complete" \| "partial"`                | Readiness of the assembled inputs; not formulation feasibility.                                         |
| `diagnostics`   | `ReadonlyArray<FormulationErrorEntry>`   | Assembler diagnostics (warnings and unresolved-upstream notes).                                         |

`complete` means the horse snapshot is complete and all selected feed
classifications/nutrients are resolved; unresolved upstream data yields `partial`
with warning-only diagnostics and never zero-fill. The request is deeply frozen
and does not alias caller-owned data. It is not a validated formulation input and
is not normalized or solved.

## 6.25 — Assembly input/result and scoped identity (Phase 04)

Input:

| Field           | Type                                     | Rationale                                          |
| --------------- | ---------------------------------------- | -------------------------------------------------- |
| `identity`      | `FormulationRequestIdentity`             | Caller-supplied identity.                          |
| `horse`         | `HorseRequirementsAdapterResult`         | Phase 03 adapter result (complete/partial/failed). |
| `selectedFeeds` | `ReadonlyArray<FormulationSelectedFeed>` | Phase 02 selections in preserved order.            |
| `settings`      | `FormulationSettings?`                   | Explicit settings; omission means omission.        |

`FormulationRequestAssemblyResult` is `{ ok: true; request }` or
`{ ok: false; diagnostics }`; a failed result has no partial request. Fatal
structural failures return all collected diagnostics; unresolved upstream data
is assembled with `completeness: "partial"` and warnings.

`getScopedFeedIdentity(feed)` returns
`sourceDataset\u0000speciesScope\u0000feedId` (NUL-separated). It is stable across
repetition and never changes the original feed id; different source namespaces
with the same feed id remain distinct. Same scoped identity with differing
content is fatal (`CONFLICTING_SOURCE_FEED_IDENTITY`).

Must not call upstream APIs, reclassify feeds, normalize units, calculate
requirements/DFI, build an LP model, solve, or generate ids.

## 6.26 — Phase 04 settings, completeness, and diagnostics (Phase 04)

- `FormulationSettings` is explicit-only: optional `quantityBasis`
  (`"kgDMPerDay" | "kgAsFedPerDay"`) and optional `objectivePolicy`
  (`"feasibility" | "cost"`). No defaults; unknown keys are dropped; invalid
  known values are fatal (`UNSUPPORTED_FORMULATION_SETTING`). `quantityBasis`
  is declared basis metadata; Phase 06 uses `kgAsFedPerDay` as the canonical
  normalization basis and rejects `kgDMPerDay` (`UNSUPPORTED_QUANTITY_BASIS`)
  because DM-basis/ration-DM normalization is deferred (Q7 product decision
  pending). `objectivePolicy` is preserved as metadata only and is not an
  executable objective; Q7 remains undecided.
- `completeness` is `"complete"` only when the horse snapshot is complete and
  all selected classifications/nutrients are resolved; otherwise `"partial"`.
  Duplicate/structural warnings do not reduce completeness; unresolved upstream
  data does. Missing feed DM is warning-only (not completeness-reducing) for
  the as-fed basis because Phase 06 does not consume DM; it blocks the DM
  basis via Phase 05 completeness.
- Request diagnostics aggregate assembler diagnostics and upstream horse
  diagnostics; blocking entries produce `ok: false`, warnings and unresolved-upstream
  notes produce `ok: true` with `completeness: "partial"`.
- Immutability: request tree is cloned and deeply frozen; caller inputs are not
  mutated or frozen; `Missing`/missing/ambiguous/unresolved data is preserved,
  never zero-filled or discarded.

Must not add defaults, hidden enrichment, generated ids, timestamps, or
randomness; must not validate feasibility or normalize units/bases (Phase 05/06).

## 6.27 — SolverResultContract (Phase 13)

Phase 13 adds `solveFormulationModel(model, options?, backend?)` and the
`SolverResult` contract. It is additive through the existing
`calc/formulation/index.ts` / `"./formulation"` subpath; there is no new public
subpath or package. The adapter validates a deep-frozen snapshot with the
existing Phase 12 gate before any backend call.

Public/supporting types:

- `SolveFormulationModelOptions` — optional `timeLimitSeconds` (finite positive;
  no default).
- `SolverInput` — neutral variables/constraints/objective with stable IDs,
  nullable bounds, indexed terms, and an explicit minimize/maximize direction.
- `SolverBackend` / `SolverBackendResult` / `SolverBackendStatus` — injectable
  backend boundary and neutral backend statuses.
- `SolverOutcome` — `optimal`, `infeasible`, `unbounded`,
  `infeasibleOrUnbounded`, `limitReached`, `interrupted`, `unknown`,
  `verificationFailed`, `gateFailed`, `translationFailed`,
  `backendUnavailable`, `malformedResult`, `error`.
- `SolverCandidateSolution` — unverified primal (`status: "candidate"`).
- `SolutionVerification` — verification evidence (counts, recomputed/reported
  objective, bounds/constraints status, tolerances).
- `SolverAcceptedSolution` — verified optimal primal with verification evidence.
- `SolverResult` — the public result.

`SolverResult` fields:

| Field          | Type / meaning                                                                                                                                |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `ok`           | True iff `outcome === "optimal"` and `accepted` is present.                                                                                   |
| `outcome`      | Definitive domain outcome.                                                                                                                    |
| `accepted`     | Verified optimal solution only; `null` otherwise.                                                                                             |
| `candidate`    | Unverified primal when safely mappable; never accepted; `null` when no usable primal.                                                         |
| `model`        | Deep-frozen validated snapshot when the gate passed; `null` on gate rejection.                                                                |
| `validation`   | Internal Phase 12 `PreSolveValidationResult` (including gate diagnostics); `null` when the model could not be snapshotted.                    |
| `diagnostics`  | Deduplicated/sorted `FormulationErrorEntry[]`; empty on successful optimal/infeasible/unbounded results unless a specific diagnostic applies. |
| `backend`      | `{ id, version }` when a backend ran; `null` when not invoked.                                                                                |
| `options`      | `{ timeLimitSeconds: number                                                                                                                   | null }`; `null` when omitted. |
| `failureStage` | `options` / `gate` / `translation` / `backend` / `result` / `verification` / `null`.                                                          |

Outcome/acceptance/candidate rules: `optimal` requires `accepted` and full
verification; `verificationFailed` keeps a candidate but never accepts;
`gateFailed`/`translationFailed`/`backendUnavailable`/`malformedResult`/`error`
return no accepted solution; proven infeasibility returns `infeasible` without
a fabricated candidate; other non-optimal statuses may expose a mappable primal
as `candidate` only. `SOLVER_GATE_NOT_READY` and `SOLVER_STATUS_UNSUPPORTED`
are registered taxonomy entries not emitted by the current fail-closed path.

Phase 12 codes and the Phase 13 solver codes gate or fail closed:

- Gate: `MODEL_INFEASIBLE_PROVEN` and structural Phase 11 errors return
  `infeasible`/`gateFailed` with no backend call.
- Translation: `SOLVER_TRANSLATION_FAILED` for unsupported/invalid structures,
  IDs/order, bounds, duplicates, or dense/identity problems.
- Backend: `SOLVER_BACKEND_UNAVAILABLE` for exceptions/error statuses.
- Result: `SOLVER_RESULT_MALFORMED` for not set/empty/malformed primal or
  non-finite/missing objective.
- Verification: `SOLVER_VERIFICATION_FAILED` for bound/constraint/objective
  mismatches, keeping the candidate.
- Options: `SOLVER_INVALID_OPTIONS` for non-finite/non-positive time limits.

Verification uses the backend's primal feasibility tolerance for variable and
constraint checks and a documented epsilon-scaled objective recompute tolerance
(`max(Number.EPSILON, Number.EPSILON * max(64, termCount + 2) * scale)`).
Missing/non-finite primitives are malformed, not candidates; no relaxation,
retry, zero-fill, or value adjustment is performed.

Status mapping is documented in `docs/engine/solver-adapter.md`; HiGHS native
statuses map to neutral backend statuses and then to `SolverOutcome`. The adapter
is LP/continuous-only, uses the existing `highs` dependency (range
`^1.16.1`), adds no new dependency or public subpath, and never reuses legacy
solver/engine code.

## 6.28 — ResultReconstructionContract (Phase 14)

Phase 14 adds `computeModelFingerprint(model)` and
`reconstructSolverResult(result, context)` through the existing
`calc/formulation/index.ts` / `"./formulation"` subpath. It consumes a verified
Phase 13 `SolverResult` and optional pre-solve model/request/normalized context,
and returns a deeply frozen `ReconstructionResult`.

Public/supporting types:

- `ReconstructionStatus` — `accepted`, `rejected_invalid_input`,
  `rejected_policy_violation`, `unavailable_non_eligible_result`,
  `inconclusive_missing_verification`.
- `NumericalVerificationPolicy` — explicit `id`, `source`, `variableTolerance`,
  `constraintTolerance`, and `objectiveTolerance`; no defaults.
- `ReconstructionContext` — optional `model`, `expectedModelFingerprint`,
  `request`, `normalized`, `outputBasis`, `numericalPolicy`, and
  `allowSolverToleranceReuse`.
- `ReconstructedIngredient` / `ReconstructedTotals` / `ReconstructedObjective` /
  `ReconstructionVerification` — feed quantities, as-fed/DM values, CP/DE
  contributions, cost contributions, DFI, objective, checks/residuals, and
  provenance.
- `ReconstructionResult` — status, fingerprint/identity, solver outcome, nullable
  ingredients/totals/objective, verification, diagnostics, and warnings.

Output rules: ingredients/totals/objective are non-null only for `accepted`;
failure results contain no partial rows or zero-filled totals. Accepted results
are deeply frozen/deterministic, preserve precision, and do not mutate inputs.
As-fed output accepts explicitly missing per-feed DM with a missing DM total;
DM output requires usable DM for every selected feed and otherwise returns
`inconclusive_missing_verification`. CP/DE contributions use model constraint
coefficients; DFI uses original model expression/bounds; cost is reconstructed
only for an explicit cost objective with terms. The canonical model remains
`kgAsFedPerDay`; DM output is a conversion/reporting view, not a DM-basis solver
model.

Phase 14 codes: `MODEL_IDENTITY_UNAVAILABLE`,
`RECONSTRUCTION_CONSTRAINT_VIOLATION`, `RECONSTRUCTION_OBJECTIVE_MISMATCH`,
`RECONSTRUCTION_POLICY_VIOLATION`,
`RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE`,
`RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED`, and
`RECONSTRUCTION_RESULT_UNAVAILABLE`; all are registered in `BLOCKING_CODES`.
Reused Phase 12/13 structural codes may appear for invalid model/input/mapping.
Missing/null/invalid policy is inconclusive; non-optimal/non-eligible outcomes
are unavailable; failed identity/policy/constraint/objective/numeric verification
is rejected or inconclusive per the phase report. No solver rerun, relaxation,
rounding/clamping/zero-filling, objective decision, DM-basis solver model, or
presentation is performed.

**Phase 14 handoff:** reconstruction is COMPLETE for its scope. Later presentation
or explicit DM-basis work requires separate plans; Phase 11 remains BLOCKED on
Q7/D6 and production default execution remains blocked.

## 6.29 — FormulationPresentationContract (Phase 15)

Phase 15 adds `buildFormulationPresentation(outcome, options?)` through the existing `calc/formulation/index.ts` / `"./formulation"` subpath. It consumes a Phase 14 `ReconstructionResult` and optional `PresentationOptions` (`format`, `includeObjective`, `model`) and returns a discriminated `FormulationPresentation`.

Public/supporting types:

- `PresentationOptions` / `PresentationFormatPolicy` — explicit locale, rounding, unavailable text, currency display, zero-row/identifier/diagnostic/constraint/objective visibility, verification-status display, and residual display; no ambient locale/timezone/timestamps.
- `PresentationIngredient` / `PresentationTotals` / `PresentationDfi` / `PresentationObjective` — raw and display values, stable identities, units/bases, cost contributions, objective type/verification, and explicit missing fields.
- `PresentationConstraint` — original or derived DFI/CP/DE review with bounds, inclusivity, actual, status, residuals, tolerance, policy reference, requirement metadata when available, related diagnostics, and display strings.
- `PresentationFailure` / `FailureReason` — every non-accepted Phase 14 status mapped to a precise reason (invalid input, policy violation, non-eligible result, missing verification, infeasible, unbounded, infeasible-or-unbounded, timeout/limit, interruption, solver error, malformed payload, model mismatch, reconstruction rejection, numerical verification failure, missing numerical policy, or inconclusive/unsupported). Failure results have no `ingredients` or `totals`.
- `PresentationFormulation` — accepted-only formulation presentation with ingredients, totals, objective, constraints, verification, diagnostics/warnings, and metadata.

Rules: accepted presentations require Phase 14 acceptance and never substitute an unverified candidate. Raw values remain unrounded; display formatting is explicit and cannot change totals or acceptance. Zero-quantity rows are preserved by default and may be hidden for display without changing totals. Missing values remain explicit (`Missing`/null/unavailable) with no defaults or zero-fill. Feasibility-only objectives are not labeled least-cost and do not show a cost total; cost appears only for explicit cost objectives. Constraint review uses the supplied original model when available; otherwise DFI/CP/DE are derived and CP/DE bounds/policies are explicitly unavailable. No solver rerun, nutrient recalculation, unit/DM conversion, objective decision, solver metadata/generated IDs/timestamps, or presentation before acceptance is performed. No new error codes are introduced; malformed presentation input uses the existing `INVALID_MODEL_INPUT` path and returns a table-free failure.

**Phase 15 handoff:** the shared presentation model and consumer demonstrations are COMPLETE for their scope. Phase 16 remains not implemented; Phase 11 remains BLOCKED on Q7/D6 and production default execution remains blocked.
