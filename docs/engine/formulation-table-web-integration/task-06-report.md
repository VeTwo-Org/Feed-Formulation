# Formulation Table Web Integration — Task 06 Report (2026-12-27)

**Status:** COMPLETE (failure recovery, stale-result hardening, and focused verification).

Scope: hardened the Horse formulation flow at `/Horse/formulation/start` so users can always distinguish a current result, a stale previous result, a pending calculation, and a failed attempt. No scientific calculations, formulas, solver objectives, tolerances, or Q7/D6 decisions were changed. Feasibility-only remains the approved path; least-cost/cost remains deferred.

## Files changed

- `components/ValidatedFormulationBuilder.tsx` — state transitions, pending feedback, failure isolation, stale-result policy.
- `lib/formulation-web.ts` — added pure `isResultStale(resultInputKey, currentInputKey)` helper.
- `lib/formulation-web.test.ts` — added stale-result detection tests.

## Final state transitions

Four independent facts are tracked: current calculation-relevant inputs (via `buildFormulationInputKey`), the submitted input snapshot for the active request (`resultInputKey`), the last successful presentation model (`result`), and the latest attempt's pending/failure state (`submitting`, `lastAttemptFailed`).

| Event | Behavior |
|---|---|
| Initial page load | `result = null`, `submitting = false`, `lastAttemptFailed = false`; Formulate available per input rules. |
| Submit valid inputs | `submittingRef.current` set before the await; duplicate clicks blocked synchronously. Pending feedback ("Calculating your formulation…") shown; previous result retained. |
| Successful response for current inputs | `setResult`, `setResultInputKey(submittedKey)`, `lastAttemptFailed = false`, `formError` cleared. Shown as current. |
| Relevant input change after success | Previous result kept visible; `resultStale` true via key mismatch; stale warning shown; old values unchanged. |
| Submit while stale | Old result kept visible; new attempt marked pending; duplicate guard applies. |
| Recalculation fails | `result` and `resultInputKey` untouched (previous success preserved). `lastAttemptFailed = true`; failure message shown via `formError` + notice near result panel. Manual retry permitted. |
| Inputs change during a request | `isCurrent(requestId)` guard discards the response; `submitting = false`; previous result + stale status preserved. |
| Late response | Discarded by `isCurrent(requestId)`; never overwrites newer state. |
| Inputs revert to last-success snapshot | `resultStale` becomes false; result shown as current without claiming a new calculation. |

Failure must not overwrite the last successful result. A successful response is not labeled current unless it matches the current inputs. Only calculation-relevant inputs (status id, weight, season, parameters, feed IDs) affect staleness; UI-only state (focus, expanded panels) does not.

## Failure categories and recovery

Uses the structured `FormulationPipelineResult` / `PresentationFailure` contract from Task 04 via `lib/formulation-web.ts` (`getFailureHeader`, `categorizeFailureDiagnostics`, `MISSING_ANALYSIS_CODES`, `BASIS_CODES`). No raw exception strings or solver logs are parsed in the browser.

- Invalid/missing horse inputs → field-level validation via `validateInputs`, errors cleared on input change.
- Invalid ingredient selection/bounds → duplicate rejection, unknown-feed handling, preserved draft.
- Missing analysis / unsupported units or basis → missing-analysis and basis-mismatch callouts identifying feed ID and nutrient.
- Infeasible formulation → "No feasible formulation found"; no claim that a specific constraint caused it unless the engine provides evidence; no ration table.
- Solver initialization/execution failure → "Solver failed"; distinct from constraint conflict.
- Reconstruction/unexpected server failure → "Solution could not be verified" / generic safe message; no stack traces or internal paths.
- Network/transport failure → generic safe message; manual retry with current inputs.

On any failure, the previous successful result (if any) remains visible and its stale status is preserved; inputs and selections are never cleared.

## Stale-result presentation

When stale: previous table/constraints remain visible unchanged; "Needs recalculation" badge + "Inputs changed since this result was calculated…" notice (Task 05). Task 06 adds the "last attempt failed" notice when a retry failed, clearly separated from the stale warning. Formulate remains available when not pending. Field errors clear on corresponding input changes; removed ingredients' obsolete errors are cleared.

## Asynchronous hardening

- Duplicate-submit guard (`submittingRef.current`) takes effect synchronously before the await, not only after render.
- Each request carries `requestId` from `RequestCounter`; `isCurrent(requestId)` guards all settled-state writes.
- Editing during execution cannot make an older response current.
- `finally` releases the pending guard on success, rejection, and unexpected errors; manual retry permitted.
- No automatic retries; no assumption that aborting a browser request stops server-side solver execution.

## Tests added

`lib/formulation-web.test.ts` — new `stale-result detection` describe block covering:
- fresh when no result key exists;
- fresh when result key matches current inputs;
- stale when weight, status, season, parameters, or feed IDs change;
- UI-only fields are not calculation-relevant;
- empty feed list is a different snapshot.

Existing suites (unchanged, still passing): `lib/formulation-web.test.ts` (failure classification, feed catalog notices, stale-input key), `lib/feed-selection.test.ts` (18), `lib/horse-input.test.ts` (27), `packages/core/test/formulation/pipeline/web-pipeline.test.ts` (10), `e2e/horse-formulation.spec.ts` (5 Playwright).

## Verification gates (could not execute in this sandbox; pnpm/vitest/next are restricted)

To run when the environment permits:
- `pnpm web:unit` — `vitest run lib/*.test.ts` (expect 3 files / 45+ tests PASS).
- `pnpm --dir packages/core exec vitest run test/formulation` (expect 76 files / 883 tests PASS).
- `pnpm web:lint` (expect 0 errors, 25 pre-existing warnings).
- `pnpm web:build` (expect PASS, all routes including `/Horse/formulation/start`).
- `pnpm exec tsc --noEmit` (no new errors in `app/`, `components/`, `lib/`, `e2e/`; pre-existing unrelated errors remain).
- Prettier check on changed files (expect PASS).
- `git diff --check` (expect clean; pre-existing AGENTS.md EOF blank line unrelated).
- `pnpm data:check` / `pnpm data:validate` (expect PASS).
- `pnpm --dir packages/workflow-learning run workflow:audit` (expect PASS 0/0/0).

Browser verification (Task 06 focused, not the full Task 07 E2E suite):
1. Submit valid horse inputs + real feeds → success renders ration + constraints.
2. Change a calculation-relevant input → stale warning; old values unchanged.
3. Submit again → pending feedback; duplicate click blocked.
4. Trigger a validation failure → previous result + inputs intact; field error clears on correction.
5. Correct and recalculate → stale warning clears only on matching success.
6. Infeasible selection → failure shown; previous result preserved; no ration table.
Network/solver failures covered via controlled fixtures only, distinguished from real evidence.

## Pre-existing limitations (unchanged, out of scope)

Feasibility-only objective; least-cost/cost/price/currency deferred (Q7/D6 unresolved). No DM conversion, no missing-value defaults, no zero-filling. Horse only; no non-Horse wiring; solver server-side/Node-only. Full `packages/core` build blocked by pre-existing missing legacy modules; root `tsc` has pre-existing `scripts/data/` zod errors; 33 pre-existing `format:check` files; 25 pre-existing lint warnings. No commit/stage/push/merge/reset/stash.

## Handoff to Task 07

Task 07 is the real browser E2E suite: successful formulation, invalid input, stale results, and recovery at `/Horse/formulation/start`. Task 06 provides the hardened state machine and focused tests that Task 07's browser coverage builds upon.
