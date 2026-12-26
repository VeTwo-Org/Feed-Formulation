# Formulation Engine — Phase 13 HiGHS Solver Adapter

**Status:** COMPLETE for the adapter, result contract, real HiGHS integration,
and test coverage. Phase 11 remains BLOCKED on Q7/D6 for an executable
production objective; Phase 13 does not change that objective policy.

## Scope

Phase 13 adds a production-shaped HiGHS adapter and an explicit solver result
contract for the Phase 11 `FormulationModel`. The adapter:

- validates a deep-frozen snapshot with the existing Phase 12 gate before any
  solver call;
- translates the model to a neutral `SolverInput` and to HiGHS `ModelData`
  (LP/continuous only);
- executes HiGHS through the persistent API with explicit option handling and
  lifecycle cleanup;
- maps backend statuses to domain outcomes without inventing a feasibility or
  optimality result;
- extracts a primal, verifies it against the model, and separates an unverified
  `candidate` from an `accepted` verified optimal solution;
- returns a fully diagnostic `SolverResult` for gate, translation, backend,
  result, verification, limit, interruption, infeasibility, unboundedness, and
  error outcomes.

Out of scope: choosing or defaulting an objective policy, resolving Q7/D6,
production default execution, solution reconstruction into feed quantities,
nutrient totals, requirement comparisons, presentation, Phase 15/16, and any
reuse/execution of legacy formulation or solver code.

## Public API

Public exports are additive through the existing `calc/formulation/index.ts`
and `"./formulation"` subpath; there is no new public subpath or package.

```ts
import { solveFormulationModel } from '@vetwo/feed-core/formulation';
import type {
  SolveFormulationModelOptions,
  SolverBackend,
  SolverBackendResult,
  SolverCandidateSolution,
  SolverOutcome,
  SolverResult,
  SolverAcceptedSolution,
  SolverInput,
  SolverBackendStatus,
} from '@vetwo/feed-core/formulation';
```

`solveFormulationModel(model, options?, backend?)` is the public entry point.
The optional third argument exists for dependency injection/tests; the default
is the HiGHS backend. There is no silent fallback from HiGHS to a fake or
legacy backend.

`SolveFormulationModelOptions` exposes only `timeLimitSeconds` (optional,
finite, positive, no default). Invalid options return
`SOLVER_INVALID_OPTIONS` with outcome `error` and no backend call.

`SolverInput` is the neutral representation: variables with stable IDs and
nullable upper bounds, constraints with nullable bounds and indexed terms, and
an explicit minimize/maximize objective. HiGHS-specific types do not appear in
the public result contract.

`SolverBackend` is the injectable boundary:
`id`, `version`, and `solve(input, options): Promise<SolverBackendResult>`.
`SolverBackendResult` carries a neutral `SolverBackendStatus`, an optional
objective value, an optional primal vector, a primal-availability flag,
primal/dual tolerances, optional backend version/message.

## Result semantics

`SolverResult.ok` is true only when `outcome === "optimal"` and `accepted` is
non-null. Callers must branch on `outcome`, not on `ok` alone, because
definitive negative outcomes also return `ok: false`.

| Field          | Meaning                                                                                                                                                                                                                |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ok`           | True iff an accepted optimal solution exists.                                                                                                                                                                          |
| `outcome`      | `optimal`, `infeasible`, `unbounded`, `infeasibleOrUnbounded`, `limitReached`, `interrupted`, `unknown`, `verificationFailed`, `gateFailed`, `translationFailed`, `backendUnavailable`, `malformedResult`, or `error`. |
| `candidate`    | Unverified primal when the backend supplied one and it maps safely; never accepted. `null` when no usable primal is available.                                                                                         |
| `accepted`     | Present only for an optimal solution that passed full verification.                                                                                                                                                    |
| `model`        | Deep-frozen validated snapshot when validation passed; `null` when the gate rejects the input.                                                                                                                         |
| `validation`   | Internal Phase 12 validation result, including gate diagnostics; `null` when the input could not be snapshotted.                                                                                                       |
| `diagnostics`  | Deduplicated/sorted diagnostics; empty on successful optimal/infeasible/unbounded results unless a specific backend/verification diagnostic applies.                                                                   |
| `backend`      | `{ id, version }` when a backend ran; `null` when the backend was not invoked.                                                                                                                                         |
| `options`      | Normalized options; `timeLimitSeconds` is `null` when omitted.                                                                                                                                                         |
| `failureStage` | `options`, `gate`, `translation`, `backend`, `result`, `verification`, or `null`.                                                                                                                                      |

Outcome/acceptance/candidate behavior:

| Situation                                           | `outcome`            | `accepted` | `candidate`       | Backend called |
| --------------------------------------------------- | -------------------- | ---------- | ----------------- | -------------- |
| Optimal and verified                                | `optimal`            | Yes        | No                | Yes            |
| Optimal but verification fails                      | `verificationFailed` | No         | Yes               | Yes            |
| Gate rejects structurally                           | `gateFailed`         | No         | No                | No             |
| Gate proves infeasibility                           | `infeasible`         | No         | No                | No             |
| Backend infeasible                                  | `infeasible`         | No         | No                | Yes            |
| Backend unbounded with primal                       | `unbounded`          | No         | Yes               | Yes            |
| Backend unbounded without usable primal             | `unbounded`          | No         | No                | Yes            |
| Limit/iteration/solution-count/bound/target reached | `limitReached`       | No         | Yes when mappable | Yes            |
| Interrupted                                         | `interrupted`        | No         | Yes when mappable | Yes            |
| Unknown backend status                              | `unknown`            | No         | Yes when mappable | Yes            |
| Not set/empty/malformed result                      | `malformedResult`    | No         | No                | Yes            |
| Backend error/status                                | `backendUnavailable` | No         | No                | Yes            |
| Translation/snapshot failure                        | `translationFailed`  | No         | No                | No             |
| Invalid options                                     | `error`              | No         | No                | No             |

`infeasible` from the gate or backend has no fabricated candidate. For other
non-optimal statuses, a safely mappable primal is exposed as `candidate` only;
it is never accepted. `SOLVER_GATE_NOT_READY` and `SOLVER_STATUS_UNSUPPORTED`
are registered taxonomy entries but are not emitted by the current fail-closed
path.

## Gate, snapshot, and execution

1. `solveFormulationModel` validates options first. Invalid options return
   `SOLVER_INVALID_OPTIONS` with `outcome: "error"` and
   `failureStage: "options"`; no model snapshot or backend call.
2. The submitted model is `structuredClone`d and deep-frozen into a snapshot.
   The caller's model is not mutated or frozen. The snapshot is what Phase 12
   validates and what the backend receives conceptually.
3. `validateFormulationModel(snapshot)` is the single readiness gate. A proven
   infeasible result returns `outcome: "infeasible"` with the validation
   diagnostics and no backend call; any other blocking gate failure returns
   `gateFailed` with the validation diagnostics and no backend call.
4. A passing snapshot is translated. Translation rejects non-continuous/
   unsupported models, empty variable/constraint sets, unknown/duplicate IDs,
   duplicate constraint/objective terms, non-finite values, invalid bounds,
   invalid objective directions, and dense-coverage/identity problems with
   `SOLVER_TRANSLATION_FAILED`; it does not throw for expected translation
   failures.
5. The backend receives the translated neutral input and explicit options. A
   thrown backend error, a backend error status, or an unavailable/loadable
   model failure returns `backendUnavailable` with `SOLVER_BACKEND_UNAVAILABLE`.
6. Backend statuses are mapped to neutral statuses; `notSet`/`empty` are
   `malformedResult` with `SOLVER_RESULT_MALFORMED`.
7. For `optimal`, the primal must be present, finite, length-complete, and have
   a finite objective; otherwise the result is `malformedResult` with no
   candidate/accepted.
8. Verification runs only for `optimal`; see below. A verification failure keeps
   the candidate, returns `verificationFailed` with
   `SOLVER_VERIFICATION_FAILED`, and never accepts.
9. Successful optimal results return `accepted` with verification evidence, no
   diagnostics, `failureStage: null`, and the validated snapshot/model.

## Translation

`translateModel(model)` is deterministic and preserves:

- variable order and stable `feedQty:<selectedItemId>` IDs;
- the fixed `[dfi-total, cp-daily-total, de-daily-total]` constraint order;
- the objective direction and objective terms in variable order;
- variable bounds (`0`/finite lower, finite or `null` upper);
- constraint lower/upper bounds and dense indexed terms;
- the explicit objective coefficients and scale.

The HiGHS conversion uses sparse CSC/CSR `ModelData`, column/row names, bounds,
and objective sense. It never adds integrality, Hessians, solver metadata,
generated IDs, timestamps, or solution values. It is LP-only: non-continuous
domains, integrality, Hessians, and unsupported structures are rejected rather
than approximated. Explicit zeros are preserved where required for dense
coverage; missing values are never zero-filled or inferred.

## Verification

Verification checks the extracted primal against the translated model:

- all variable IDs/length/finite values are required; missing, extra-length,
  or non-finite values make the result `malformedResult` with no
  candidate/accepted;
- variable bounds use the backend's primal feasibility tolerance and ignore
  infinite upper bounds;
- every constraint activity is recomputed and checked against its lower/upper
  bounds with the same primal feasibility tolerance;
- the objective is recomputed from the objective terms and compared with the
  backend-reported objective using a documented floating-point tolerance:
  `max(Number.EPSILON, Number.EPSILON * max(64, termCount + 2) * scale)`,
  where `scale` is the larger absolute value of the reported/recomputed
  objectives;
- non-finite reported/recomputed objectives fail closed;
- any bound/constraint/objective failure keeps the candidate, returns
  `verificationFailed` with `SOLVER_VERIFICATION_FAILED`, names the first
  failing field/constraint/variable, and does not retry with relaxed
  tolerances or adjust values.

The verification result exposes `variableCount`, `constraintCount`,
`objectiveRecomputed`, `objectiveReported`, `bounds`, `constraints`,
`primalFeasibility`, `dualFeasibility`, and the objective recompute tolerance.
Dual feasibility is exposed; the primal checks use the primal tolerance. This
is a numerical verification of a submitted solution, not a solver/model
relaxation or a scientific acceptance tolerance.

## Status mapping

HiGHS native statuses are mapped by the backend to neutral `SolverBackendStatus`
values; the adapter maps those to `SolverOutcome`.

| Native/neutral status                            | `SolverOutcome`                            | Accepted               | Candidate                                      |
| ------------------------------------------------ | ------------------------------------------ | ---------------------- | ---------------------------------------------- |
| Optimal (7)                                      | `optimal`                                  | if verification passes | if verification fails                          |
| Infeasible (8)                                   | `infeasible`                               | No                     | No fabricated candidate                        |
| Unbounded (10)                                   | `unbounded`                                | No                     | Only if the backend supplies a mappable primal |
| Primal infeasible or unbounded (9)               | `infeasibleOrUnbounded`                    | No                     | Only if mappable                               |
| Bound/target reached (11/12)                     | `limitReached`                             | No                     | Only if mappable                               |
| Time limit (13)                                  | `limitReached`                             | No                     | Only if mappable                               |
| Iteration limit (14)                             | `limitReached`                             | No                     | Only if mappable                               |
| Solution count limit (16)                        | `limitReached`                             | No                     | Only if mappable                               |
| Interrupted (17)                                 | `interrupted`                              | No                     | Only if mappable                               |
| Unknown (15)                                     | `unknown`                                  | No                     | Only if mappable                               |
| Not set (0) / Empty (6)                          | `malformedResult`                          | No                     | No                                             |
| Load/model/presolve/solve/postsolve errors (1–5) | `backendUnavailable`                       | No                     | No                                             |
| Unmapped status                                  | `unknown` with `SOLVER_STATUS_UNSUPPORTED` | No                     | No                                             |

`SOLVER_STATUS_UNSUPPORTED` is registered but not emitted by the current
backend mapping; unmapped statuses use the documented fallback.

## Real-data evidence

- The real 500 kg `adult_average` feasibility model (3 variables, 3 constraints;
  CP 630 g/day, DE 16.7 Mcal/day, DFI 7.5–10 kg/day) solves to `optimal` with
  objective 0, accepted verification, satisfied constraints, a deep-frozen
  validated snapshot, and the original model not mutated/frozen. Alternate
  optima are not asserted by feed quantity.
- A test-only cost model with prices `1/2` per TEST/kg (explicit test contract,
  not production) solves to objective 8 at `(feedQty:item-a=8,
feedQty:item-b=0)`; repeated solves are deterministic for this unique
  optimum.
- A fake backend exercises gate refusal without a backend call, all
  non-optimal statuses, malformed/non-finite results, verification failures,
  option validation, backend exceptions, result snapshots/freeze, and the
  absence of solver metadata.

## Limitations

- No solution reconstruction, feed quantities, nutrient totals, requirement
  comparisons, presentation, or Phase 15/16 behavior. Phase 14 separately
  performs solver-independent reconstruction/verification.
- No production default execution until Q7/D6 approves an objective policy and
  any required source/contract. Explicit feasibility approvals or explicit
  test-only cost contracts make the validated model executable for verification;
  that is not a production objective decision.
- Alternate optima are not asserted by quantity; only constraints/objective are
  asserted for non-unique fixtures.
- No DM conversion, rounding, clamping, zero-filling, solver-matrix retention,
  or solver metadata in the model.
- `highs` is the existing dependency, already present in the core; its package
  range was updated from `^1.14.2` to `^1.16.1` to cover the persistent API,
  with no new dependency added.
- Bazel: `bazel build //packages/core:vitest` PASS. `bazel test
//packages/core:vitest` runs the full suite (1859 tests passed); the target
  still exits 1 only because 5 pre-existing legacy suites fail to load missing
  modules (`calc/speciesData`, legacy `calc/engine`/`calc/solver`, and
  `calc/validation/business-input`), with no new Phase 13 failures. New files are
  covered by existing `calc/**/*.ts` and `test/**/*.test.ts` globs. Pre-existing legacy typecheck errors remain unrelated.

## Phase 14 handoff

Phase 13 provides a validated, executed, verified solver result. Phase 14 is
COMPLETE for its scope: `computeModelFingerprint` and
`reconstructSolverResult` in `calc/formulation/resultReconstruction/` map the
verified primal to feed quantities, derive CP/DE/cost contributions from model
coefficients, support explicit as-fed/DM output, reconstruct feasibility/cost
objectives, and independently verify bounds/constraints/totals/objective/DM.
Failure results contain no partial rows or zero-filled totals; accepted results
are deeply frozen/deterministic and do not mutate inputs.

Phase 14 does not rerun the solver, choose/default an objective, resolve Q7/D6,
build a DM-basis solver model, perform presentation, or implement Phase 15/16.
Phase 11 remains BLOCKED on Q7/D6 for an executable production objective;
production default execution remains blocked. See
`docs/engine/result-reconstruction.md` and
`docs/engine/phases/phase-14-result-reconstruction.md` for the contract, evidence,
limitations, and handoff. No values may be fabricated or zero-filled.
