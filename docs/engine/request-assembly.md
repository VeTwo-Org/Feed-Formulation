# Formulation Engine — Request Assembly (Phase 04)

## Status

Phase 04 — COMPLETE (implementation + tests + documentation).

## Purpose and responsibility

Phase 04 turns the outputs of Phases 02 and 03 into one canonical,
caller-identified, immutable `FormulationRequest`. It is an assembly and
snapshot-integrity boundary, not a validation, normalization, optimization, or
solver layer.

The assembler:

- attaches the Phase 03 horse adapter result (canonical snapshot, observations,
  state, and diagnostics) without re-resolving status or recalculating;
- attaches explicitly selected Phase 02 classified feed records without
  classifying, filtering, substituting, or reordering;
- preserves stable source identities, selected-item identities, units, bases,
  semantics, provenance, and diagnostics;
- stores only explicit caller settings, with no hidden defaults;
- performs minimal structural checks for unambiguous identity/selection;
- returns a successful request (possibly `completeness: "partial"`) or a structured
  failure with actionable diagnostics.

The assembler does not:

- validate formulation feasibility or cross-field consistency beyond assembly
  identity/selection shape (Phase 05);
- normalize units or bases (Phase 06);
- calculate nutrient coefficients, DFI, requirements, or any nutritional quantity
  (Phases 07+ / Phase 03);
- build decision variables, constraints, an objective, an LP model, or call a
  solver (Phases 08–11);
- read source files, access networks, use clocks, or generate ids.

## Inputs from Phases 02 and 03

### Phase 03 horse requirements

Public API: `adaptHorseRequirements({ statusResult, weightKg }, options)` from
`calc/formulation/horseRequirements.ts`, or the raw wrapper
`adaptHorseRequirementsFromStatusInput(...)`.

The assembler consumes the resulting `HorseRequirementsAdapterResult`, which
contains:

- `state`: `complete` | `partial` | `failed`;
- `horse`: `{ species, statusId, weightKg, source }`;
- `snapshot`: `cp`, `de`, `dfiLower`, `dfiUpper` as
  `Requirement<number> | Missing`, plus `source`, optional `state`,
  `diagnostics`, and `observations`;
- `observations`: CP/DE reported/source/value/unit/semantics/time basis and DFI
  percent range, kg/day bounds, as-fed basis, weight/status, and evidence.

The default Phase 03 path never re-resolves animal status. Phase 04 also does not
call `resolveAnimalStatus()`, `nutrientRequirement()`, or `dailyFeedIntake()`; it
attaches the result it is given. A partial result with a snapshot is preserved;
a failed result without a snapshot is an assembly failure.

### Phase 02 classified feeds

Public APIs: `classifyFeedRecord()`, `classifyFeedCatalog()`, `loadFeeds()`,
`getFeedById()`, and `getFeedCatalog()` from
`calc/formulation/classification/`.

The assembler consumes `ClassifiedFeedRecord` values, which include:

- `identity`: `feedId`, `displayName`, `speciesScope`, `sourceDataset`,
  `sourceRef`;
- `classification`: `status` (`known`/`unknown`/`missing`/`conflicting`),
  `classification`, `conflictingValues`, and `diagnostics`;
- `cp`, `de`, `dryMatter` descriptors: `status` (`present`/`missing`/`invalid`/
  `ambiguous`), `value?`, `unit?`, `basis?`, `fieldPath`, `source`, and an optional
  `diagnostic`;
- `inputUnmutated`.

The caller maps stable feed ids to classified records. The assembler does not
inspect raw `data/horse/feeds.json`, re-run classification, or add unselected feeds.

### Caller settings

Only explicit `FormulationSettings` are accepted: optional `quantityBasis` and
optional `objectivePolicy`. There are no defaults. `objectivePolicy` is metadata,
not an executable objective; Q7 remains undecided and Phase 11 must approve any
executable objective. Unknown keys are dropped.

## Assembly pipeline

1. **Identity**: validate `id` (missing vs invalid), `schemaVersion` (`"1.0"`),
   and optional `correlationId`. No id generation.
2. **Horse**: require a snapshot; verify horse species; attach a content-identical
   clone. If the adapter state is not complete, add `INCOMPLETE_HORSE_SNAPSHOT` and
   specific unresolved requirement/bound warnings when applicable.
3. **Selected feeds**: require a non-empty array; validate each `itemId` (blank,
   non-string, duplicate), each source identity (feed id, species scope, dataset,
   source reference), classification status, and CP/DE/DM descriptor status/unit/basis.
   Preserve input order.
4. **Identity conflicts**: group by scoped source identity (`sourceDataset` +
   `speciesScope` + `feedId`) and by feed id. Identical repeated selections are a
   warning; conflicting content is fatal; shared ids across namespaces are a
   warning.
5. **Settings**: copy known fields only; reject invalid known values.
6. **Snapshot construction**: clone the horse result and feed records, build the
   frozen request, and compute `completeness` from unresolved upstream state.
7. **Result**: if any diagnostic blocks progression, return `ok: false` with all
   diagnostics. Otherwise return `ok: true` with the frozen request and warning-only
   diagnostics.

Diagnostics are appended in a deterministic order: identity, horse, per-feed in
input order, cross-feed identity checks, settings. `ok: false` returns all collected
diagnostics, including warnings, so no diagnostic is lost.

## Identity and duplicate policy

- Source feed identity is scoped by dataset, species scope, and feed id. The original
  feed id is never changed or replaced by an index.
- Selected item identity (`itemId`) is unique per request and distinct from source
  identity.
- Repeated selection of the same source feed is valid only with distinct item ids;
  it is preserved explicitly and warned. The same item id twice is fatal.
- The same feed id in different namespaces is distinct; a warning records the
  scoping. Same display names with different ids are distinct.
- Same scoped identity with different content is fatal
  (`CONFLICTING_SOURCE_FEED_IDENTITY`); records are never merged or silently
  deduplicated.
- Missing/empty source id, scope, or dataset is fatal
  (`INVALID_SOURCE_FEED_IDENTITY`); a missing source reference is fatal
  (`MISSING_FEED_SOURCE_REFERENCE`).

## Immutability and snapshot integrity

- Public types are readonly; collections are `ReadonlyArray`.
- The assembler recursively clones plain objects/arrays and deep-freezes the cloned
  request tree. It does not mutate or freeze caller-owned inputs.
- Cloning is structural (no JSON serialization), preserving numeric values, `undefined`,
  and nested provenance/diagnostic objects. Non-plain values are referenced, but the
  Phase 02/03 contracts used here contain none.
- Reassembling the same inputs produces an equivalent request and does not mutate a
  previous output. Mutating caller-owned inputs after assembly does not alter the
  request.
- No source dataset is modified.

## Partial upstream and diagnostic states

| Situation                                                                                                                                              | Result      | Completeness                              | Notes                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- | ----------------------------------------- | ------------------------------------------------------------ |
| Structural problem (identity, schema, empty feeds, duplicate item id, conflicting identity, invalid setting, non-horse, failed horse without snapshot) | `ok: false` | —                                         | All collected diagnostics returned                           |
| Horse partial with snapshot, or unresolved feed classification/nutrient descriptor/unit/basis                                                          | `ok: true`  | `partial`                                 | Warning-only diagnostics; original values/statuses preserved |
| Complete horse + all feed classifications/descriptors valid                                                                                            | `ok: true`  | `complete`                                | Empty diagnostics when no warnings                           |
| Repeated source selection with distinct item ids                                                                                                       | `ok: true`  | `complete` (unless other unresolved data) | Warning `DUPLICATE_SOURCE_FEED_IDENTITY`                     |
| Same feed id in different namespaces                                                                                                                   | `ok: true`  | `complete` (unless other unresolved data) | Warning `FEED_ID_SHARED_ACROSS_NAMESPACES`                   |

Missing CP/DE/DM descriptor values remain missing (never zero); unresolved
classifications remain unresolved; unknown bases/units remain unresolved. Full
validation and feasibility remain Phase 05.

## Public API

```ts
import {
  FORMULATION_REQUEST_SCHEMA_VERSION,
  assembleFormulationRequest,
  getScopedFeedIdentity,
} from '@vetwo/feed-core/formulation';
import type {
  FormulationRequest,
  FormulationRequestAssemblyResult,
  FormulationRequestIdentity,
  FormulationSelectedFeed,
} from '@vetwo/feed-core/formulation';

const result = assembleFormulationRequest({
  identity: { id: 'req-001', schemaVersion: '1.0', correlationId: 'trace-1' },
  horse: phase03AdapterResult,
  selectedFeeds: [
    { itemId: 'item-0', feed: classifiedAlfalfa },
    { itemId: 'item-1', feed: classifiedOats },
  ],
  settings: { quantityBasis: 'kgAsFedPerDay' },
});

if (result.ok) {
  if (result.request.completeness === 'partial') {
    // Do not treat as ready for formulation; inspect horse.state/feed descriptors.
  }
} else {
  // result.diagnostics includes all collected diagnostics.
}
```

`getScopedFeedIdentity(feed)` returns the NUL-separated scoped source identity.
`FORMULATION_REQUEST_SCHEMA_VERSION` is `"1.0"`.

## Non-goals

- No full Phase 05 validation (cross-field consistency, feasibility, readiness
  rules beyond assembly completeness).
- No Phase 06 unit/basis normalization or conversion.
- No Phase 07 nutrient coefficients, Phase 08 variables, Phase 09 DFI constraints,
  Phase 10 CP/DE constraints, Phase 11 objective, LP assembly, or solver.
- No feed filtering/classification/substitution.
- No objective execution or implicit cost minimization.
- No legacy formulation code or raw data access.

## Phase 05 handoff

Phase 05 receives the canonical request and must validate:

1. request id/schema/version and assembly result state;
2. horse snapshot completeness, state, CP/DE/DFI bounds, semantics, and diagnostics;
3. selected-item/source identities, duplicate/conflict policy, and classification
   states;
4. CP/DE/DM availability, original units/bases, analysis provenance, and missing
   versus zero semantics;
5. DFI percent/kg/day bounds and as-fed basis;
6. settings and explicit caller intent;
7. cross-field consistency and readiness.

Phase 04 deliberately leaves unresolved upstream data in place and marks the
request `partial`; it does not decide feasibility or fill gaps.
