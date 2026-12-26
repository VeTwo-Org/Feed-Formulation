# Formulation Engine — Phase 11 (2026-12-26)

**Status: BLOCKED on the objective policy (Q7).** Structural solver-independent
model assembly is implemented and tested; the phase is not COMPLETE because no
executable objective policy has been approved and no cost/price/currency contract
exists. No default feasibility or cost objective is used.

## Objective

Merge the Phase 08 decision variables, Phase 09 DFI constraint, Phase 10 CP/DE
constraints, and an explicitly approved objective into one deterministic,
immutable, solver-independent model for later pre-solve analysis. Do not invoke a
solver, invent a cost/price/currency contract, or claim feasibility/optimality.

## Decision gate (Q7 / D6)

- Q7 remains `PENDING` in `docs/engine/units-and-bases.md`; D6 remains `undecided`
  in `docs/engine/decisions/decisions.md`.
- Options: (A) explicitly approved feasibility-only with a zero-objective
  representation; (B) an approved cost contract (currency, price basis, conversion
  path, missing-price policy); (C) undecided — keep the phase BLOCKED and implement
  only fail-closed structural assembly.
- Current choice: **C**. Structural assembly plus the fail-closed objective gate is
  implemented. An explicitly approved feasibility-only objective produces a
  zero-term `minimize` objective with `expressionUnit: "none"`; a cost objective
  requires an explicit contract. Missing/undecided objectives never fall back to
  zero.

## Scope and exclusions

- Horse only; canonical `kgAsFedPerDay` basis; CP/DE/DFI constraints from Phases
  08–10; one dense term per variable; atomic assembly.
- Excluded: solver invocation, LP/solver matrices, solution values, global
  feasibility/boundedness proofs, DM conversion, and objective policy invention.
  Phase 12 pre-solve validation is implemented separately and does not execute a
  solver; it also does not change scientific calculations/data/upstream contracts.

## Implementation

- `calc/formulation/model/types.ts` — model/objective/result contracts (minimal
  additions only).
- `calc/formulation/model/objective.ts` — fail-closed objective resolution
  (missing/undecided, explicit feasibility zero objective, cost-contract gate and
  validation, no defaults).
- `calc/formulation/model/assembly.ts` — atomic deterministic assembly, upstream
  acceptance, variable/constraint/objective validation, fixed ordering, deep
  cloning, deep freeze, structured failures.
- `calc/formulation/model/index.ts` — model entry point.
- `calc/formulation/index.ts` — exports model types and
  `assembleFormulationModel`/`resolveObjective`; no new public subpath.
- `calc/formulation/errors.ts` and `validation/diagnostics.ts` — Phase 11 error
  codes/blocking registration.
- `test/formulation/model/` — 4 files, 41 tests: structural assembly, ordering,
  bounds/units/provenance, frozen/deterministic/non-mutating models, reordered
  inputs, distinct identities, blocked upstream components, structural failures,
  objective gate, cost-contract validation, real 500 kg integration, and public API.

## Contracts

- Variables: Phase 08 `DecisionVariable` (`kg/day as-fed`, continuous, non-negative
  finite bounds, `upperBound >= lowerBound`, matching `coefficientSelectedItemId`).
- Constraints: fixed order `[dfi-total, cp-daily-total, de-daily-total]`; DFI
  `kg/day` with coefficient `1`; CP `g/day`; DE `Mcal/day`; all
  `kgAsFedPerDay`; dense one-term-per-variable coverage; nullable bounds mean
  unbounded; explicit zeros valid; missing values never zero-filled.
- Objective: feasibility-only is a zero-term `minimize` with `expressionUnit:
"none"` only when explicitly approved with a non-empty source; cost requires an
  explicit contract with currency, `kgAsFedPerDay` basis, direction, and exactly
  one finite price term per variable (zero allowed, negative not clamped).
- Model: variables in upstream order, constraints fixed `[DFI, CP, DE]`, objective
  terms in variable order, deep-cloned and deeply frozen, no solver indices,
  solution values, timestamps, randomness, or generated IDs.
- Atomicity: success returns a complete model/metadata; failure returns
  `model: null`/`metadata: null` and all diagnostics. No partial successful model.
- Reused IDs/identities: `feedQty:<selectedItemId>` variables, `dfi-total`,
  `cp-daily-total`, `de-daily-total`; association by stable IDs, never array
  position.

## Real-data evidence

The real 500 kg `adult_average` pipeline (alfalfa + oats + limestone) reaches
complete validation/normalization/coefficients/variables, Phase 09 DFI
(`7.5–10 kg/day`), and Phase 10 (CP `630 g/day`, DE `16.7 Mcal/day`). With no
objective, assembly is blocked with `MISSING_OBJECTIVE_POLICY` and no model. With
a test-only explicit feasibility approval, it assembles a 3-variable/3-constraint
model with preserved bounds/units/expressions and frozen output. A test-only cost
contract with coefficients `1/2/3` per TEST/kg evaluates to `6` at `(1,1,1)` and
is clearly labeled synthetic; it is not a production cost approval. The separate
10/10 as-fed fixture (`4 + 6 kg/day`, CP `120/80 g/kg`, DE `3/2 Mcal/kg`)
evaluates to DFI `10`, CP `960 g/day`, DE `24 Mcal/day`; a test-only
`2/3` currency/kg cost evaluates to `26`.

## Verification

- Targeted Phase 11: 41/41 across 4 files in `test/formulation/model/`.
- Full formulation: 731/731 across 51 files (Phases 01–11 regressions).
- Full core: 1795 passed; 5 test files fail because pre-existing working-tree
  deletions remove legacy modules (`calc/speciesData`, legacy `calc/engine`,
  `calc/solver`, `calc/validation/business-input`). Unrelated to Phase 11.
- Typecheck: no formulation/model errors; only the 14 pre-existing legacy
  missing-module errors remain. Targeted formulation build succeeds (424.44 KB ESM
  / 90.14 KB declarations); full package build exits 1 only at pre-existing missing
  legacy modules, unrelated.
- Prettier clean on changed/new files; `git diff --check` clean.
- Bazel `bazel build //packages/core:vitest //packages/core:pkg` → success.
  `bazel test //packages/core:vitest` → 1795 passed; the target fails only on the
  same 5 pre-existing legacy test files with missing modules (unrelated).
- Workflow audit PASS (0/0/0); `data:check`/`data:validate` PASS.

## Limitations

- Q7/D6 remain undecided; no production objective policy is approved. The phase
  stays BLOCKED until an explicit feasibility approval or a cost contract/source
  is provided.
- No cost/price/currency contract exists in the engine or `data/horse`; a cost
  objective without a contract is blocked (`MISSING_COST_CONTRACT`).
- `MISSING_PRICE_CONVERSION` and `UNSUPPORTED_OBJECTIVE_TYPE` are registered for
  future/runtime cases but are not emitted by the current fail-closed path.
- No solver, solver matrices, or solution values. Phase 12 is implemented for
  solver-independent pre-solve validation (infeasibility-only proofs and
  objective boundedness analysis), but it does not execute a solver or claim
  feasibility/optimality.

## Next phase

Phase 12 pre-solve validation and Phase 13 adapter/contract/real-backend
integration are COMPLETE. Stop after Phase 13; no Phase 14/15. Phase 11 can be
marked COMPLETE only after an explicit objective decision (feasibility approval
or approved cost contract/source), a passing full gate set, and documentation
synchronization. Phase 12 validates assembled models and proves infeasibility
only; it does not require Q7 for structural or feasibility analysis, but Phase 11
still requires Q7/D6 for an executable production objective. Phase 13 does not
choose/default a production objective and remains blocked on Q7/D6 for
production default execution.

**Documentation gap:** Phases 07–09 now have reports
(`phase-07-nutrient-coefficient-generation.md`,
`phase-08-decision-variables.md`, `phase-09-dfi-constraint.md`); that gap is
closed and is not restated here.
