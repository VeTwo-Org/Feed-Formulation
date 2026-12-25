# Phase 03 — Horse requirements and daily feed intake

**Status:** COMPLETE (implementation + tests + documentation).

**Scope:** Integrate the new, independent formulation domain inside
`@vetwo/feed-core` (`packages/core/calc/formulation/`) with the authoritative
horse APIs `resolveAnimalStatus()`, `nutrientRequirement()`, and
`dailyFeedIntake()`, producing a `HorseRequirementSnapshot` plus a discriminated
adapter result. Horse-only; CP and DE; DFI lower/upper. No solver, LP,
normalization, feed-selection, presentation, or legacy changes.

## Implemented

- `packages/core/calc/formulation/horseRequirements.ts` (new):
  - `adaptHorseRequirements()` — pure adapter from a pre-resolved status + weight
    to a complete/partial/failed result; default path never re-resolves status.
  - `adaptHorseRequirementsFromStatusInput()` — one-shot raw wrapper that resolves
    status once, then delegates.
  - `adaptRequirements()`, `adaptRequirementEntry()`, `adaptDfi()` — pure
    extraction/normalization of CP/DE and DFI observations.
  - `selectRequirement()` — documented selection rule (exact key; unique identity
    match with a non-blocking note; ambiguous otherwise; missing otherwise).
  - `classifyRequirement()` — real CP/DE minimum with Q2 evidence; synthetic
    target/range/maximum overrides; unknown -> unresolved.
  - `validateDfiBounds()` — finite/non-negative/lower<=upper validation.
- `packages/core/calc/formulation/types.ts` — extended `HorseRequirementSnapshot`
  with optional `state`, `diagnostics`, and `observations`; CP/DE/DFI bounds now
  `Requirement<number> | Missing` (missing is explicit, never zero). Added
  `RequirementsAdapterState`, `RequirementObservation`, `DfiObservation`,
  `HorseRequirementsObservations`, and the discriminated
  `HorseRequirementsAdapterComplete/Partial/Failed/Result`.
- `packages/core/calc/formulation/errors.ts` — added diagnostics:
  `AMBIGUOUS_REQUIREMENT_SELECTION`, `NON_CANONICAL_REQUIREMENT_KEY`,
  `UNKNOWN_REQUIREMENT_SEMANTICS`, `INVALID_REQUIREMENT_VALUE`,
  `UNSUPPORTED_HORSE_SCENARIO`, `UNRESOLVED_MEASUREMENT_BASIS`,
  `UPSTREAM_DOMAIN_FAILURE`, `UPSTREAM_STATUS_FAILURE`.
- `packages/core/calc/formulation/index.ts` — exports Phase 03 types, options,
  adapter functions, and pure helpers.
- `packages/core/tsup.config.ts` — added `calc/formulation/index.ts` entry.
- `packages/core/package.json` — added `"./formulation"` subpath export
  (`dist/formulation/index.{js,d.ts}`).

## Behavior contracts

- **No duplicate status resolution:** default input is a resolved
  `AnimalStatusResultSuccess` + `weightKg`; the raw wrapper resolves once and
  delegates. Status failures -> `failed` with `UPSTREAM_STATUS_FAILURE`.
- **CP/DE:** snapshot uses the original daily totals (CP `630 g/day`, DE
  `16.7 Mcal/day` for 500 kg `adult_average`); observations preserve reported
  values (`0.63 kg`, `0.0334 Mcal/kg`), source values/units (`630 g`,
  `16.7 Mcal/day`), identity, basis, normalization explanation, semantics, and
  evidence. Real data is `minimum` only (Q2). `target`/`range`/`maximum` are
  synthetic-only via `syntheticSemanticsOverride`.
- **Selection:** exact `cp`/`de` key; unique identity match with
  `NON_CANONICAL_REQUIREMENT_KEY` warning; multiple identity matches ->
  `AMBIGUOUS_REQUIREMENT_SELECTION`; none -> `MISSING_CP_REQUIREMENT`/
  `MISSING_DE_REQUIREMENT`.
- **No zero fill / no inference:** missing is `Missing`; concentration source
  units are rejected; non-finite/negative daily totals are rejected; missing
  source with a non-daily reported unit is unresolved; other protein fields are
  not mapped to CP.
- **DFI:** preserves `%` consumption range and `kg/day` as-fed bounds
  (Q1), exact upstream values (no rounding/clamping), equal bounds allowed, zero
  preserved (not missing). Reversed/negative/non-finite bounds produce
  `DFI_LOWER_GT_UPPER`/`NEGATIVE_QUANTITY_OR_ANALYSIS`/`NON_FINITE_NUMERIC_VALUE`
  and no DFI observation. Upstream throws map with the original code/message.
- **Result states:** `complete` (all three valid), `partial` (some observations
  - blocking diagnostic; not usable), `failed` (no usable observations; no
    snapshot). Partial/failed carry all diagnostics and must not be treated as
    usable by Phase 04.
- **Immutability/determinism:** results are frozen; repeated calls are deep-equal;
  inputs are not mutated.

## Tests

New: `packages/core/test/formulation/horse-requirements/`

- `adapter-status.test.ts` — pre-resolved input, minimal status object, status
  passthrough, determinism, frozen results, raw wrapper (resolves once/delegates),
  status failure, invalid weights, result shapes.
- `cp-de.test.ts` — real CP/DE extraction and source preservation, missing/
  ambiguous/non-canonical/incompatible/negative/non-finite/no-source cases, zero
  vs missing, other-protein-not-CP, upstream `ok:false`, synthetic semantics
  overrides, pure entry adaptation.
- `dfi.test.ts` — real percent/kg/day extraction, no rounding/clamping (including
  floating-point artifacts), equal/zero bounds, `validateDfiBounds`, reversed/
  negative/non-finite, upstream DFI failures preserving CP/DE, pure `adaptDfi`.
- `pure-helpers.test.ts` — `classifyRequirement`, `selectRequirement`,
  `adaptRequirementEntry`, `adaptRequirements`, `validateDfiBounds`.
- `real-integration.test.ts` — 9 statuses x 3 weights (27 cases) against direct
  upstream outputs (source/normalized values, percent/kg/day, semantics, basis).
- `public-api.test.ts` — runtime exports, error codes, result shapes, and
  type-level discriminated-union/optional-snapshot contract.

Counts: 134 new tests across 6 files. Full formulation suite: 15 files /
294 tests, all passing. Full core suite: 46 files / 1522 tests, all passing.
`tsc --noEmit` (source) and `tsc -p tsconfig.test.json --noEmit` (tests) clean.

## Documentation

New:

- `docs/engine/horse-requirements.md` — phase responsibility, flow, public API,
  observations/result contracts, status handling, CP/DE/DFI rules, errors,
  non-goals, real examples, Phase 04 handoff.
- `docs/engine/horse-requirements-source-mapping.md` — upstream APIs/fields, the
  CP `g` vs `g/day` and DE `Mcal/kg` vs `Mcal/day` nuance, DFI mapping, audit
  table, semantics evidence, real-data examples, unresolved limitations.
- `docs/engine/phases/phase-03-horse-requirements.md` (this file).

Updated: `docs/engine/README.md`, `architecture.md`, `pipeline.md`,
`contracts.md`, `units-and-bases.md`, `horse-capabilities.md`,
`validation-and-errors.md`, `testing-strategy.md`,
`decisions/decisions.md`, `phases/phase-reports.md`; root `AGENTS.md` and
`ROADMAP.md`.

## Real-data verification

Verified against the live upstream APIs (not adapter-computed expectations):

- 500 kg `adult_average`: CP 630 g/day (reported 0.63 kg, source 630 g), DE
  16.7 Mcal/day (reported 0.0334 Mcal/kg, source 16.7 Mcal/day), DFI
  1.5–2 % -> 7.5–10 kg/day as-fed; complete, no diagnostics.
- 500 kg `adult_high`: 720 g/day, 18.2 Mcal/day, 1.75–2.25 % -> 8.75–11.25.
- 500 kg `adult_minimum`: 540 g/day, 15.2 Mcal/day, 1.5–1.75 % -> 7.5–8.75.
- 500 kg `working_heavy`: 862 g/day, 26.6 Mcal/day, 2–3 % -> 10–15.
- 500 kg `growing_12m`: 846 g/day, 18.8 Mcal/day, 2–3 % -> 10–15.
- 400 kg `adult_high`: DFI lower `7.000000000000001` preserved exactly (no
  rounding).
- 27-case matrix (9 statuses x 3 weights) complete and equal to direct upstream
  outputs.

## Verification commands / results

- `pnpm --dir packages/core exec tsc --noEmit` — PASS (0 errors).
- `pnpm --dir packages/core run test:types` — PASS.
- `pnpm --dir packages/core exec vitest run test/formulation` — 15 files /
  294 tests PASS.
- `pnpm --dir packages/core exec vitest run test/formulation/horse-requirements` —
  133 tests PASS.
- `pnpm --dir packages/core run test` — 46 files / 1522 tests PASS.
- `pnpm --dir packages/core run workflow:audit` — PASS (0/0/0).
- `pnpm --dir packages/core exec prettier --check` on changed/new files — PASS
  after formatting.
- Build: ESM build succeeds and includes `dist/formulation/index.js`; targeted
  `tsup calc/formulation/index.ts --dts` succeeds (57.33 KB declarations).
  Repo-wide `pnpm --dir packages/core run build` still exits 1 at the
  **pre-existing** `calc/workflow/validator.ts:59` DTS sourcemap error, which is
  unrelated to Phase 03 (documented in AGENTS.md and reproduced on the baseline).
- `git diff --check` — clean (verified separately).

Pre-existing out-of-scope (unchanged): 12 root `tsc` zod errors in
`scripts/data/`, 33 pre-existing core `format:check` files in unmodified paths,
Bazel `//...` node_modules symlink parse error, and the tsup `--dts`
`validator.ts:59` error.

## Blockers carried forward

- Q7 (objective policy: feasibility vs cost) remains a product decision and
  blocks Phase 04 constraint construction, not Phase 03 adapter work.
- No new Phase 03 blockers.

## Next phase

Phase 04 — formulation request assembly / constraint handoff:
consume Phase 02 classified feeds + Phase 03 snapshot, declare the quantity
basis and how minimum/target/range/maximum are encoded, carry diagnostics,
treat partial/failed as not usable, and do not build the LP or call a solver in
Phase 03. Q7 remains required before constraint construction.
