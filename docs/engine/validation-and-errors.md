# Formulation Engine — Validation and Errors

## Error severity

| Severity  | Meaning                                            |
| --------- | -------------------------------------------------- |
| `fatal`   | Blocks progression; throw `FormulationError`.      |
| `error`   | Blocks progression; collected as validation entry. |
| `warning` | Non-blocking; progression continues.               |

## Error taxonomy

| Code                              | Category         | Severity | Description                                                           |
| --------------------------------- | ---------------- | -------- | --------------------------------------------------------------------- |
| `MISSING_ANIMAL_CONTEXT`          | animal context   | fatal    | Horse context not resolved.                                           |
| `UNSUPPORTED_SPECIES`             | animal context   | fatal    | Species other than horse.                                             |
| `MISSING_CP_REQUIREMENT`          | requirements     | fatal    | CP requirement not resolvable.                                        |
| `MISSING_DE_REQUIREMENT`          | requirements     | fatal    | DE requirement not resolvable.                                        |
| `MISSING_DFI_LOWER`               | requirements     | fatal    | DFI lower bound missing.                                              |
| `MISSING_DFI_UPPER`               | requirements     | fatal    | DFI upper bound missing.                                              |
| `DFI_LOWER_GT_UPPER`              | requirements     | fatal    | Lower bound exceeds upper bound.                                      |
| `EMPTY_FEED_LIST`                 | feed selection   | fatal    | No feeds selected.                                                    |
| `UNKNOWN_FEED_ID`                 | feed selection   | fatal    | Feed id not in catalog.                                               |
| `DUPLICATE_FEED_ID`               | feed selection   | fatal    | Duplicate feed id selected.                                           |
| `MISSING_CLASSIFICATION`          | feed selection   | fatal    | Feed lacks classification.                                            |
| `MISSING_CP_ANALYSIS`             | feed analysis    | fatal    | CP analysis absent for a feed.                                        |
| `MISSING_DE_ANALYSIS`             | feed analysis    | fatal    | DE analysis absent for a feed.                                        |
| `MISSING_DRY_MATTER`              | feed analysis    | warning  | Dry matter absent (blocks DM conversion).                             |
| `UNKNOWN_UNIT`                    | units/bases      | fatal    | Unit symbol not supported.                                            |
| `UNSUPPORTED_MEASUREMENT_BASIS`   | units/bases      | fatal    | Basis missing or unsupported.                                         |
| `INCOMPATIBLE_UNIT_CONVERSION`    | units/bases      | fatal    | Conversion not supported.                                             |
| `NON_FINITE_NUMERIC_VALUE`        | numeric validity | fatal    | Non-finite or non-number value.                                       |
| `NEGATIVE_QUANTITY_OR_ANALYSIS`   | numeric validity | fatal    | Negative quantity or analysis.                                        |
| `INVALID_DRY_MATTER_FRACTION`     | numeric validity | fatal    | DM fraction not in (0, 1].                                            |
| `ENERGY_SYSTEM_MISMATCH`          | energy system    | fatal    | DE requirement vs analysis mismatch.                                  |
| `AMBIGUOUS_REQUIREMENT_SEMANTICS` | energy system    | fatal    | Target/semantics not resolved.                                        |
| `AMBIGUOUS_REQUIREMENT_SELECTION` | requirements     | fatal    | Multiple CP/DE entries; no documented selection.                      |
| `NON_CANONICAL_REQUIREMENT_KEY`   | requirements     | warning  | Unique identity match used because the exact key is absent.           |
| `UNKNOWN_REQUIREMENT_SEMANTICS`   | requirements     | fatal    | Unrecognized requirement semantics.                                   |
| `INVALID_REQUIREMENT_VALUE`       | numeric validity | fatal    | Invalid requirement/weight value (non-finite or non-positive weight). |
| `UNRESOLVED_MEASUREMENT_BASIS`    | units/bases      | fatal    | No daily-total basis could be resolved for CP/DE.                     |
| `UNSUPPORTED_HORSE_SCENARIO`      | capability       | fatal    | Unknown horse status/scenario from upstream.                          |
| `UPSTREAM_DOMAIN_FAILURE`         | upstream         | fatal    | Upstream nutrient/DFI failure with an unmapped code.                  |
| `UPSTREAM_STATUS_FAILURE`         | animal context   | fatal    | `resolveAnimalStatus()` failed in the raw wrapper.                    |
| `MISSING_DFI_UPPER`               | requirements     | fatal    | DFI upper bound missing (injected/synthetic or upstream gap).         |

`MISSING_DRY_MATTER` is a warning (non-blocking) because it blocks DM-basis
conversion but not all paths require DM conversion.

## Validation strategy

1. **Missing scientific data is fatal, never a warning.** CP/DE/DFI missing
   requirements must not be downgraded.
2. **Collect multiple independent errors where safe.** Stop at the first unsafe
   condition (e.g. invalid DM fraction, DFI lower > upper).
3. **Do not coerce, default, or mutate input.** Validation reads only.
4. **Guard helpers throw `FormulationError`** on invalid contract input.
5. **`ValidationOutcome`** reports `valid`, `errors`, `stoppedEarly`,
   `stoppedAtCode`.
6. **Phase 03 adapter result states:** `complete` (all CP/DE/DFI bounds valid),
   `partial` (some observations + a blocking diagnostic; not usable), or
   `failed` (no usable observations; no snapshot). Missing data is never
   zero-filled; partial/failed carry all diagnostics and are not usable downstream.
7. **Adapter selection/semantics:** exact CP/DE key wins; a unique identity match
   is a non-blocking note; multiple matches are ambiguous; unknown semantics are
   unresolved and rejected. Real CP/DE are minimum only (Q2); target/range/maximum
   require an explicit synthetic override.
8. **Phase 04 assembly vs partial upstream state:** structural/assembly failures
   are fatal and produce `ok: false` with all collected diagnostics. Unresolved
   upstream data (incomplete horse snapshot, unresolved feed classification or
   CP/DE/DM analysis, unknown unit/basis) produces `ok: true` with
   `completeness: "partial"` and warning-only diagnostics. It is never
   zero-filled, discarded, or promoted to complete.
9. **Assembly completeness:** duplicate/structural warnings do not reduce
   completeness; incomplete upstream data does. `complete` requires a complete
   horse snapshot and resolved feed classifications/nutrients.
10. **Settings are explicit-only:** unknown keys are dropped, invalid known values
    are fatal (`UNSUPPORTED_FORMULATION_SETTING`), and there are no defaults.
    `objectivePolicy` is metadata only; it is never interpreted or executed.
11. **No hidden enrichment:** request assembly never reclassifies/filters feeds,
    generates ids/timestamps/randomness, normalizes units/bases, or builds an LP
    model or solver. Validation (Phase 05) owns cross-field/feasibility checks;
    normalization (Phase 06) owns unit/basis conversion.

## Guard contract

| Guard                          | Asserts                                  | Error code on failure           |
| ------------------------------ | ---------------------------------------- | ------------------------------- |
| `assertPresent`                | analysis kind is `present`               | `MISSING_CP_ANALYSIS`           |
| `assertFiniteNumber`           | value is a finite number                 | `NON_FINITE_NUMERIC_VALUE`      |
| `assertNonNegative`            | value >= 0                               | `NEGATIVE_QUANTITY_OR_ANALYSIS` |
| `assertValidDryMatterFraction` | 0 < fraction <= 1                        | `INVALID_DRY_MATTER_FRACTION`   |
| `assertUnitSupported`          | unit in `SUPPORTED_UNITS`                | `UNKNOWN_UNIT`                  |
| `assertBasisSupported`         | basis is `asFed` or `DM`                 | `UNSUPPORTED_MEASUREMENT_BASIS` |
| `assertDfiBounds`              | lower <= upper, both finite/non-negative | `DFI_LOWER_GT_UPPER`            |

## Phase 04 request assembly diagnostics

Phase 04 assembly separates structural/assembly failures from unresolved upstream
data. Fatal entries produce `{ ok: false, diagnostics }` with all collected
diagnostics; warning-only entries produce `{ ok: true, request }` with
`completeness: "partial"` when upstream data is unresolved.

| Code                                 | Severity | Meaning / condition                                                                                                           |
| ------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `MISSING_REQUEST_ID`                 | fatal    | `identity` is missing/null, or `identity.id` is missing/null.                                                                 |
| `INVALID_REQUEST_ID`                 | fatal    | `id` is not a string, is blank, contains control characters, or a supplied `correlationId` is not a non-empty string.         |
| `UNSUPPORTED_REQUEST_SCHEMA_VERSION` | fatal    | `identity.schemaVersion` differs from `"1.0"`.                                                                                |
| `INVALID_SELECTED_ITEM_ID`           | fatal    | Selection item id is missing, non-string, or blank.                                                                           |
| `DUPLICATE_SELECTED_ITEM_ID`         | fatal    | Same `itemId` occurs more than once.                                                                                          |
| `INVALID_SOURCE_FEED_IDENTITY`       | fatal    | Selected feed is not an object, or `feedId`/`sourceDataset`/`speciesScope` is missing/blank.                                  |
| `MISSING_FEED_SOURCE_REFERENCE`      | fatal    | `feed.identity.sourceRef` is missing/blank.                                                                                   |
| `UNRESOLVED_FEED_CLASSIFICATION`     | warning  | Classification is missing or its status is not `known`.                                                                       |
| `MISSING_FEED_CP_ANALYSIS`           | warning  | CP descriptor is missing or status is not `present`.                                                                          |
| `MISSING_FEED_DE_ANALYSIS`           | warning  | DE descriptor is missing or status is not `present`.                                                                          |
| `MISSING_FEED_DM_ANALYSIS`           | warning  | DM descriptor is missing or status is not `present`.                                                                          |
| `INVALID_FEED_NUTRIENT_ANALYSIS`     | warning  | Descriptor is invalid/non-numeric/ambiguous/unsupported unit or basis.                                                        |
| `AMBIGUOUS_FEED_NUTRIENT_ANALYSIS`   | warning  | CP/DE/DM descriptor status is `ambiguous`.                                                                                    |
| `UNKNOWN_FEED_NUTRIENT_UNIT`         | warning  | Descriptor unit is not supported.                                                                                             |
| `UNSUPPORTED_FEED_MEASUREMENT_BASIS` | warning  | Descriptor basis is missing/unsupported.                                                                                      |
| `DUPLICATE_SOURCE_FEED_IDENTITY`     | warning  | Same scoped source identity selected more than once with distinct item ids; selections are preserved.                         |
| `CONFLICTING_SOURCE_FEED_IDENTITY`   | fatal    | Same scoped source identity has distinct content; no merge.                                                                   |
| `FEED_ID_SHARED_ACROSS_NAMESPACES`   | warning  | Same feed id appears in multiple source namespaces; scoped identities remain distinct.                                        |
| `EMPTY_FEED_LIST`                    | fatal    | `selectedFeeds` is empty.                                                                                                     |
| `MISSING_HORSE_SNAPSHOT`             | fatal    | Horse result is missing/null, or has no snapshot.                                                                             |
| `UNSUPPORTED_SPECIES`                | fatal    | Horse/snapshot species is not `horse`.                                                                                        |
| `INCOMPLETE_HORSE_SNAPSHOT`          | warning  | Adapter state is not `complete`; snapshot preserved and marked unresolved.                                                    |
| `UNRESOLVED_CP_REQUIREMENT`          | warning  | Snapshot CP is missing.                                                                                                       |
| `UNRESOLVED_DE_REQUIREMENT`          | warning  | Snapshot DE is missing.                                                                                                       |
| `UNRESOLVED_DFI_LOWER`               | warning  | Snapshot DFI lower is missing.                                                                                                |
| `UNRESOLVED_DFI_UPPER`               | warning  | Snapshot DFI upper is missing.                                                                                                |
| `UNSUPPORTED_FORMULATION_SETTING`    | fatal    | Settings is not an object, `quantityBasis`/known value is invalid, or `objectivePolicy` is not `feasibility`/`cost`/supplied. |

Assembly never converts a missing/unresolved upstream value into zero, a default,
or a complete request. `DUPLICATE_SOURCE_FEED_IDENTITY` and
`FEED_ID_SHARED_ACROSS_NAMESPACES` are informational warnings and do not reduce
completeness; incomplete horse snapshots or unresolved feed classifications/analyses
do. `objectivePolicy` is metadata only and is never interpreted or executed.

## Phase 05 request-validation diagnostics

Phase 05 is the single readiness gate before normalization. `validateFormulationRequest`
is read-only: it does not clone, freeze, mutate, convert, calculate, or invoke a
solver. `ok === true` only when completeness is `"complete"` and `blocking` is
empty; a partial request is never ready, even with warnings only. Missing values
are never zero-filled; missing units/bases are never invented. DM policy:
missing/invalid/ambiguous DM is a warning when the effective basis is as-fed and
blocking when the basis consumes DM (`kgDMPerDay`); `MISSING_FEED_DM_ANALYSIS`
is removed from `BLOCKING_CODES` so as-fed completeness is not forced by DM
absence. `objectivePolicy` remains metadata only. Phase 05 does not perform DM→as-fed
conversion or reject DM-basis feed nutrients; Phase 06 does.

| Code                                   | Severity | Trigger / behavior                                                               |
| -------------------------------------- | -------- | -------------------------------------------------------------------------------- |
| `INVALID_REQUEST_STRUCTURE`            | fatal    | Malformed request, selected feed, horse reference/snapshot, settings, or counts. |
| `INCONSISTENT_REQUEST_COMPLETENESS`    | fatal    | Count/array mismatch or incomplete upstream data.                                |
| `INCONSISTENT_HORSE_REFERENCE`         | fatal    | Horse reference/snapshot/species/weight/status inconsistencies.                  |
| `INCONSISTENT_REQUIREMENT_OBSERVATION` | fatal    | Requirement/observation identity or value inconsistency.                         |
| `FEED_INPUT_MUTATED`                   | fatal    | Input mutation/freeze detected by purity checks.                                 |
| `INVALID_FEED_DM_VALUE`                | fatal    | Invalid/ambiguous/out-of-range DM analysis.                                      |
| `MISSING_REQUIREMENT_OBSERVATIONS`     | fatal    | Missing requirement observations required for completeness.                      |

All Phase 05 failures are blocking; warnings are preserved for complete, otherwise
valid requests. See `phase-05-request-validation.md`.

## Phase 06 normalization diagnostics

Phase 06 calls Phase 05 as its only readiness gate and then applies the quantity-basis
policy. Explicit `kgDMPerDay` is rejected; omitted basis defaults to as-fed with a
warning. Missing request-basis DM is warning-only for as-fed and blocking for DM basis.
A DM-basis feed nutrient is rejected rather than converted. Unit conversions use
`@vetwo/units`; no hard-coded factors. All failures return `normalized: null` with all
diagnostics; success has empty `blocking`.

| Code                           | Severity | Trigger / behavior                                                                                                     |
| ------------------------------ | -------- | ---------------------------------------------------------------------------------------------------------------------- |
| `QUANTITY_BASIS_NOT_DECLARED`  | warning  | `quantityBasis` omitted; as-fed used for normalization.                                                                |
| `UNSUPPORTED_QUANTITY_BASIS`   | fatal    | Explicit `kgDMPerDay`; DM-basis/ration-DM normalization deferred.                                                      |
| `MISSING_DM_FOR_NORMALIZATION` | fatal    | Missing request-basis DM for a DM basis, or DM-basis feed nutrient with missing/zero/unusable DM.                      |
| `NORMALIZATION_BASIS_CONFLICT` | fatal    | DM-basis feed nutrient with usable DM but deferred conversion, or CP/DE/DFI/requirement unit/semantics/basis conflict. |

See `phase-06-as-fed-normalization.md`.

## Phases 07–09 (reused error codes)

Phases 07–09 add no new error codes; they reuse the Phase 03/05/06 taxonomy and
blocking registration. Representative codes:

- `EMPTY_FEED_LIST` — empty feed/variable list.
- `DUPLICATE_SELECTED_ITEM_ID` / `DUPLICATE_MODEL_ID` — duplicate identities.
- `INCONSISTENT_REQUEST_COMPLETENESS` — count/array mismatch.
- `INVALID_REQUEST_STRUCTURE` — malformed normalized/coefficient/variable input.
- `INVALID_FEED_NUTRIENT_ANALYSIS` — non-finite/negative/invalid feed analysis.
- `INCOMPATIBLE_UNIT_CONVERSION` — wrong coefficient/constraint unit.
- `NORMALIZATION_BASIS_CONFLICT` — non-`kgAsFedPerDay` basis.
- `NON_FINITE_NUMERIC_VALUE` / `NEGATIVE_QUANTITY_OR_ANALYSIS` — non-finite or
  negative numeric values.
- `DFI_LOWER_GT_UPPER` — reversed DFI bounds.

All Phase 07–09 failures are blocking and return `null` result collections with
all diagnostics; no partial successful result is produced.

## Phase 10 nutrient-constraint errors

All Phase 10 constraint failures are blocking for the aggregate. Individual
builders report the same codes for their nutrient; the aggregate returns
`constraints: null` and all diagnostics when either fails.

| Code                                       | Severity | Trigger / behavior                                                                                     |
| ------------------------------------------ | -------- | ------------------------------------------------------------------------------------------------------ |
| `UNSUPPORTED_REQUIREMENT_SEMANTICS`        | fatal    | `range`, `target`, or equality-like semantics on a single-value requirement; no bounds are fabricated. |
| `UNKNOWN_REQUIREMENT_SEMANTICS`            | fatal    | Unrecognised semantics value.                                                                          |
| `UNRESOLVED_REQUIREMENT_TIME_BASIS`        | fatal    | Requirement unit is not a daily total (including concentration units such as `Mcal/kg` or `g/kg`).     |
| `UNRESOLVED_MEASUREMENT_BASIS`             | fatal    | Requirement basis is not `asFed`/undefined.                                                            |
| `MISSING_COEFFICIENT_SET`                  | fatal    | Coefficient result is missing, unsuccessful, or lacks a basis.                                         |
| `MISSING_VARIABLE_SET`                     | fatal    | Variable result is missing, unsuccessful, or lacks a basis.                                            |
| `MISSING_NUTRIENT_COEFFICIENT`             | fatal    | A selected feed has no CP or DE coefficient.                                                           |
| `UNKNOWN_NUTRIENT_ID`                      | fatal    | Coefficient nutrient id is not `cp` or `de`.                                                           |
| `UNKNOWN_COEFFICIENT_ITEM_ID`              | fatal    | A coefficient references an unknown selected item.                                                     |
| `MISSING_COEFFICIENT_VARIABLE_ASSOCIATION` | fatal    | A selected item/variable lacks a coefficient or variable association.                                  |
| `INCONSISTENT_SELECTED_ITEM_IDENTITY`      | fatal    | Coefficient/variable `sourceFeedId` does not match the normalized feed.                                |
| `UNSUPPORTED_VARIABLE_QUANTITY`            | fatal    | Variable quantity basis/kind/domain is outside the approved as-fed `kg/day` set.                       |
| `INVALID_REQUEST_STRUCTURE`                | fatal    | Malformed normalized/coefficient/variable structures or non-finite values.                             |
| `EMPTY_FEED_LIST`                          | fatal    | Empty coefficient or variable list.                                                                    |
| `DUPLICATE_SELECTED_ITEM_ID`               | fatal    | Duplicate item/variable/selected-item IDs.                                                             |
| `INCONSISTENT_REQUEST_COMPLETENESS`        | fatal    | Count mismatch or incomplete upstream set; arrays are not joined by position.                          |
| `NORMALIZATION_BASIS_CONFLICT`             | fatal    | Coefficient/variable/normalized basis is not `kgAsFedPerDay`.                                          |

Missing values are never zero-filled; zero coefficients/bounds are valid.
Aggregate atomicity means a single nutrient failure invalidates the whole result.

## Phase 11 model-assembly errors

All Phase 11 assembly failures are blocking and produce `ok: false` with
`model: null`, `metadata: null`, and all diagnostics; no partial successful model
is returned. The assembler validates upstream success, variable identities/bounds,
DFI/CP/DE identities/units/bases/dense coverage, and the explicit objective. Full
triggers are in `model-assembly.md` section 5.

| Code                                    | Severity | Trigger / behavior                                                                                                                  |
| --------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `MISSING_VARIABLE_SET`                  | fatal    | Variable result is missing, unsuccessful, empty, or has blocking diagnostics.                                                       |
| `MISSING_DFI_CONSTRAINT`                | fatal    | DFI result/constraint is missing, unsuccessful, or null.                                                                            |
| `MISSING_CP_CONSTRAINT`                 | fatal    | CP constraint is missing from a successful set or the set is unsuccessful.                                                          |
| `MISSING_DE_CONSTRAINT`                 | fatal    | DE constraint is missing from a successful set or the set is unsuccessful.                                                          |
| `INVALID_MODEL_INPUT`                   | fatal    | Wrong DFI/nutrient id or kind, non-unit DFI coefficient, missing dense coverage, invalid CP/DE coefficient, or malformed structure. |
| `DUPLICATE_MODEL_ID`                    | fatal    | Duplicate variable/selected-item/constraint-term/objective-term ids.                                                                |
| `UNKNOWN_MODEL_VARIABLE`                | fatal    | A constraint or objective term references an unknown variable.                                                                      |
| `INVALID_MODEL_BOUNDS`                  | fatal    | Variable/constraint bounds are non-finite, negative where invalid, or have `lower > upper`.                                         |
| `INCONSISTENT_MODEL_IDENTITY`           | fatal    | `coefficientSelectedItemId`, DFI/term `selectedItemId`, or CP/DE `selectedItemId`/`sourceFeedId` mismatches.                        |
| `UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY` | fatal    | Wrong nutrient identity, expression unit, quantity basis, or provenance basis.                                                      |
| `UNSUPPORTED_VARIABLE_QUANTITY`         | fatal    | Variable quantity unit/basis or kind/domain is outside the approved as-fed `kg/day` set.                                            |
| `MISSING_OBJECTIVE_POLICY`              | fatal    | Objective input is missing, feasibility approval is absent/empty, or a cost contract lacks an approval source.                      |
| `OBJECTIVE_POLICY_UNRESOLVED`           | fatal    | Objective policy is `undecided`.                                                                                                    |
| `UNSUPPORTED_OBJECTIVE_TYPE`            | fatal    | Runtime-unrecognized objective policy.                                                                                              |
| `UNSUPPORTED_OBJECTIVE_DIRECTION`       | fatal    | Cost contract direction is not `minimize`/`maximize`.                                                                               |
| `MISSING_OBJECTIVE_COEFFICIENT`         | fatal    | Cost contract has no terms, a missing/invalid term, or a missing price for a selected variable.                                     |
| `NON_FINITE_OBJECTIVE_COEFFICIENT`      | fatal    | Objective coefficient is not finite.                                                                                                |
| `INCOMPATIBLE_OBJECTIVE_CURRENCY`       | fatal    | Objective/term currency differs from the contract or is empty.                                                                      |
| `INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS` | fatal    | Objective/term basis is not `kgAsFedPerDay`.                                                                                        |
| `MISSING_COST_CONTRACT`                 | fatal    | Cost objective has no explicit contract.                                                                                            |
| `MISSING_PRICE_CONVERSION`              | fatal    | Reserved for a future approved contract requiring a currency/basis conversion; not emitted by the current fail-closed path.         |

## Phase 12 pre-solve validation errors

Phase 12 reuses the Phase 11 structural codes and adds two analysis outcomes:
`MODEL_INFEASIBLE_PROVEN` (blocking) and `OBJECTIVE_UNBOUNDED` (warning). The
result is `ok:false`/`valid:false`/`model:null` when any blocking diagnostic
exists; unknown feasibility with no blocking diagnostic remains success.
`MODEL_INFEASIBLE_PROVEN` is present in `BLOCKING_CODES`; `OBJECTIVE_UNBOUNDED`
is not. Full contracts are in
`docs/engine/phases/phase-12-pre-solve-validation.md`.

| Code                      | Severity | Trigger / behavior                                                                                                            |
| ------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `MODEL_INFEASIBLE_PROVEN` | fatal    | Exact interval analysis proves a contradiction from tightened bounds/constraints; `model` is `null` and analysis is returned. |
| `OBJECTIVE_UNBOUNDED`     | warning  | Objective analysis proves an unbounded direction; validation still succeeds, but the warning is returned.                     |

Structural Phase 11 errors remain blocking and are returned before analysis.
Non-finite or malformed input, duplicate/unknown IDs, invalid bounds, identity
mismatches, unsupported units/nutrient identities, and invalid/missing objective
coefficients are structural blocking errors.

## Phase 13 solver adapter errors

Phase 13 adds the solver adapter/result contract after the Phase 12 gate. The
adapter does not invent solver outcomes: gate failures, translation failures,
backend failures, malformed results, and verification failures all return a
diagnostic result with no accepted solution. Proven infeasibility reuses
`MODEL_INFEASIBLE_PROVEN` and returns `infeasible` without a backend call. Phase
13 does not emit `SOLVER_GATE_NOT_READY` or `SOLVER_STATUS_UNSUPPORTED` in the
current fail-closed path; they remain registered taxonomy entries.

| Code                         | Severity       | Trigger / behavior                                                                                                                                                                                                                                            |
| ---------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SOLVER_INVALID_OPTIONS`     | fatal/error    | `timeLimitSeconds` is non-finite, non-positive, or otherwise invalid; returns `error` with `failureStage: "options"` and no backend call.                                                                                                                     |
| `SOLVER_GATE_NOT_READY`      | fatal/reserved | Registered for a future explicit gate wrapper; not emitted by the current adapter path.                                                                                                                                                                       |
| `SOLVER_TRANSLATION_FAILED`  | fatal          | Model snapshot/translation fails: unsupported/non-LP structure, empty variable/constraint set, unknown/duplicate IDs, duplicate terms, invalid/non-finite bounds/coefficients, invalid objective direction/dense-coverage/identity problems; no backend call. |
| `SOLVER_BACKEND_UNAVAILABLE` | fatal          | Backend throws or returns a load/model/presolve/solve/postsolve/error status; no accepted/candidate solution.                                                                                                                                                 |
| `SOLVER_RESULT_MALFORMED`    | fatal          | Backend returns not set/empty, or an optimal/non-optimal result lacks a complete finite primal/objective; no accepted/candidate.                                                                                                                              |
| `SOLVER_VERIFICATION_FAILED` | fatal          | An optimal primal violates a variable bound, constraint, or objective recompute tolerance; keeps the candidate, returns `verificationFailed`, no accepted, and names the first failure.                                                                       |
| `SOLVER_STATUS_UNSUPPORTED`  | fatal/reserved | Registered for an unmapped status; the current backend mapping falls back to `unknown`; this code is not emitted.                                                                                                                                             |

`OBJECTIVE_UNBOUNDED` remains a Phase 12 non-blocking warning and is not a
solver-acceptance failure. `MODEL_INFEASIBLE_PROVEN` remains blocking and may
produce a solver-level `infeasible` outcome without a backend call. Missing
values are never zero-filled, and no unverified primal is accepted.

## Phase 14 result reconstruction errors

Phase 14 reconstructs a verified Phase 13 result and independently verifies it.
It never reruns the solver, chooses an objective, or accepts unverified/partial
data. A numerical policy is required for acceptance; missing/null/invalid policy
is inconclusive. Missing/unusable DM is explicit `Missing` for as-fed output and
inconclusive for DM output; it is never defaulted or zero-filled.

| Code                                           | Severity | Trigger / behavior                                                                                                                                                                                      |
| ---------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MODEL_IDENTITY_UNAVAILABLE`                   | fatal    | No pre-solve/result model is available, or model identity could not be verified; returns `inconclusive_missing_verification` with no ingredients/totals.                                                |
| `RECONSTRUCTION_CONSTRAINT_VIOLATION`          | fatal    | Reconstructed values violate a model variable bound or any model constraint beyond the explicit policy tolerance; returns `rejected_policy_violation` with no ingredients/totals.                       |
| `RECONSTRUCTION_OBJECTIVE_MISMATCH`            | fatal    | Reconstructed feasibility/cost objective differs from the solver-reported objective beyond the explicit objective tolerance; returns `rejected_policy_violation` with no ingredients/totals.            |
| `RECONSTRUCTION_POLICY_VIOLATION`              | fatal    | Inconsistent mapping/model/result, missing/invalid cost handling, or another explicit policy violation; returns `rejected_policy_violation` with no ingredients/totals.                                 |
| `RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE`  | fatal    | Numerical policy is missing/null/invalid (non-finite/negative tolerance, empty id/source), or tolerance reuse is unavailable; returns `inconclusive_missing_verification`.                              |
| `RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED` | fatal    | Reconstructed values/bounds/totals are non-finite or verification did not pass without a more specific code; returns `rejected_policy_violation` or `inconclusive_missing_verification` as appropriate. |
| `RECONSTRUCTION_RESULT_UNAVAILABLE`            | fatal    | The solver result is not an eligible accepted optimal solution, or no accepted primal/objective is available; returns `unavailable_non_eligible_result` with no ingredients/totals.                     |

All seven are registered in `BLOCKING_CODES`. Reused Phase 12/13 codes remain
available for invalid model/input/mapping. Missing values are never zero-filled,
no unverified solution is accepted, and no solver rerun/relaxation/rounding/
clamping occurs.

## Phase 15 presentation errors and failure reasons

Phase 15 consumes a Phase 14 `ReconstructionResult` and adds no new error codes.
Malformed presentation input is rejected through the existing `INVALID_MODEL_INPUT`
path and returns a table-free failure. The presentation builder derives a precise
`FailureReason` from the Phase 14 status, solver outcome, and diagnostic/warning
codes: invalid input, policy violation, non-eligible result, missing verification,
infeasible, unbounded, infeasible-or-unbounded, timeout/iteration limit,
interruption, solver/backend error, malformed payload, model mismatch,
reconstruction rejection, numerical verification failure, missing numerical
policy, or inconclusive/unsupported. It does not infer infeasibility from timeout,
missing policy, invalid input, or solver errors, and it does not identify a
responsible constraint without evidence. Non-accepted outcomes never expose
ingredients or totals.

## Implementation location

- Error taxonomy: `packages/core/calc/formulation/errors.ts`.
- Guards: `packages/core/calc/formulation/guards.ts`.
- Horse requirements/DFI adapter and diagnostics mapping:
  `packages/core/calc/formulation/horseRequirements.ts`.
- Phase 04 request assembly and its diagnostics:
  `packages/core/calc/formulation/requestAssembly.ts`.
- Phase 05 read-only validation, checks, diagnostics policy, and unit/basis
  validation: `packages/core/calc/formulation/validation/` plus the Phase 05
  entries in `calc/formulation/errors.ts`.
- Phase 06 as-fed normalization, quantity-basis policy, and conversions:
  `packages/core/calc/formulation/policy.ts` and
  `packages/core/calc/formulation/normalization/` plus the Phase 06 entries in
  `calc/formulation/errors.ts`.
- Phase 07 coefficient generator, Phase 08 variable generator, and Phase 09 DFI
  constraint builder (reused Phase 03/05/06 codes; no new codes):
  `packages/core/calc/formulation/coefficients/`, `decisionVariables/`, and
  `dfiConstraint/`.
- Phase 10 CP/DE constraint builders, bound mapping, and blocking codes:
  `packages/core/calc/formulation/nutrientConstraints/` and the Phase 10 entries in
  `calc/formulation/errors.ts` / `validation/diagnostics.ts`.
- Phase 11 model contracts, fail-closed objective resolution, and atomic assembly:
  `packages/core/calc/formulation/model/` and the Phase 11 entries in
  `calc/formulation/errors.ts` / `validation/diagnostics.ts`.
- Phase 12 `validateFormulationModel()` structural checks, exact rational
  analysis, and result assembly:
  `packages/core/calc/formulation/model/validation/`; `MODEL_INFEASIBLE_PROVEN`
  and `OBJECTIVE_UNBOUNDED` in `calc/formulation/errors.ts` and
  `validation/diagnostics.ts`.
- Phase 13 solver adapter/result contract:
  `packages/core/calc/formulation/solver/{types,translator,highsBackend,
verification,solve,index}.ts`; Phase 13 solver codes in
  `calc/formulation/errors.ts` / `validation/diagnostics.ts`; the public
  barrel exports `solveFormulationModel` and solver types through the existing
  `"./formulation"` subpath.
- Phase 14 reconstruction/verification: `calc/formulation/resultReconstruction/
{types,canonical,mapping,quantities,objective,verification,reconstruct,index}.ts`;
  new codes in `calc/formulation/errors.ts` / `validation/diagnostics.ts`; the
  public barrel exports `computeModelFingerprint`, `reconstructSolverResult`,
  and reconstruction types through the existing `"./formulation"` subpath.
- Barrel: `packages/core/calc/formulation/index.ts`.
- Tests: `packages/core/test/formulation/errors-guards.test.ts`,
  `packages/core/test/formulation/horse-requirements/`,
  `packages/core/test/formulation/request-assembly/`,
  `packages/core/test/formulation/validation/`,
  `packages/core/test/formulation/normalization/`,
  `packages/core/test/formulation/coefficients/`,
  `packages/core/test/formulation/decisionVariables/`,
  `packages/core/test/formulation/dfiConstraint/`,
  `packages/core/test/formulation/nutrientConstraints/`,
  `packages/core/test/formulation/model/`,
  `packages/core/test/formulation/model-validation/`, and
  `packages/core/test/formulation/solver/`.
- Phase 14 reconstruction/verification: `packages/core/test/formulation/
resultReconstruction/` (API, mapping, quantities/DM, objective/cost,
  verification/corruption, immutability/real integration, and corrupted/
  incomplete models).
- Phase 15 presentation: `packages/core/test/formulation/presentation/`
  (accepted/multi/zero rows, raw/display and formatting, missing/partial states,
  constraint review, failure reasons without tables, invalid input, and shared
  plain-text/HTML consumer adapters).
