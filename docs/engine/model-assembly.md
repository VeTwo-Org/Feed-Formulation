# Formulation Engine — Phase 11 Objective and Solver-Independent Model Assembly

**Status: BLOCKED on the objective policy (Q7).** Structural model assembly is
implemented and tested. The phase is not COMPLETE because no executable objective
policy has been approved and no cost/price/currency contract exists.

**Plan:** `.kilo/plans/1798299582816-phase-11-objective-model-assembly.md`
(Phase 11/16 — objective contract and solver-independent model assembly).

## 1. Scope and decision gate

Phase 11 merges the Phase 08 decision variables, Phase 09 DFI constraint, Phase 10
CP/DE constraints, and an explicitly approved objective into one deterministic,
immutable, solver-independent model. It does not invoke HiGHS/GLPK or any other
solver, does not build solver-specific matrices, and does not claim feasibility,
optimality, or a solution.

The objective policy remains a product decision:

- **Q7** is `PENDING` in `docs/engine/units-and-bases.md`.
- **D6** is `undecided` in `docs/engine/decisions/decisions.md`.
- The options are in `docs/engine/horse-capabilities.md`.

The phase therefore implements the safe structural subset plus a fail-closed
objective gate:

| Objective input                                                      | Result                                                                                    |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| missing (`undefined`)                                                | blocked `MISSING_OBJECTIVE_POLICY`; no model                                              |
| `{ policy: "undecided" }`                                            | blocked `OBJECTIVE_POLICY_UNRESOLVED`; no model                                           |
| `{ policy: "cost", approvalSource }` with no contract                | blocked `MISSING_COST_CONTRACT`; no model                                                 |
| `{ policy: "cost", ..., contract }` with an explicit, valid contract | assembles a cost objective (test/synthetic contracts only; no production contract exists) |
| `{ policy: "feasibility", approved: true, approvalSource }`          | assembles an explicit zero-term `minimize` objective with `expressionUnit: "none"`        |
| any other/unrecognized policy                                        | blocked `UNSUPPORTED_OBJECTIVE_TYPE`; no model                                            |

A zero objective is never an implicit fallback. Missing prices never trigger a
feasibility-only objective. Feasibility-only requires an explicit approval and a
non-empty `approvalSource`. Cost requires an explicit contract with currency,
quantity basis, direction, and exactly one finite price term per selected variable.
No default price, exchange rate, universal moisture assumption, or missing-price
policy is invented.

## 2. Model contract

```text
FormulationModel
├── variables: readonly DecisionVariable[]              // Phase 08, upstream order
├── constraints: readonly LinearConstraint[]            // fixed [dfi-total, cp-daily-total, de-daily-total]
├── objective: LinearObjective                          // explicit policy/direction/terms/provenance
└── metadata: ModelMetadata
```

`LinearConstraint` is the narrow common view of `DailyFeedIntakeConstraint` and
`NutrientConstraint`: stable `id`, `kind`, nutrient (for CP/DE), expression unit,
`kgAsFedPerDay` basis, nullable or numeric bounds, and dense
`LinearConstraintTermRef` entries (`variableId`, `coefficient`). The full upstream
constraint objects are preserved in the model (including DFI terms and CP/DE
provenance); the narrow view is used for structural validation and the public
contract.

`LinearObjective`:

- **Feasibility-only:** `policy: "feasibility"`, `direction: "minimize"`,
  `terms: []`, `expressionUnit: "none"`, provenance
  `{ policy: "feasibility", approvalSource }`.
- **Cost:** `policy: "cost"`, explicit `minimize`/`maximize`, terms in variable
  order, `expressionUnit` = contract currency, provenance
  `{ policy: "cost", approvalSource }`. Each term carries
  `{ variableId, coefficient, unit: currency, provenance: approvalSource }`.

`ModelMetadata` is `assemblyVersion: "1.0"`, `canonicalQuantityBasis:
"kgAsFedPerDay"`, `variableCount`, `constraintCount: 3`, `objectivePolicy`, and
provenance for variables (`phase-08-decision-variables`), DFI
(`phase-09-daily-feed-intake`), nutrients (`phase-10-cp-de`), and the objective.

Assembly is atomic: success returns a deep-cloned, deeply frozen model and metadata;
failure returns `model: null` and `metadata: null` with all diagnostics, blocking
entries, and warnings. There is no partial successful model.

## 3. Assembly procedure

1. **Accept upstream results.** Require successful, non-empty variable/DFI/nutrient
   sets with no blocking diagnostics. Reject failed or partial upstream state and
   carry all upstream diagnostics. Missing pieces map to
   `MISSING_VARIABLE_SET`, `MISSING_DFI_CONSTRAINT`, `MISSING_CP_CONSTRAINT`, or
   `MISSING_DE_CONSTRAINT`.
2. **Validate variables.** Non-empty; unique `variableId`/`selectedItemId`;
   `kind: "feedQuantity"`, `domain: "continuous"`, `kg/day`,
   `kgAsFedPerDay`; `coefficientSelectedItemId === selectedItemId`; finite,
   non-negative lower bound; `null` or finite upper bound with
   `upperBound >= lowerBound`.
3. **Validate constraints.**
   - DFI: id `dfi-total`, kind `daily-feed-intake`, `kg/day`,
     `kgAsFedPerDay`, finite non-negative bounds with `lower <= upper`, term
     coefficient `1`, dense coverage of every variable exactly once, and matching
     `selectedItemId` identities.
   - CP/DE: exact ids (`cp-daily-total`/`de-daily-total`), kind `nutrient`,
     nutrient identity, expression units `g/day`/`Mcal/day`, basis
     `kgAsFedPerDay` (including provenance basis), nullable/finite non-negative
     bounds with `lower <= upper` and explicit inclusivity, dense coverage, finite
     non-negative coefficients, and matching `selectedItemId`/`sourceFeedId`
     identities.
4. **Resolve the objective** with the fail-closed matrix in section 1. Cost terms
   are associated by stable `variableId`; duplicates/unknown/missing references are
   rejected, coefficients must be finite (zero is explicit and valid; negative
   values are not clamped), currency/quantity basis must match, and terms are
   reordered into variable order.
5. **Build the model deterministically.** Variables in upstream order; constraints
   fixed `[DFI, CP, DE]`; objective terms in variable order. Deep-clone data (no
   upstream nested references), copy provenance/units, add no timestamps,
   randomness, generated ids, solver indices, or solution values, then deep-freeze.
6. **Return atomically.** Success only when all checks pass; otherwise `model: null`
   and every diagnostic. Diagnostics are deduplicated/sorted by the shared
   `collectDiagnostics` helper; blocking entries drive readiness.

The assembly is pure and deterministic: repeated calls produce equivalent models,
inputs are not mutated, and reordered upstream arrays are accepted as long as the
component identities remain consistent. The canonical basis is
`kgAsFedPerDay`; variables are `kg/day as-fed`; coefficients are `g/kg` or
`Mcal/kg` as-fed; expressions are `g/day` or `Mcal/day`. No DM conversion or unit
conversion is performed.

## 4. Worked model example (as-fed, test-only)

Two synthetic feeds (not recommendations):

| Feed | Quantity (kg/day as-fed) | CP (g/kg as-fed) | DE (Mcal/kg as-fed) |
| ---- | -----------------------: | ---------------: | ------------------: |
| A    |                        4 |              120 |                   3 |
| B    |                        6 |               80 |                   2 |

Variables `x_A`, `x_B` (kg/day as-fed):

```text
DFI:  1*x_A + 1*x_B        in [10, 10] kg/day
CP:  120*x_A + 80*x_B      >= 960 g/day
DE:  3*x_A + 2*x_B         >= 24 Mcal/day
```

At `(x_A, x_B) = (4, 6)`:

```text
DFI = 4 + 6               = 10 kg/day
CP  = 480 + 480           = 960 g/day
DE  = 12 + 12             = 24 Mcal/day
```

These values are test fixtures, not feed recommendations. The prompt example labels
quantities `kg DM/day`; this engine is `kgAsFedPerDay`, so the example uses as-fed
units/basis. A DM model would require an explicit approved DM conversion contract
and is out of scope.

A test-only cost contract `2`/`3` currency per kg as-fed gives
`2*4 + 3*6 = 26` currency. No production cost/price/currency contract exists; the
default cost input is blocked with `MISSING_COST_CONTRACT`.

## 5. Errors and diagnostics

Phase 11 adds the following codes to `errors.ts` and `BLOCKING_CODES` in
`validation/diagnostics.ts`:

| Code                                    | Trigger                                                                                                                                                                 |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `INVALID_MODEL_INPUT`                   | Malformed/unknown structure, wrong DFI/nutrient id or kind, non-unit DFI coefficient, missing dense coverage, invalid CP/DE coefficient, or other structural violation. |
| `MISSING_DFI_CONSTRAINT`                | DFI result/constraint is missing, unsuccessful, or null.                                                                                                                |
| `MISSING_CP_CONSTRAINT`                 | CP constraint is missing from a successful set or the set is unsuccessful.                                                                                              |
| `MISSING_DE_CONSTRAINT`                 | DE constraint is missing from a successful set or the set is unsuccessful.                                                                                              |
| `DUPLICATE_MODEL_ID`                    | Duplicate variable/selected-item/constraint term/objective term ids.                                                                                                    |
| `UNKNOWN_MODEL_VARIABLE`                | A constraint or objective term references an unknown variable.                                                                                                          |
| `MISSING_OBJECTIVE_POLICY`              | Objective input is missing, feasibility approval is absent/empty, or a cost contract lacks an approval source.                                                          |
| `OBJECTIVE_POLICY_UNRESOLVED`           | Objective policy is `undecided`.                                                                                                                                        |
| `UNSUPPORTED_OBJECTIVE_TYPE`            | Runtime-unrecognized objective policy.                                                                                                                                  |
| `UNSUPPORTED_OBJECTIVE_DIRECTION`       | Cost contract direction is not `minimize`/`maximize`.                                                                                                                   |
| `MISSING_OBJECTIVE_COEFFICIENT`         | Cost contract has no terms, a missing/invalid term, or a missing price for a selected variable.                                                                         |
| `NON_FINITE_OBJECTIVE_COEFFICIENT`      | Objective coefficient is not finite.                                                                                                                                    |
| `INCOMPATIBLE_OBJECTIVE_CURRENCY`       | Objective/term currency differs from the contract or is empty.                                                                                                          |
| `INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS` | Objective/term basis is not `kgAsFedPerDay`.                                                                                                                            |
| `MISSING_PRICE_CONVERSION`              | Reserved for a future approved contract requiring a currency/basis conversion; not emitted by the current fail-closed path.                                             |
| `MISSING_COST_CONTRACT`                 | Cost objective has no explicit contract.                                                                                                                                |
| `INVALID_MODEL_BOUNDS`                  | Variable/constraint bounds are non-finite, negative where invalid, or have `lower > upper`.                                                                             |
| `INCONSISTENT_MODEL_IDENTITY`           | `coefficientSelectedItemId`, DFI/term `selectedItemId`, or CP/DE `selectedItemId`/`sourceFeedId` mismatches.                                                            |
| `UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY` | Wrong nutrient identity, expression unit, quantity basis, or provenance basis.                                                                                          |

Reused codes include `MISSING_VARIABLE_SET`, `UNSUPPORTED_VARIABLE_QUANTITY`,
`NON_FINITE_NUMERIC_VALUE`, and `INVALID_REQUEST_STRUCTURE` from earlier phases.
All Phase 11 codes are blocking. Missing values are never zero-filled; explicit
zero coefficients/bounds are valid where the contract permits.

## 6. Phase 11 versus Phase 12 ownership

**Phase 11 (this phase):** structural model assembly only — variable/constraint
identity, bounds, units/bases, dense coverage, objective terms, provenance,
determinism, immutability, and structured failures. It does not determine whether
the model is globally feasible or bounded.

**Phase 12 (implemented):** `validateFormulationModel()` over an assembled
`FormulationModel` adds solver-independent pre-solve structural validation, exact
rational bound tightening, infeasibility-only proofs, and objective boundedness
analysis. It does not invoke a solver, build solver matrices, extract solutions,
or claim feasibility/optimality. Phase 11 remains BLOCKED on Q7/D6 for an
executable production objective; Phase 12 does not require an executable objective
for structural/feasibility analysis.

## 7. Verification and limitations

**Implemented:** `model/types.ts`, `model/objective.ts`,
`model/assembly.ts`, `model/index.ts`; exports from
`calc/formulation/index.ts` and the `"./formulation"` subpath; tests in
`test/formulation/model/` (4 files, 41 tests). No solver, no new public subpath,
no changes to scientific calculations, data, or upstream phase contracts.

**Verification (actual runs):**

- `pnpm --dir packages/core exec vitest run test/formulation/model` → 4 files,
  41/41 passed.
- `pnpm --dir packages/core exec vitest run test/formulation` → 54 files,
  754/754 passed (Phases 01–12 regressions).
- `pnpm --dir packages/core exec vitest run` → 1818 passed; 5 test files fail
  because pre-existing working-tree deletions remove legacy modules
  (`calc/speciesData`, legacy `calc/engine`, `calc/solver`,
  `calc/validation/business-input`). These failures are unrelated to Phase 11/12.
- `pnpm --dir packages/core run check-types` → only pre-existing legacy
  missing-module errors; no `calc/formulation/model` or validation errors.
- `pnpm --dir packages/core run test:types` → same pre-existing legacy errors;
  no new test-file errors.
- Targeted formulation build (`tsup calc/formulation/index.ts --format esm,cjs
--dts`) → 485.89 KB ESM / 93.33 KB declarations, success.
- `pnpm --dir packages/core workflow:audit` → PASS (0/0/0).
- `pnpm data:check` / `pnpm data:validate` → PASS.
- Bazel: `bazel build //packages/core:vitest` PASS. `bazel test
//packages/core:vitest` runs the full suite (1859 tests passed); the target
  still exits 1 only because 5 pre-existing legacy suites fail to load missing
  modules (`calc/speciesData`, legacy `calc/engine`/`calc/solver`, and
  `calc/validation/business-input`), with no new Phase 13 failures. New files are
  covered by existing `calc/**/*.ts` and `test/**/*.test.ts` globs.
- Prettier clean on changed/new files; `git diff --check` clean.

**Limitations / blockers:**

- Q7/D6 remain undecided; no production objective policy is approved. Phase 11
  stays BLOCKED until an explicit feasibility approval or a cost contract/source
  is provided.
- No cost/price/currency contract exists in the engine or `data/horse`; a cost
  objective without an explicit contract is blocked.
- `MISSING_PRICE_CONVERSION` and `UNSUPPORTED_OBJECTIVE_TYPE` are registered for
  future/runtime cases but are not emitted by the current fail-closed path.
- No solver, no solver-specific matrices, no solution values, and no
  feasibility/optimality proof. Phase 12 proves infeasibility only; it never
  proves feasibility, boundedness of the region in general, or optimality.

## 8. Phase 12 — pre-solve validation (implemented)

`validateFormulationModel(model)` accepts an assembled `FormulationModel` and
returns `ok`/`valid`/`model`/`diagnostics`/`blocking`/`warnings`/`analysis`. It
runs structural validation first; on blocking structural errors it skips analysis
and returns `model: null`. Otherwise it runs exact rational interval analysis:

- `tightenBounds` derives upper bounds from finite constraint upper bounds and
  non-negative coefficients, iterating to a fixed point; negative coefficients do
  not tighten.
- `constraintRange` computes safe min/max over the tightened box; a variable
  lower greater than its tightened upper, or a constraint whose min exceeds its
  upper or max falls below its lower, proves infeasibility.
- `analyzeFeasibility` returns only `"proven-infeasible"` or `"unknown"`; it never
  returns `"proven-feasible"`. Unknown feasibility still yields success.
- `analyzeObjective` reports `"bounded"`, `"unbounded"`, or `"unknown"` with
  side/direction-specific `boundedForDirection`; unboundedness is a warning.
- `MODEL_INFEASIBLE_PROVEN` is added to `BLOCKING_CODES` and makes the result
  `ok:false`, `valid:false`, `model:null`. `OBJECTIVE_UNBOUNDED` is a warning.
- Validation does not mutate or freeze the input; on success it returns the same
  model reference. No new IDs/timestamps/solver metadata/solution values.

Full behavior contracts and evidence:
`docs/engine/phases/phase-12-pre-solve-validation.md`.

**Phase 11/12 handoff:** the assembled model contract, objective policy/units,
stable IDs, explicit bounds, provenance/diagnostics, and the unresolved
Q7/cost-contract status are provided above and in
`docs/engine/phases/phase-11-objective-model-assembly.md`. Phase 12 owns global
pre-solve feasibility analysis, not structural validity. Phase 11 remains BLOCKED
on Q7/D6 for an executable production objective; Phase 12 is COMPLETE.

## 9. Phase 13 — HiGHS solver adapter and result contract (implemented)

Phase 13 consumes a Phase 12-validated `FormulationModel` and adds the solver
adapter/result contract in `calc/formulation/solver/`:
`solveFormulationModel(model, options?, backend?)` is exported through
`calc/formulation/index.ts` / the existing `"./formulation"` subpath. It
validates a deep-frozen snapshot, enforces the Phase 12 gate (no backend call on
gate failure/proven infeasibility), translates to neutral `SolverInput` and sparse
CSC HiGHS `ModelData`, executes HiGHS through its persistent lifecycle, maps
native statuses to domain outcomes, extracts/verifies a primal, separates
`candidate` from `accepted`, and returns a deeply frozen diagnostic result.

Key contracts:

- `ok` is true iff `outcome === "optimal"` and `accepted` is present; callers
  must branch on `outcome`.
- `candidate` is an unverified primal and is never accepted; `accepted` exists
  only for a verified optimal solution.
- Gate failure/proven infeasibility returns no backend call; translation,
  backend, malformed-result, and verification failures return diagnostic results
  with no accepted solution.
- Verification uses the backend primal feasibility tolerance for bounds and
  constraints and a documented epsilon-scaled objective recompute tolerance;
  missing/non-finite primitives are malformed, not candidates; no relaxation,
  retry, zero-fill, or value adjustment.
- The adapter is LP/continuous-only, uses the existing `highs` dependency
  (`^1.16.1`), adds no new dependency/public subpath, and does not choose/default
  an objective or resolve Q7/D6. Phase 14 separately adds solver-independent
  reconstruction/verification in `calc/formulation/resultReconstruction/`.
- The adapter never reuses/import/wraps/executes legacy `calc/solver/` or legacy
  `calc/engine` code. Phase 14 also does not rerun the solver or reuse legacy code.

Real-data evidence: the 500 kg `adult_average` feasibility model (3 variables/3
constraints; CP 630 g/day, DE 16.7 Mcal/day, DFI 7.5–10 kg/day) solves to
`optimal` with objective 0 and verified constraints; a test-only cost contract
(`1/2` per TEST/kg) solves to objective 8 at `(feedQty:item-a=8,
feedQty:item-b=0)` deterministically. Fake-backend tests cover gate refusal,
status mapping, malformed/non-finite results, verification failure with
candidate/no accepted, option validation, backend exceptions, snapshot/freeze,
and no solver metadata.

Verification: targeted 41/41; full formulation 846/846 (67 files); full core
1893 passed with the same 5 pre-existing legacy suite failures from pre-existing
working-tree deletions; typecheck/test:types only pre-existing legacy
missing-module errors; targeted formulation build succeeds (577.72 KB ESM /
582.22 KB CJS / 106.77 KB declarations, ESM+CJS+DTS); circular check PASS
(116 files, 12 pre-existing warnings); workflow audit PASS (0/0/0);
`data:check` PASS; Prettier clean; `git diff --check` clean. Bazel build PASS;
Bazel test runs the full suite with 1893 passes and only the same 5 pre-existing
legacy suite failures; new files are covered by existing globs.

Limitations: Phase 13 itself performs no solution reconstruction/feed
quantities/nutrient totals/presentation; Phase 14 now provides that reconstruction
for its scope. Phase 13 has no production default objective or execution until
Q7/D6; alternate optima are not asserted by quantity; no DM conversion/rounding/
clamping/zero-filling; no solver metadata in the model; no feasibility/optimality
proof beyond the verified optimal result and Phase 12 infeasibility-only analysis.
`SOLVER_GATE_NOT_READY`/`SOLVER_STATUS_UNSUPPORTED` are registered but not emitted.

**Phase 11/13/14/15 handoff:** Phase 13 provides the executed/verified solver result;
Phase 14 reconstructs and independently verifies an accepted result with explicit
as-fed/DM output, feed quantities, CP/DE/cost contributions, objective, and checks.
Phase 14 does not rerun the solver. Phase 15 consumes the Phase 14 outcome through
`buildFormulationPresentation` to produce a shared raw/display formulation or
table-free failure model; it does not recalculate or rerun anything. Phase 11 remains
BLOCKED on Q7/D6 for an executable production objective; Phase 16 is not
implemented. Full contract/examples/limitations/handoff:
`docs/engine/solver-adapter.md`,
`docs/engine/result-reconstruction.md`,
`docs/engine/phases/phase-14-result-reconstruction.md`, and
`docs/engine/phases/phase-15-shared-presentation-model.md`.
