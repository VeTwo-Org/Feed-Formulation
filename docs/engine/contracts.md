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

## 6.10 — NormalizedFormulationInput

Single declared quantity basis; traceable to originals.

| Field            | Type                                                      |
| ---------------- | --------------------------------------------------------- |
| `horse`          | `HorseReference`                                          |
| `quantityBasis`  | `"kgDMPerDay" \| "kgAsFedPerDay"` (proposed `kgDMPerDay`) |
| `feeds`          | `{ feedId, displayName? }[]`                              |
| `cpCoefficients` | `NormalizedCPCoefficient[]`                               |
| `deCoefficients` | `NormalizedDECoefficient[]`                               |
| `dfiLower`       | `NormalizedDFIBound`                                      |
| `dfiUpper`       | `NormalizedDFIBound`                                      |
| `cpRequirement`  | `Requirement<number>`                                     |
| `deRequirement`  | `Requirement<number>`                                     |
| `traceability`   | `ValueTraceability[]`                                     |

Proposed normalized bases: CP `g/kg DM`, DE `Mcal/kg DM`, DFI bounds on the
declined quantity basis. Subject to source audit before implementation.

## 6.11 — OptimizationModelHandoff

Mapping normalized data to solver-independent model.

| Field                  | Type                                                  |
| ---------------------- | ----------------------------------------------------- |
| `feedToVariable`       | `FeedVariableMapping[]`                               |
| `constraintReferences` | `ConstraintReference[]`                               |
| `nutrientIdentifiers`  | `{ nutrientKey, unit, basis? }[]`                     |
| `units`                | variable/coefficient/requirement units                |
| `bounds`               | dfiLower/dfiUpper/cpRequirement/deRequirement numbers |
| `objectivePolicy`      | `"feasibility" \| "cost" \| "undecided"`              |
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
