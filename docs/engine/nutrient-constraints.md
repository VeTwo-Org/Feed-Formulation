# Formulation Engine — Phase 10 CP/DE Nutrient Constraints

**Status:** COMPLETE (implementation + tests + documentation).

## Objective

Build deterministic, solver-independent CP and DE daily-total nutrient constraints
from the canonical Phase 06 normalized input, Phase 07 nutrient coefficients, and
Phase 08 decision variables. The constraints express animal daily requirements as
linear expressions over `kg/day as-fed` feed variables.

This phase does **not** build an objective, call a solver, change DFI or variable
bounds, convert to DM, mutate inputs, or generate solver metadata.

## Scope and exclusions

- In scope: horse only; CP (`g/day`) and DE (`Mcal/day`) daily totals; minimum and
  maximum requirement semantics; one dense term per selected feed variable; an
  atomic two-constraint aggregate.
- Out of scope: objective/constraint construction for an optimization model, solver
  invocation, DFI construction, variable bound changes, unit conversion, DM basis,
  range/target/equality requirement semantics, and any legacy formulation path.

## Upstream dependencies

| Phase | Artifact used                      | Contract                                                                       |
| ----- | ---------------------------------- | ------------------------------------------------------------------------------ |
| 03    | Horse requirement snapshot and DFI | CP/DE requirement entries and daily DFI bounds                                 |
| 04    | `FormulationRequest`               | Selected feeds, horse reference, settings                                      |
| 05    | `validateFormulationRequest`       | Readiness gate; never bypassed by Phase 10                                     |
| 06    | `NormalizedFormulationInput`       | `kgAsFedPerDay`; feeds with `itemId`/`feedId`; `cpRequirement`/`deRequirement` |
| 07    | `FeedNutrientCoefficients`         | CP `g/kg` as-fed, DE `Mcal/kg` as-fed, source traceability                     |
| 08    | `DecisionVariable` set             | `kgAsFedPerDay`; `selectedItemId`, `sourceFeedId`, `variableId`                |
| 09    | DFI constraint                     | Separate immutable builder; Phase 10 does not read or alter it                 |

The Phase 10 input is:

```ts
interface NutrientConstraintGenerationInput {
  readonly normalized: NormalizedFormulationInput;
  readonly coefficients: FeedNutrientCoefficientsResult;
  readonly variables: DecisionVariableGenerationResult;
}
```

Counts and ID sets are cross-checked; arrays are never joined by position.

## Output contract

A successful aggregate returns two constraints with IDs `cp-daily-total` and
`de-daily-total`, `kind: "nutrient"`, and `quantityBasis:
"kgAsFedPerDay"`.

Each constraint contains:

- `bounds`: `lower`, `upper` (nullable), inclusivity flags, and `semantics`
  (`minimum` or `maximum`).
- `expressionUnit`: `g/day` for CP, `Mcal/day` for DE.
- `terms`: one dense term per variable, including explicit zeros, with
  `variableId`, `selectedItemId`, `sourceFeedId`, coefficient, coefficient unit,
  coefficient basis, and source-normalized traceability.
- `provenance`: generator version, canonical basis, requirement semantics/value/
  unit/time basis/basis/source/horse, and coefficient count.

A failure returns `constraints: null`, `metadata: null`, and all collected
diagnostics. Individual builders return a single-constraint result and do not
produce a partial aggregate.

## Requirement semantics and DE daily-total evidence

- `minimum` maps to `[value, null]`; `maximum` maps to `[null, value]`.
- `range`, `target`, equality-like semantics, and unknown semantics are rejected.
  The approved `Requirement<number>` contract carries one `value` and no upper/lower
  pair, so a range or equality target would require fabrication. A target is not
  automatically a minimum.
- CP must be `g/day`; DE must be `Mcal/day`. Concentration units (`Mcal/kg`,
  `g/kg`) and unresolved time bases are rejected. A daily total with a non-as-fed
  basis is rejected.
- Verified DE evidence: the upstream horse requirement for 500 kg
  `adult_average` is DE `16.7 Mcal/day` (reported `0.0334 Mcal/kg`), while CP is
  `630 g/day` (reported `0.63 kg`). Supplying DE as `Mcal/kg` is rejected upstream
  (Phase 03 partial, then Phase 06 `UNRESOLVED_DE_REQUIREMENT`), confirming that
  DE is a daily total in this engine. No per-kg DE assumption is made.

### Feed concentration vs daily contribution vs animal requirement

A feed coefficient is a concentration (`g/kg as-fed` or `Mcal/kg as-fed`). A
decision variable is a feed amount (`kg/day as-fed`). Their product is a daily
contribution (`g/day` or `Mcal/day`). The animal requirement is a daily total.
The constraint bounds the sum of daily contributions against the animal daily
total.

## Mathematical form and dimensional analysis

For each nutrient `n` and feed variable `x_i` in `kg/day as-fed`:

```text
expression_n = Σ_i c_{n,i} * x_i
```

- CP: `c_cp,i` in `g/kg as-fed`; `x_i` in `kg/day as-fed`; product in `g/day`.
- DE: `c_de,i` in `Mcal/kg as-fed`; `x_i` in `kg/day as-fed`; product in
  `Mcal/day`.

The constraint is `lower_n <= expression_n <= upper_n`, with nullable sides.
No rounding, clamping, tolerance, or unit conversion is applied. Zero
coefficients are retained as explicit terms. Term order follows the approved
variable order deterministically.

Missing values are never zero-filled. A missing requirement, coefficient set,
variable set, or per-feed coefficient is fatal; a zero coefficient or zero bound
is valid and is not replaced by a default.

## Identity, mapping, and provenance

- Association is by `selectedItemId`, not array order. Reordered variables or
  coefficients still map correctly.
- Counts must match across normalized feeds, coefficients, and variables.
- Duplicate `itemId`/`variableId`/selected-item IDs are fatal.
- Unknown coefficient IDs, missing coefficient/variable associations, and
  mismatched `sourceFeedId` identities are fatal.
- Coefficients must be as-fed and use `g/kg` or `Mcal/kg`; variables must be
  `kgAsFedPerDay` with the approved kind/domain/quantity basis.
- Provenance carries the requirement source, horse reference, semantics, value,
  unit, time basis, basis, and coefficient count. It does not carry solver or
  objective metadata.

## Error and failure behavior

The following codes are registered as blocking and are emitted by the builders:

`UNSUPPORTED_REQUIREMENT_SEMANTICS`, `UNRESOLVED_REQUIREMENT_TIME_BASIS`,
`UNKNOWN_REQUIREMENT_SEMANTICS`, `UNRESOLVED_MEASUREMENT_BASIS`,
`MISSING_COEFFICIENT_SET`, `MISSING_VARIABLE_SET`, `MISSING_NUTRIENT_COEFFICIENT`,
`UNKNOWN_NUTRIENT_ID`, `UNKNOWN_COEFFICIENT_ITEM_ID`,
`MISSING_COEFFICIENT_VARIABLE_ASSOCIATION`,
`INCONSISTENT_SELECTED_ITEM_IDENTITY`, `UNSUPPORTED_VARIABLE_QUANTITY`,
plus structural codes (`INVALID_REQUEST_STRUCTURE`, `EMPTY_FEED_LIST`,
`DUPLICATE_SELECTED_ITEM_ID`, `INCONSISTENT_REQUEST_COMPLETENESS`,
`NORMALIZATION_BASIS_CONFLICT`).

Aggregate atomicity: `ok === true` only when both individual builds succeed and
there are no blocking diagnostics. If either nutrient fails, the aggregate returns
`ok: false`, `constraints: null`, and all diagnostics; it never returns one valid
constraint alongside an invalid one. Individual failures are isolated: a CP
semantics error does not corrupt the DE builder result.

## Verification

- Targeted Phase 10 suite: 81 tests across 7 files, all passing.
- Full formulation suite: 690/690 tests across 47 files, all passing.
- Full core suite: 1754 tests passed; 5 pre-existing legacy suites fail because
  of pre-existing working-tree deletions (`Engine.test.ts`, `speciesData.test.ts`,
  and business-input-validation suites). These are unrelated to Phase 10.
- Typecheck: no formulation or Phase 10 errors; remaining `tsc` output is only the
  pre-existing legacy missing-module errors. Targeted formulation build succeeds
  (256.01 KB ESM / 84.44 KB declarations); full package build exits 1 only at
  pre-existing missing legacy modules, unrelated.
- Prettier clean on Phase 10 files; `git diff --check` clean; workflow audit PASS
  (0/0/0); `data:check`/`data:validate` PASS.
- Real pipeline integration: 500 kg `adult_average` with alfalfa + oats reaches
  `ok: true` through validation, normalization, coefficients, variables, Phase 09
  DFI (`7.5–10 kg/day`), and Phase 10 (CP `630 g/day`, DE `16.7 Mcal/day`), with
  CP/DE bounds and provenance intact.
- A concentration-unit DE requirement blocks upstream before Phase 10 and is not
  silently converted into a daily total.

## Limitations and Phase 11 handoff

- `range`, `target`, and equality-like semantics are not representable by the
  approved `Requirement<number>` contract; they are rejected rather than fabricated.
- Q7 (objective policy: feasibility vs cost) remains pending but does not block
  Phase 10. Phase 11 must not assume least-cost.
- Phase 11 is not implemented. Its handoff input is: stable feed variables and
  bounds, the Phase 09 DFI constraint, the Phase 10 CP/DE constraints with IDs,
  provenance, units, bounds, and supported semantics, all on the canonical
  `kgAsFedPerDay` basis, plus the explicit unresolved Q7 and range/equality items.
- No solver metadata, objective, or optimization model is produced.
