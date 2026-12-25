# Phase 04 — Formulation request assembly

**Status:** COMPLETE (implementation + tests + documentation).

**Scope:** Adds a deterministic, immutable formulation request assembly layer
inside the existing `packages/core/calc/formulation/` domain (no new package, no
solver). It consumes Phase 02 classified feed selections and the Phase 03 horse
requirements adapter result, validates only request identity/selection/
source-identity/settings structure, and produces a frozen `FormulationRequest`
or a fully diagnostic `ok: false` result. It never calls upstream APIs,
reclassifies/filters feeds, normalizes units, calculates requirements/DFI,
builds an LP model, or solves. No legacy formulation code is reused, imported,
wrapped, or executed. Horse-only, CP and DE, DFI lower/upper.

## Implemented

- `packages/core/calc/formulation/requestAssembly.ts` (new, ~900 lines):
  - `assembleFormulationRequest()` — pure, deterministic assembler with targeted
    structural clone/freeze (no JSON serialization), cycle safety, and no input
    mutation/freeze.
  - `getScopedFeedIdentity(feed)` — stable
    `sourceDataset\u0000speciesScope\u0000feedId`; original feed ids are never
    slugified, indexed, or replaced.
  - `FORMULATION_REQUEST_SCHEMA_VERSION = "1.0"`, plus
    `FormulationRequestIdentity`, `FormulationSelectedFeed`,
    `FormulationRequestCompleteness`, `FormulationRequest`,
    `FormulationRequestAssemblyInput`, and the discriminated
    `FormulationRequestAssemblyResult`.
  - Caller-supplied identity (`id`, `schemaVersion`, optional `correlationId`);
    no generated ids/timestamps/randomness.
  - Explicit-only `FormulationSettings`: optional `quantityBasis`
    (`kgDMPerDay`/`kgAsFedPerDay`) and `objectivePolicy`
    (`feasibility`/`cost`/`undecided`); no defaults, unknown keys dropped,
    invalid known values fatal, `objectivePolicy` preserved as non-executable
    metadata.
  - Scoped duplicate policies: repeated source selection with distinct item ids
    is a preserved warning; duplicate `itemId`, conflicting scoped identity,
    missing/invalid source identity/source reference, empty feed list, and
    unsupported species/settings are fatal; same feed id across namespaces is a
    warning; same name/different ids is distinct (no diagnostic).
  - Upstream-data handling: incomplete horse snapshots and unresolved feed
    classifications/CP/DE/DM analyses/units/bases remain unresolved with warning
    diagnostics and `completeness: "partial"`; fatal failures return all
    collected diagnostics; missing values are never zero-filled or discarded.
- `packages/core/calc/formulation/errors.ts` — added Phase 04 codes:
  `MISSING_REQUEST_ID`, `INVALID_REQUEST_ID`,
  `UNSUPPORTED_REQUEST_SCHEMA_VERSION`, `INVALID_SELECTED_ITEM_ID`,
  `INVALID_SOURCE_FEED_IDENTITY`, `MISSING_FEED_SOURCE_REFERENCE`,
  `DUPLICATE_SELECTED_ITEM_ID`, `DUPLICATE_SOURCE_FEED_IDENTITY`,
  `CONFLICTING_SOURCE_FEED_IDENTITY`, `FEED_ID_SHARED_ACROSS_NAMESPACES`,
  `UNRESOLVED_FEED_CLASSIFICATION`, `MISSING_FEED_CP_ANALYSIS`,
  `MISSING_FEED_DE_ANALYSIS`, `MISSING_FEED_DM_ANALYSIS`,
  `INVALID_FEED_NUTRIENT_ANALYSIS`, `AMBIGUOUS_FEED_NUTRIENT_ANALYSIS`,
  `UNKNOWN_FEED_NUTRIENT_UNIT`, `UNSUPPORTED_FEED_MEASUREMENT_BASIS`,
  `MISSING_HORSE_SNAPSHOT`, `INCOMPLETE_HORSE_SNAPSHOT`,
  `UNRESOLVED_CP_REQUIREMENT`, `UNRESOLVED_DE_REQUIREMENT`,
  `UNRESOLVED_DFI_LOWER`, `UNRESOLVED_DFI_UPPER`, and
  `UNSUPPORTED_FORMULATION_SETTING` (existing Phase 01–03 codes retained).
- `packages/core/calc/formulation/index.ts` — barrel exports Phase 04 runtime
  types/functions/constants and re-exports the Phase 02/03 types used by the
  contract.
- Existing tsup entry `calc/formulation/index.ts` and
  `packages/core/package.json` `"./formulation"` subpath now expose the Phase 04
  API.
- 98 new tests across 7 files in
  `packages/core/test/formulation/request-assembly/` (assembly, identity,
  immutability, semantics, diagnostics, integration, public API), including a
  real 9 statuses x 3 weights (27 cases) matrix and partial/conflicting real
  cases.

## Behavior contracts

- **Purity/determinism:** no hidden enrichment, lookups, time access, network,
  filesystem, randomness, or generated ids. Repeated calls with equivalent
  inputs produce equivalent frozen requests. Inputs are not mutated or frozen.
- **No upstream calls:** the assembler never calls `resolveAnimalStatus()`,
  `nutrientRequirement()`, `dailyFeedIntake()`, the feed catalog, or legacy
  formulation code; it consumes the supplied Phase 02/03 values.
- **Identity/selection:** `itemId` is caller-supplied and unique per request; the
  source feed id is preserved verbatim; scoped identity includes dataset,
  species scope, and feed id. Repeated source selection with distinct item ids
  is preserved and warned; same-id duplicates and conflicting scoped content are
  fatal. Same name/different ids is valid; same id across namespaces is warned.
- **Completeness:** `complete` only when the horse snapshot is complete and all
  selected classifications/nutrients are resolved; otherwise `partial` with
  warning-only diagnostics. Duplicate/structural warnings do not reduce
  completeness; unresolved upstream data does.
- **Settings/objective:** no defaults; unknown keys dropped; invalid known values
  fatal. `quantityBasis` is declared basis metadata, not converted or defaulted.
  `objectivePolicy` is metadata only, never interpreted/executed; Q7 remains a
  product decision for objective/constraint construction (Phase 07+).
- **Failure semantics:** fatal diagnostics return `{ ok: false, diagnostics }`
  with all collected entries; a failed Phase 03 result without a snapshot is
  fatal; a partial/failed result with a snapshot is assembled as partial.
  `ok: false` never returns a partial request.
- **Immutability:** the request tree is deeply frozen and cloned; `Missing`/
  missing/ambiguous/unresolved data is preserved. Non-plain referenced values
  do not occur in the Phase 02/03 contracts; the targeted clone avoids JSON
  type loss.
- **No validation/normalization/solving:** full cross-field/feasibility checks
  are Phase 05; unit/basis normalization is Phase 06; LP/model/solver are
  later phases.

## Tests

New: `packages/core/test/formulation/request-assembly/`

- `request-assembly.test.ts` — happy path, request shape/order/settings,
  completeness, no hidden enrichment, scoped identity, settings metadata.
- `request-identity.test.ts` — caller id/schema/correlation, invalid ids/schema,
  duplicate/conflicting/shared identities, scoped identity behavior.
- `request-immutability.test.ts` — no input mutation/freeze, frozen request,
  cycle safety, reassembly determinism, non-aliasing.
- `request-semantics.test.ts` — order preservation, repeated selection, same
  name/different ids, same id across namespaces, no zero-fill/defaults, no
  hidden enrichment.
- `request-diagnostics.test.ts` — fatal vs partial/unresolved diagnostics,
  all-collected-diagnostics behavior, completeness rules.
- `request-integration.test.ts` — real 9 statuses x 3 weights matrix, partial/
  conflicting real cases, 500 kg adult_average + alfalfa/oats assembled example.
- `request-public-api.test.ts` — exports, type narrowing, readonly collections,
  no solver keys, scoped identity, settings, no hidden defaults/no upstream or
  legacy imports.

Counts: 98 new tests across 7 files. Full formulation suite: 22 files / 392
tests, all passing. Full core suite: 53 files / 1620 tests, all passing.
`tsc --noEmit` (source) and `test:types` clean.

## Documentation

New:

- `docs/engine/request-contract.md` — canonical Phase 04 public contract
  (types, identity, duplicate/completeness/immutability/versioning, Phase 05
  expectations).
- `docs/engine/request-assembly.md` — purpose, inputs, 7-step pipeline,
  duplicate policy, immutability, partial table, public example, non-goals,
  Phase 05 handoff.
- `docs/engine/request-assembly-source-mapping.md` — required field→source/unit/
  basis/provenance table and a condensed real assembled example
  (500 kg `adult_average` + alfalfa/oats; CP 630 g/day, DE 16.7 Mcal/day,
  DFI 7.5–10 kg/day, 1.5–2 %, complete).
- `docs/engine/phases/phase-04-request-assembly.md` (this file).

Updated: `docs/engine/README.md`, `architecture.md`, `pipeline.md`,
`contracts.md` (6.22–6.26), `units-and-bases.md`, `validation-and-errors.md`
(Phase 04 diagnostic table and strategy items 8–11),
`testing-strategy.md`, `decisions/decisions.md` (D13–D18),
`phases/phase-reports.md`, root `AGENTS.md`, and `ROADMAP.md`.

## Real-data verification

- 500 kg `adult_average` + `alfalfa_hay_early_bloom`/`oats_grain` assembles
  `ok: true`, `completeness: "complete"`, no diagnostics, with CP 630 g/day
  (reported 0.63 kg, source 630 g), DE 16.7 Mcal/day (reported 0.0334 Mcal/kg,
  source 16.7 Mcal/day), DFI 7.5–10 kg/day (1.5–2 %, as-fed, no DM conversion),
  `inputUnmutated: true`.
- 9 statuses x 3 weights (27 cases) match Phase 03 upstream outputs; assembly
  remains complete and deterministic.
- Partial/conflicting real cases produce warning-only `partial` or fatal
  diagnostics as designed, with no zero-fill and no partial request on failure.
- Request is frozen, input is unmutated, and reassembly is deterministic.

## Verification commands / results

- `pnpm --dir packages/core exec tsc --noEmit` — PASS (0 errors).
- `pnpm --dir packages/core run test:types` — PASS.
- `pnpm --dir packages/core exec vitest run test/formulation` — 22 files /
  392 tests PASS.
- `pnpm --dir packages/core exec vitest run test/formulation/request-assembly`
  — 7 files / 98 tests PASS.
- `pnpm --dir packages/core run test` — 53 files / 1620 tests PASS.
- `pnpm --dir packages/core exec tsup calc/formulation/index.ts --format esm --dts`
  — PASS; `dist/index.d.ts` 63.61 KB declarations.
- `pnpm --dir packages/core run workflow:audit` — PASS (0/0/0).
- `pnpm data:check` / `pnpm data:validate` — PASS.
- `git diff --check` — clean; Prettier clean on changed/new files.
- Build: targeted formulation entry/ESM+DTS succeeds. Repo-wide
  `pnpm --dir packages/core run build` still exits 1 at the **pre-existing**
  `calc/workflow/validator.ts:59` DTS sourcemap error, unrelated to Phase 04
  (documented in AGENTS.md and reproduced on the baseline).

Pre-existing out-of-scope (unchanged): 12 root `tsc` zod errors in
`scripts/data/`, 33 pre-existing core `format:check` files in unmodified paths,
Bazel `//...` node_modules symlink parse error, and the tsup `--dts`
`validator.ts:59` error.

## Blockers carried forward

- Q7 (objective policy: feasibility vs cost) remains a product decision required
  before objective/constraint construction (Phase 07+); Phase 04 assembly does
  not require it and never interprets it.
- No new Phase 04 blockers.

## Next phase

Phase 05 — validation of the assembled request: cross-field consistency,
feasibility/readiness, and diagnostic/blocking rules, preserving
`partial`/diagnostics and not treating them as complete. Phase 06 — unit/basis
normalization. Q7 remains required before objective/constraint construction
(Phase 07+).
