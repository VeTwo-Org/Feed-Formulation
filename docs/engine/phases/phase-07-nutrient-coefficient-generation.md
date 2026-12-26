# Formulation Engine — Phase 07 — Nutrient coefficient generation (2026-12-26)

**Status:** COMPLETE (implementation + tests + documentation).

## Objective

Generate a solver-independent, per-feed CP/DE coefficient set from the approved
Phase 06 normalized input, preserving the canonical `kgAsFedPerDay` / `asFed`
basis and the original normalized values. No solver, objective, unit conversion,
DM conversion, rounding/clamping, or legacy path.

## Scope and exclusions

- Horse only; CP in `g/kg` as-fed and DE in `Mcal/kg` as-fed; one coefficient
  pair per selected feed in the normalized order.
- Explicit zero coefficients are valid and preserved; missing/invalid/non-finite/
  negative values are rejected, not zero-filled.
- Excluded: optimization model, objective, solver invocation, DFI construction,
  variable construction, DM/unit conversion, range/target/equality semantics, and
  any change to Phase 06 output.

## Implementation

- `calc/formulation/coefficients/types.ts` — `NutrientCoefficient` (nutrientId
  `cp`/`de`, value, numerator unit `g`/`Mcal`, denominator `kg`, coefficient unit
  `g/kg`/`Mcal/kg`, basis `asFed`, and
  `sourceNormalizedValue`/`sourceNormalizedUnit`/`sourceNormalizedBasis`),
  `FeedNutrientCoefficients` (selectedItemId, sourceFeedId, optional displayName,
  quantityBasis, cp, de), metadata, and the discriminated success/failure result.
- `calc/formulation/coefficients/generator.ts` —
  `generateNutrientCoefficients(normalized)`:
  - validates the normalized input is an object, `quantityBasis` is
    `kgAsFedPerDay`, the feed list is non-empty, selected item ids are unique, and
    CP/DE coefficient arrays have the same length as the feed list;
  - per feed and per nutrient, validates a finite non-negative number, exact
    coefficient unit, `asFed` basis, and a traceability object;
  - copies the normalized value into the coefficient and preserves the source
    normalized value/unit/basis;
  - builds one record per feed with fixed metadata counts and returns
    `ok: false` with `feeds: null` on any fatal error.
- `calc/formulation/coefficients/index.ts` — phase barrel exporting the generator
  and all Phase 07 types.
- `calc/formulation/index.ts` — re-exports the Phase 07 types; the generator is
  imported directly by the pipeline and tests from the phase barrel.
- No new error codes were added for Phase 07; it reuses the Phase 05/06 taxonomy
  and blocking registration.

## Behavior contracts

- The normalized input supplies aligned `feeds`, `cpCoefficients`, and
  `deCoefficients` arrays; Phase 07 enforces equal lengths and emits one record
  per feed in the same order. Later phases (09/10/11) associate by
  `selectedItemId`.
- Values are copied, not recalculated; no unit conversion, rounding, clamping, or
  DM conversion.
- Missing data is never replaced by zero; zero is a valid coefficient when the
  source is present and zero.
- Metadata: `generatorVersion: "1.0"`, `feedCount: n`,
  `coefficientCount: 2n`, `cpCoefficientCount: n`, `deCoefficientCount: n`,
  `sourceNormalizedFeedCount: n`.
- Purity/determinism: no input mutation/freeze; repeated calls produce equivalent
  results; no solver/objective metadata.
- Failure: any fatal entry returns `ok: false`, `quantityBasis` (or null on early
  structural failure), `feeds: null`, `metadata: null`, and all diagnostics. Codes
  include `EMPTY_FEED_LIST`, `DUPLICATE_SELECTED_ITEM_ID`,
  `INCONSISTENT_REQUEST_COMPLETENESS`, `INVALID_FEED_NUTRIENT_ANALYSIS`,
  `INCOMPATIBLE_UNIT_CONVERSION`, `NORMALIZATION_BASIS_CONFLICT`,
  `INVALID_REQUEST_STRUCTURE`, `INVALID_SELECTED_ITEM_ID`, and
  `INVALID_SOURCE_FEED_IDENTITY`.

## Real-data evidence

- 500 kg `adult_average` with alfalfa + oats + limestone (3 selected feeds)
  produces 3 feed records and 6 coefficients. Alfalfa hay, early bloom: CP
  `180 g/kg` as-fed, DE `2.24 Mcal/kg` as-fed, display name "Alfalfa Hay, Early
  Bloom"; limestone: CP `0`, DE `0`.
- A 12%-DM alfalfa request normalizes to the same `180 g/kg` CP coefficient,
  confirming the Phase 06 percentage conversion feeds Phase 07 without a second
  conversion.
- Hypothetical 2 kg/day contribution math: `2 × 180 = 360 g/day` CP and
  `2 × 2.24 = 4.48 Mcal/day` DE (test-only arithmetic, not a recommendation).

## Verification

- Targeted Phase 07: 14/14 tests in
  `packages/core/test/formulation/coefficients/coefficients.test.ts`.
- Full formulation at the time of Phase 07: 573/573 (38 files). Current full
  formulation suite (after later phases): 731/731 (51 files).
- Typecheck: no `calc/formulation` errors; only pre-existing legacy missing-module
  errors remain.
- Targeted formulation DTS build succeeds; no new build failure.
- Prettier clean on new files; `git diff --check` clean.
- Workflow audit PASS (0/0/0); `data:check`/`data:validate` PASS.

## Limitations

- The main `calc/formulation/index.ts` re-exports Phase 07 types but not
  `generateNutrientCoefficients`; the generator is available from
  `calc/formulation/coefficients/index.ts` and is used directly by the
  pipeline/tests. A top-level re-export is a one-line follow-up if the function
  must be public through `./formulation`.
- No coefficient values are generated from feed names or display names; identity
  is `selectedItemId`/`sourceFeedId`.
- Q7 remains pending and is not needed for coefficient generation.

## Next phase

Phase 08 consumes the successful coefficient result and creates one continuous
feed-quantity variable per selected feed. Phases 07–09 are now implemented;
Phase 10 is complete; Phase 11 remains BLOCKED on Q7 (objective policy).

## Documentation gap reconciliation

Phases 07–09 had implementation commits but no reports. This report closes the
Phase 07 portion; the Phase 08 and Phase 09 reports complete the backfill.
