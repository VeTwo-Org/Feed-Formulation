# Formulation Engine — Phase 06 — As-fed normalization (2026-12-26)

**Status:** COMPLETE (implementation + tests + documentation).

## Objective

Produce a deterministic, immutable canonical
`NormalizedFormulationInput` on the single `kgAsFedPerDay` basis from a
successful Phase 04 request, using Phase 05 validation as the single readiness
gate. Normalize feed CP/DE concentrations to `g/kg` / `Mcal/kg` as-fed and copy
daily CP/DE requirements and DFI bounds with traceability; no DM conversion,
rounding/clamping, solver, objective, or calculation beyond the documented
unit conversions.

## Scope and exclusions

- In scope: feed CP/DE normalization (including `%` CP → `g/kg` as-fed via
  `@vetwo/units`), compatible-unit conversion, DFI bounds, daily CP/DE
  requirement copies, traceability/metadata, failure diagnostics, and
  deep-freezing/determinism.
- Explicit `kgDMPerDay` is rejected; DM-basis/ration-DM normalization and
  DM-to-as-fed feed conversion are deferred. No solver/objective/model work,
  no zero-filling/defaulting, no changing upstream outputs.
- Excluded: LP/objective construction, solver invocation, Phase 07 coefficient
  generation (consumer only), and any legacy formulation path.

## Implementation

- `calc/formulation/policy.ts` — quantity-basis policy: `QuantityBasis`,
  `PHASE_06_QUANTITY_BASIS = "kgAsFedPerDay"`, `effectiveQuantityBasis`,
  `requiresDmForNormalization`, and `dmIsRequiredForNormalization`. Omitted or
  unknown basis resolves to as-fed for the normalizer; callers that must reject
  unsupported values use Phase 05 (`UNSUPPORTED_FORMULATION_SETTING`). Shared
  policy avoids duplicating the DM-readiness decision.
- `calc/formulation/normalization/types.ts` — `FORMULATION_NORMALIZER_VERSION:
"1.0"`, `NormalizationQuantityBasis`,
  `NormalizationMetadata` (`normalizerVersion`, `requestId`,
  `requestSchemaVersion`, `declaredQuantityBasis`,
  `quantityBasisDeclared`, `effectiveQuantityBasis`, `feedCount`,
  `coefficientCount`, `conversionOperationCount`, `completeness`), and the
  discriminated `FormulationNormalizationSuccess`/`Failure` result. Success
  carries `normalized` plus `diagnostics`, empty `blocking`, warnings, metadata,
  `stoppedEarly: false`; failure always carries `normalized: null`.
- `calc/formulation/normalization/units.ts` — canonical
  `NORMALIZED_UNITS` (`cp` `g/kg`, `de` `Mcal/kg`,
  `cpRequirement` `g/day`, `deRequirement` `Mcal/day`, DFI `kg/day`),
  `NormalizationConversionError`, `parseUnitSafe`, and
  `expectCompatible`; conversions use `@vetwo/units` rather than hard-coded
  factors. `cpToGPerKgAsFed`/`deToMcalPerKgAsFed` implement the `%` and
  compatible-unit rules; `isDmFractionUsable` validates DM fractions.
- `calc/formulation/normalization/normalizer.ts` (785 lines) —
  `normalizeFormulationRequest(request)` first calls
  `validateFormulationRequest(request)`; it returns failure unless `ok`, complete,
  and no blocking entries. It rejects explicit `kgDMPerDay` with
  `UNSUPPORTED_QUANTITY_BASIS`, adds `QUANTITY_BASIS_NOT_DECLARED` when the
  basis is omitted, then per feed normalizes CP and DE, copies the horse
  snapshot's CP/DE requirements and DFI bounds, builds
  `NormalizedFormulationInput`, and computes diagnostics/metadata. It never
  mutates or clones the request (the output is independently constructed and
  deep-frozen).
- `calc/formulation/normalization/index.ts` — phase barrel exporting
  `normalizeFormulationRequest` and the result/metadata types.
- `calc/formulation/index.ts` — re-exports the Phase 06 API/types; the existing
  `"./formulation"` subpath exposes them.
- New error codes in `errors.ts` (4):
  `QUANTITY_BASIS_NOT_DECLARED`, `UNSUPPORTED_QUANTITY_BASIS`,
  `MISSING_DM_FOR_NORMALIZATION`, `NORMALIZATION_BASIS_CONFLICT`.
- Tests in `packages/core/test/formulation/normalization/` (8 files, 76 tests):
  `normalization-api.test.ts` (6), `normalization-as-fed.test.ts` (7),
  `normalization-basis.test.ts` (10),
  `normalization-diagnostics.test.ts` (7),
  `normalization-feeds.test.ts` (7),
  `normalization-immutability.test.ts` (4),
  `normalization-public-api.test.ts` (6),
  `normalization-real.test.ts` (29). Coverage includes API/result shapes, as-fed
  conversion, basis/DM rules, feed units, real-data 9×3 matrices,
  immutability/determinism, diagnostics, and full pipeline integration.

## Behavior contracts

- Phase 05 is never bypassed: a non-ready, incomplete, or blocking request
  returns `ok: false` with `normalized: null` and all diagnostics.
- Explicit `quantityBasis: "kgDMPerDay"` is rejected with
  `UNSUPPORTED_QUANTITY_BASIS` because DM-basis/ration-DM normalization is
  deferred. An omitted basis defaults to as-fed for normalization but emits
  `QUANTITY_BASIS_NOT_DECLARED`; settings do not gain a default value.
- Missing request-basis DM is warning-only when the effective basis is as-fed.
  An explicit `kgDMPerDay` request is blocked with `UNSUPPORTED_QUANTITY_BASIS`
  (DM-basis/ration-DM normalization deferred), before any DM analysis. Separately,
  a feed nutrient declared `DM`-basis is rejected:
  `MISSING_DM_FOR_NORMALIZATION` when its DM analysis is missing/zero/unusable,
  or `NORMALIZATION_BASIS_CONFLICT` when DM is usable but DM→as-fed conversion
  is deferred. No DM conversion is performed.
- CP `%` → `g/kg` as-fed via `@vetwo/units` (1 kg × percent → grams); DE
  `Mcal/kg` as-fed passes through; compatible units are converted through
  `@vetwo/units` with no hard-coded factors. Non-finite/negative/invalid feed
  analyses, unsupported units/bases, and missing feed nutrient data are
  rejected, not zero-filled. Explicit zeros are valid and preserved.
- DFI lower/upper and CP/DE daily requirements are copied with their
  semantics/units/bases/sources; DFI is normalized to `kg/day` as-fed with
  `minimum`/`maximum` semantics. No rounding/clamping, no DM conversion, and no
  new ids/timestamps. Repeated selections remain distinct by `itemId`.
- `NormalizedFormulationInput` contains the horse reference, canonical
  `quantityBasis`, ordered `feeds` (`itemId`, `feedId`, optional `displayName`),
  aligned `cpCoefficients`/`deCoefficients` (`g/kg`/`Mcal/kg`, `asFed`),
  `dfiLower`/`dfiUpper` (`kg/day`, `asFed`, minimum/maximum),
  `cpRequirement`/`deRequirement`, and a combined
  `NormalizationTraceability[]`. `coefficientCount` is the feed count; one
  coefficient pair per feed.
- Metadata: `normalizerVersion`, `requestId`, `requestSchemaVersion`,
  `declaredQuantityBasis` (undefined when omitted),
  `quantityBasisDeclared`, `effectiveQuantityBasis`, `feedCount`,
  `coefficientCount` (= feed count), `conversionOperationCount` (actual unit
  conversions, excluding passthrough), and `completeness`.
- Purity/determinism: no input mutation/freeze; repeated calls produce
  equivalent results; no clocks/randomness; output is deeply frozen and
  independent of input nested references. No solver/objective metadata.
- Failure semantics: `ok: false` always returns `normalized: null`, all
  diagnostics, `blocking`, `warnings`, metadata, and `stoppedAtCode` when
  applicable. Success has empty `blocking` and may carry warnings
  (including the omitted-basis warning).

## Real-data evidence

- 500 kg `adult_average` with alfalfa + oats + limestone normalizes completely:
  CP `630 g/day`, DE `16.7 Mcal/day`, DFI `7.5–10 kg/day` as-fed.
- Alfalfa hay, early bloom: CP `180 g/kg` as-fed, DE `2.24 Mcal/kg` as-fed;
  limestone: CP `0`, DE `0` (explicit zeros preserved).
- A 12%-DM alfalfa request still yields `180 g/kg` CP as-fed, confirming the
  percentage conversion and that a dry-matter feed analysis does not change the
  as-fed coefficient when the analysis itself is as-fed.
- The real 9 statuses × 3 weights matrix normalizes all cases; values match
  direct upstream outputs, including floating-point DFI artifacts such as
  `7.000000000000001` without rounding.
- Explicit `kgDMPerDay` is rejected with `UNSUPPORTED_QUANTITY_BASIS`; omitted
  basis succeeds with `QUANTITY_BASIS_NOT_DECLARED`. A DM-basis feed nutrient is
  rejected rather than converted. Partial/unresolved requests never return
  `ok: true`.
- Synthetic/edge cases (empty/duplicate feeds, missing/invalid CP/DE/DM,
  incompatible units, non-finite values, wrong semantics/units) are covered in
  the targeted suite and labeled synthetic; they do not replace real-data
  evidence.

## Verification

- Targeted Phase 06: 76/76 tests across 8 files in
  `packages/core/test/formulation/normalization/`.
- Full formulation at the Phase 05/06 commit: 559/559 (37 files). Current full
  formulation suite (after later phases): 731/731 (51 files).
- Typecheck: no `calc/formulation` errors; only pre-existing legacy
  missing-module errors remain.
- Targeted formulation DTS build succeeds (~71 KB declarations); no new build
  failure.
- Prettier clean on new/changed files; `git diff --check` clean.
- Workflow audit PASS (0/0/0); `data:check`/`data:validate` PASS.
- Bazel `//packages/core:vitest` passes; the same 5 pre-existing legacy test
  failures (deleted modules) are unrelated to Phase 06.

## Limitations

- No DM conversion, `kgDMPerDay` support, DM-basis feed conversion, rounding,
  clamping, solver/objective/model work, or Phase 12.
- Phase 06 is the normalization boundary; it does not generate coefficients,
  variables, constraints, or a model. Phase 07 consumes its output.
- The main `calc/formulation/index.ts` exposes the normalizer/types; no additional
  public subpath was introduced.
- Q7 remains pending and is not required for as-fed normalization.

## Next phase

Phase 07 consumes the successful `NormalizedFormulationInput` and generates
per-feed CP/DE coefficients. Phases 07–09 are implemented and documented;
Phase 10 is complete; Phase 11 remains BLOCKED on Q7 (objective policy).

## Documentation gap reconciliation

Previously Phase 06 had implementation/tests and a `phase-reports.md` summary but
no standalone report. This report closes the Phase 06 portion of that gap; no
implementation changes are made.
