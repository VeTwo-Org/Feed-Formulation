# Formulation Engine — Canonical FormulationRequest Contract (Phase 04)

## Status

Phase 04 contract. This document owns the canonical request shape. Other Phase 04
documentation must not define a competing request model.

## Purpose

`FormulationRequest` is the single, explicit, immutable snapshot that combines:

1. the Phase 03 horse requirements adapter result (horse reference, CP/DE/DFI
   snapshot, observations, diagnostics, and state);
2. Phase 02 classified feed selections (stable source identity, classification,
   nutrient descriptors, provenance, and input-immutability flags);
3. caller-supplied request identity/metadata;
4. explicit caller formulation settings.

It is an input snapshot for later phases. Phase 04 does not validate formulation
feasibility, normalize units, recalculate requirements or DFI, build an LP model,
or solve.

## Public types

```ts
export const FORMULATION_REQUEST_SCHEMA_VERSION = '1.0' as const;

export interface FormulationRequestIdentity {
  readonly id: string; // caller-supplied, required, non-empty
  readonly schemaVersion: string; // must equal "1.0"
  readonly correlationId?: string; // optional caller correlation/reference
}

export interface FormulationSelectedFeed {
  readonly itemId: string; // caller-supplied, required, unique per request
  readonly feed: ClassifiedFeedRecord; // authoritative Phase 02 record
}

export type FormulationRequestCompleteness = 'complete' | 'partial';

export interface FormulationRequest {
  readonly id: string;
  readonly schemaVersion: '1.0';
  readonly correlationId?: string;
  readonly horse: HorseRequirementsAdapterResult;
  readonly selectedFeeds: ReadonlyArray<FormulationSelectedFeed>;
  readonly settings?: Readonly<FormulationSettings>;
  readonly completeness: FormulationRequestCompleteness;
  readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
}

export interface FormulationRequestAssemblyInput {
  readonly identity: FormulationRequestIdentity;
  readonly horse: HorseRequirementsAdapterResult;
  readonly selectedFeeds: ReadonlyArray<FormulationSelectedFeed>;
  readonly settings?: FormulationSettings;
}

export type FormulationRequestAssemblyResult =
  | { readonly ok: true; readonly request: FormulationRequest }
  | { readonly ok: false; readonly diagnostics: ReadonlyArray<FormulationErrorEntry> };
```

`HorseRequirementsAdapterResult`, `ClassifiedFeedRecord`, `FormulationSettings`,
and `FormulationErrorEntry` are existing Phase 01–03 contracts; Phase 04 does not
redeclare or reinterpret them.

## Section meanings

### Identity

- `id` is stable and caller-supplied. The assembler never generates ids, timestamps,
  or random values. A missing/blank/non-string id or a control-character id is an
  assembly failure.
- `schemaVersion` must be exactly `"1.0"`. Missing or unsupported versions are
  assembly failures. There is no version negotiation in Phase 04.
- `correlationId` is optional caller metadata. It is copied verbatim when supplied
  and omitted when not supplied.

### Horse

`horse` is the canonical Phase 03 adapter result, attached as a content-identical
structural clone. It preserves:

- `state` (`complete`, `partial`, or `failed`);
- `horse` reference (`species`, `statusId`, `weightKg`, `source`);
- the canonical `snapshot` (CP/DE/DFI bounds as `Requirement<number> | Missing`,
  source, optional state/diagnostics/observations);
- `observations` (reported/source values, semantics, basis evidence, DFI percent
  and kg/day ranges, as-fed basis);
- all upstream diagnostics.

The assembler does not re-resolve status, re-call requirement/DFI APIs, recalculate,
zero-fill, or replace a missing value. A `failed` result without a snapshot is an
assembly failure (`MISSING_HORSE_SNAPSHOT`); a `partial`/failed result with a snapshot
is assembled as `completeness: "partial"` with warnings.

### Selected feeds

`selectedFeeds` is an ordered collection, preserving caller order. Each entry has:

- `itemId`: a stable selected-request identity, unique within the request. It is
  distinct from the source feed identity and is never derived from an array index.
- `feed`: the authoritative Phase 02 `ClassifiedFeedRecord`, preserved in content:
  `identity` (feed id, display name, species scope, source dataset, source ref),
  `classification` (status, classification, conflicting values, diagnostics),
  `cp`/`de`/`dryMatter` descriptors (status, value, unit, basis, field path,
  source, optional diagnostic), and `inputUnmutated`.

The assembler does not classify, filter, look up, substitute, deduplicate by name,
or reorder feeds. Repeated selection of the same source feed is allowed only when
each selection has a distinct `itemId`; it is preserved explicitly and reported
with `DUPLICATE_SOURCE_FEED_IDENTITY` (warning). Identical `itemId` values are a
fatal `DUPLICATE_SELECTED_ITEM_ID`.

### Settings

`settings` is optional and copied explicitly. It contains only the known
`FormulationSettings` fields:

- `quantityBasis?: "kgDMPerDay" | "kgAsFedPerDay"` — declared basis metadata,
  caller-supplied, no default, not normalized.
- `objectivePolicy?: "feasibility" | "cost"` — caller metadata only. It is not an
  executable objective and does not make the request cost-minimizing. The final
  objective policy remains undecided (Q7); Phase 11 must approve any executable
  objective. The assembler never adds an objective policy or interprets the setting.

Unknown keys are dropped, not copied. Omitted settings remain omitted (no hidden
defaults). Invalid known values are fatal `UNSUPPORTED_FORMULATION_SETTING`.

### Completeness and diagnostics

`completeness` is `"partial"` when the horse snapshot is incomplete or any selected
feed has unresolved classification/nutrient information or an unresolved measurement
basis/unit. Explicit repeated source selection and shared feed ids across
namespaces are warnings but do not by themselves make the request partial.

`diagnostics` contains assembler-generated warnings/unresolved notes only. A
successful result never contains fatal diagnostics. On `ok: false`, the result
returns all collected diagnostics (including warnings) so no diagnostic is lost.

Assembly failures are structural: identity/schema/item/source identity/source
reference/empty feed list/species/settings/identity conflicts. Unresolved upstream
data (horse partial, feed classification or nutrient descriptor issues) is assembled
as `completeness: "partial"` with warnings; it is not silently converted to a
complete request or to a failure. Full scientific validation remains Phase 05.

## Stable identities and duplicate policy

- **Source feed identity** = `sourceDataset` + `speciesScope` + `feedId`, exposed by
  `getScopedFeedIdentity()` using a NUL-separated composite. The original `feedId`
  is never changed, slugified, or replaced by an index. Different namespaces with
  the same feed id remain distinct.
- **Selected-item identity** = `itemId`, unique per request. It identifies the
  selection, not the source record.
- Same source feed selected twice with distinct item ids: valid explicit repeated
  selection; warning `DUPLICATE_SOURCE_FEED_IDENTITY`; both items preserved.
- Same `itemId` twice: fatal `DUPLICATE_SELECTED_ITEM_ID`.
- Same feed id in different source namespaces: distinct scoped identities; warning
  `FEED_ID_SHARED_ACROSS_NAMESPACES`; both items preserved.
- Same display name with different ids: distinct feeds; no diagnostic.
- Same scoped identity with different content: fatal
  `CONFLICTING_SOURCE_FEED_IDENTITY`; records are not merged.
- Missing/empty feed id, species scope, or source dataset: fatal
  `INVALID_SOURCE_FEED_IDENTITY`.
- Missing/blank source reference: fatal `MISSING_FEED_SOURCE_REFERENCE`.

## Immutability strategy

The assembler performs a targeted structural clone of plain objects and arrays
(recursively, without JSON serialization) and deep-freezes the clone tree. The
assembled request is therefore independent of later mutation of caller-owned input
objects, and the assembler does not freeze or mutate its inputs.

- Justification: the Phase 02/03 contracts are plain data; a targeted clone avoids
  JSON type loss, avoids a generic deep-clone framework, and protects frozen/nested
  provenance and descriptor objects.
- Non-plain values (class instances, functions, maps) would be referenced unchanged;
  the Phase 02/03 contracts used here contain none.
- Request collections are `ReadonlyArray`/readonly properties at the type level and
  frozen at runtime.

## Versioning policy

- The request contract is versioned by `schemaVersion`.
- Phase 04 is `"1.0"`.
- Additive optional fields may be introduced in a compatible minor update only with
  a documented version decision; the assembler currently accepts only `"1.0"`.
- Removing/renaming fields or changing semantics requires a new major version and
  must not be silently mixed with `"1.0"` requests.

## Consumer expectations (Phase 05)

Phase 05 must:

1. require `ok: true` and treat `completeness: "partial"` as not ready;
2. inspect `horse.state`, snapshot presence, and `horse.diagnostics`;
3. validate selected-item/source identities, duplicate policy, and classification
   states;
4. validate CP/DE/DM availability, units, bases, semantics, and DFI bounds;
5. validate settings and cross-field consistency;
6. perform all scientific validation/normalization, not Phase 04.

Phase 04 deliberately leaves feasibility, normalization, coefficient construction,
constraints, objective execution, LP assembly, and solving to later phases.
