# Formulation Engine — Phase 05 — Request validation (2026-12-25)

**Status:** COMPLETE (implementation + tests + documentation).

## Objective

Validate the canonical Phase 04 `FormulationRequest` deterministically and
read-only before Phase 06 normalization. The validator is the single readiness
gate: it must reject malformed, incomplete, inconsistent, or blocking requests
without changing them, converting units, calculating requirements, or invoking
any solver/objective path.

## Scope and exclusions

- In scope: request structure/identity, horse reference/snapshot/observations,
  selected feeds and feed descriptors, units/bases, settings, and completeness
  consistency. Merges upstream diagnostics with dedupe/escalation/ordering.
- Excluded: LP/objective construction, solver invocation, unit conversion,
  DM conversion, calculations/normalization, zero-filling/defaulting missing
  values, changing upstream outputs, and any legacy formulation path.
- Phase 05 validates compatibility and correctness of declared units/bases; it
  does not perform conversions. Phase 06 performs the as-fed conversions.

## Implementation

- `calc/formulation/validation/types.ts` — `FORMULATION_VALIDATOR_VERSION: "1.0"`,
  `FormulationValidationMetadata` (`validatorVersion`, `requestId`,
  `schemaVersion`, `completeness`, `horseState`, optional `statusId`,
  `weightKg`, `feedCount`, optional `quantityBasis`, optional
  `objectivePolicy`), and `FormulationValidationResult` (`ok`,
  `completeness`, original `request`, `diagnostics`, `blocking`, `warnings`,
  `metadata`, `stoppedEarly`, optional `stoppedAtCode`). The original request is
  preserved by reference; it is not cloned, frozen, or mutated.
- `calc/formulation/validation/validate.ts` — `validateFormulationRequest(request)`
  runs the checks independently where safe, collects diagnostics, computes
  completeness, partitions blocking vs warning entries, and returns
  `ok: true` only when completeness is `"complete"` and `blocking` is empty.
  It never invents missing values, units, bases, or timestamps.
- `calc/formulation/validation/checks.ts` — `checkHorse`,
  `checkObservations`, `checkRequestIdentity`, `checkRequestStructure`,
  `checkSelectedFeeds`, `checkSettings`, and `computeCompleteness`. It imports
  `requiresDmForNormalization` from `../policy` (`calc/formulation/policy.ts`)
  to decide DM readiness without duplicating the policy.
- `calc/formulation/validation/diagnostics.ts` — fatal/error/warning ranking
  (`fatal` 0, `error` 1, `warning` 2), deterministic `entryKey`,
  `collectDiagnostics`, `mergeDiagnostic`, and the authoritative `BLOCKING_CODES`
  set. It owns which entries block readiness, including Phase 05/06 entries.
- `calc/formulation/validation/units.ts` — expected source-unit map for CP/DE/DM
  (`EXPECTED_SOURCE_UNIT` from `FEED_UNITS`), and
  `validateFeedNumericValue`/`validateFeedUnit`/`validateFeedBasis` using
  `@vetwo/units` (`parseUnit`/`unitsCompatible`) and
  `@vetwo/nutrition-units` (`defaultBasisRegistry`). There is no parallel unit
  registry.
- `calc/formulation/validation/index.ts` — phase barrel exporting
  `validateFormulationRequest`, `FORMULATION_VALIDATOR_VERSION`, the result/
  metadata types, and the diagnostics policy surface
  (`collectDiagnostics`, `mergeDiagnostic`, `entryKey`, `BLOCKING_CODES`).
- `calc/formulation/index.ts` — re-exports the Phase 05 API and types; the
  existing `"./formulation"` subpath exposes them.
- New error codes in `errors.ts` (7 entries):
  `INVALID_REQUEST_STRUCTURE`, `INCONSISTENT_REQUEST_COMPLETENESS`,
  `INCONSISTENT_HORSE_REFERENCE`, `INCONSISTENT_REQUIREMENT_OBSERVATION`,
  `FEED_INPUT_MUTATED`, `INVALID_FEED_DM_VALUE`,
  `MISSING_REQUIREMENT_OBSERVATIONS`.
- Tests in `packages/core/test/formulation/validation/` (7 files, 91 tests):
  `validation-api.test.ts` (6), `validation-diagnostics.test.ts` (6),
  `validation-feeds.test.ts` (15), `validation-horse.test.ts` (8),
  `validation-real.test.ts` (31), `validation-request.test.ts` (9),
  `validation-units.test.ts` (16). Coverage includes API/result shapes, request
  structure/identity, horse/reference/snapshot/observations, feeds/descriptors,
  units/bases, diagnostics/blocking/ordering, immutability, real-data matrices,
  and full pipeline integration.

## Behavior contracts

- `ok === true` only when computed completeness is `"complete"` and there are no
  blocking diagnostics. A partial request is never ready, even if it carries
  only warnings. Missing values are never zero-filled; missing units/bases are
  never invented.
- Missing/invalid/ambiguous DM is a warning when the effective basis is
  as-fed; it is blocking when the effective basis consumes DM (`kgDMPerDay`).
  `MISSING_FEED_DM_ANALYSIS` was removed from `BLOCKING_CODES` so it does not
  force-block as-fed requests while completeness still makes DM-basis partial.
  Phase 05 checks the policy; Phase 06 rejects explicit `kgDMPerDay` because
  DM-basis normalization is deferred.
- `objectivePolicy` remains metadata only. Phase 05 validates its presence/type
  but does not interpret an objective or choose feasibility/cost. Q7 remains a
  product decision required before Phase 07+.
- Purity/determinism: no input mutation/freeze/clone; repeated calls on the
  same request produce equivalent results; no clocks/randomness. Diagnostic
  entries are deduped, escalated, and deterministically ordered; `blocking` and
  `warnings` are disjoint partitions of the ordered diagnostics.
- Failure semantics: `ok: false` does not require early stopping; collection
  continues where safe and exposes `stoppedEarly`/`stoppedAtCode` only when it
  actually stopped. Failed results retain the original request reference and
  all collected diagnostics.
- Metadata is safe/deterministic: request id/schema, completeness, horse state,
  optional status/weight, feed count, optional quantity basis, and optional
  objective policy. No solver/objective construction metadata is produced.

## Real-data evidence

- 500 kg `adult_average` with alfalfa + oats + limestone assembles and validates
  completely: CP `630 g/day`, DE `16.7 Mcal/day`, DFI `7.5–10 kg/day` as-fed.
- The real 9 statuses × 3 weights matrix validates all cases; values match direct
  upstream Phase 03 outputs, including floating-point DFI artifacts such as
  `7.000000000000001` without rounding.
- A concentration-unit DE requirement blocks upstream (Phase 03 partial), so it
  cannot reach validation/normalization; Phase 06 reports
  `UNRESOLVED_DE_REQUIREMENT` rather than converting it. This confirms the
  validator is a gate, not a conversion layer.
- Missing DM in an as-fed request is warning-only; a DM-basis request is
  blocking. Partial/unresolved requests never report `ok: true`.
- Synthetic/edge cases (empty feeds, duplicate/conflicting identities, invalid
  units/bases, non-finite/negative values, missing observations) are covered in
  the targeted suite; they are labeled synthetic and do not replace real-data
  evidence.

## Verification

- Targeted Phase 05: 91/91 tests across 7 files in
  `packages/core/test/formulation/validation/`.
- Full formulation at the Phase 05/06 commit: 559/559 (37 files). Current full
  formulation suite (after later phases): 731/731 (51 files).
- Typecheck: no `calc/formulation` errors; only pre-existing legacy
  missing-module errors remain.
- Targeted formulation DTS build succeeds (66.81 KB declarations); no new build
  failure.
- Prettier clean on new/changed files; `git diff --check` clean.
- Workflow audit PASS (0/0/0); `data:check`/`data:validate` PASS.
- Bazel `//packages/core:vitest` passes; the same 5 pre-existing legacy test
  failures (deleted modules) are unrelated to Phase 05.

## Limitations

- No solver, LP/objective, model, or Phase 12 work; no DM conversion, rounding,
  clamping, or unit conversion.
- Phase 05 is readiness validation, not normalization; it does not produce a
  `NormalizedFormulationInput`.
- The main `calc/formulation/index.ts` exposes the validation API; no additional
  public subpath was introduced.
- Q7 remains pending and is not required for validation.

## Next phase

Phase 06 consumes a successful Phase 05 result and produces the canonical
as-fed `NormalizedFormulationInput`. Phases 07–09 are implemented and documented;
Phase 10 is complete; Phase 11 remains BLOCKED on Q7 (objective policy).

## Documentation gap reconciliation

Previously Phase 05 had implementation/tests and a `phase-reports.md` summary but
no standalone report. This report closes the Phase 05 portion of that gap; no
implementation changes are made.
