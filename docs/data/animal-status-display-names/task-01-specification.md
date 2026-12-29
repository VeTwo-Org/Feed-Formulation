# Task 01 — Animal Status Display Names: Specification

**Phase:** Animal Status Display Names
**Task:** 01 — Audit and Naming Specification
**Status:** COMPLETE (audit-only; specification, no implementation)
**Date:** 2026-12-24

## Purpose

Define naming and storage rules for a proposed additive `displayName` on animal
statuses, so web/mobile UIs can render human-readable labels while submitting the
canonical `statusId`. This is a specification/audit deliverable; it does not modify
canonical data, schemas, generated packages, application code, or public APIs, and
does not run write-mode generation.

## Identity and Display Contract

- **Canonical ID** (`statusId`) is the value used for lookup, selection, validation,
  and calculations. It remains lowercase `snake_case` and is never renamed.
- **`displayName`** is an explicit, independent human-readable label. The UI renders
  the label and submits the canonical ID (not the label).
- Do **not** repurpose an existing `name` field. No `name`/`displayName` field currently
  exists in status data, so this is a purely additive field.
- Preserve existing public field meanings. `statusId`, `statusDefinition`,
  `parametersUsed`, and the result contract remain unchanged.
- Identical labels across species are allowed without merging records — each species
  catalog remains separate and authoritative on its own.

## Naming Rules

### Capitalization, spacing, punctuation

- Natural English Title Case for multi-word labels; capitalize the first word and
  principal words (e.g., "Maintenance, High Activity").
- Prefer a clear base concept plus qualifiers, e.g. `Base (Qualifier)` for a single
  qualifier and `Base (Group, Qualifier)` for multiple.
- Use commas to separate independent qualifiers (e.g., "First Lambs, Gestation, Early").
- Avoid jargon abbreviations not present in the source. Scientific abbreviations are
  kept only if they appear in the source (none currently appear in status IDs).
- No mandatory prefix (e.g., no "Status: " prefix).
- Trim leading/trailing whitespace; non-empty strings only.

### Readable labels for mobile and web

- Labels should fit typical list/dropdown widths; prefer concise qualifiers.
- No short labels/aliases in this task (full descriptive labels only).
- Do not introduce localization in this task.

### Distinguishing similar statuses within a species

- Preserve meaningful distinctions only where the source supports them: age (horse
  `growing_*`/`pregnant_*`/`lactating_*`), sex/stallion vs breeding, work intensity
  (light/moderate/heavy/very_heavy), maintenance level (minimum/average/high), activity
  level (low/medium/high), reproductive stage (gestation/lactation/pregnancy),
  singleton vs twin, early vs late, moderate vs rapid, and replacement class (ewe/ram).
- Do not add units or ranges absent from the source. The month concept in horse IDs
  (`4m`, `11m`, etc.) and the `2 months` in the dairy ID are present in the source,
  so they may be reflected; otherwise no units/ranges are added.

### Identical labels across species without merging

- If the same proposed label occurs for different species (e.g., "Maintenance" for
  Rabbit and Sheep), keep separate per-species records. The label is not a key.

## Where `displayName` Should Live

Recommended canonical storage: an additive field on each authoritative status record
in the species `requirements.json` source data (or an adjacent parallel metadata map
if records must stay immutable). Options, in order of preference:

1. **Additive field on the status entry** (e.g., `{"displayName": "..."}` alongside
   nutrients) — simplest for lookup and propagation; requires schema/type extension.
2. **Parallel metadata map keyed by status ID** — keeps nutrient records byte-identical;
   useful if existing consumers depend on exact record shape.

Both keep the canonical `statusId` as the key. Do not create a new production registry
in this task.

## Generation Propagation (Task 02)

- Future generation should propagate `displayName` from the authoritative source to
  generated packages via the existing generator — never by hand-editing generated files.
- The generator must add the field only for status exports (analogous to the feed
  `displayName` scoping to `exportName === "feeds"`), so constraint/grouping/entry keys
  are not affected.
- Keep calculation-key IDs untouched; `displayName` is metadata only.
- Regenerate via the official pipeline (`pnpm data:generate:all` in Task 02), not manually.

## Schema / Type Additivity Assessment

- Current `packages/core/calc/animal-status/types.ts` defines `AnimalStatusResultSuccess`
  with `statusDefinition: unknown` and a generic `parametersUsed`; it does not model a
  `displayName`. The shared `SpeciesResolverConfig.loadDefinitions()` returns
  `Record<string, unknown>`, so an additive metadata field can ride inside the
  definition or a parallel map without changing the result contract.
- **An additive field is supportable**, but it requires extending the species definition
  schema/types (and possibly a resolver `loadDefinitions` shape) in Task 02. This task
  does not change types or schemas. The generic `unknown` definition currently permits
  carrying a `displayName` without a contract change, but explicit typing is recommended
  in Task 02.
- No existing public field is repurposed; no breaking change to the result contract.

## Out of Scope (this task)

- No localization, aliases, short labels, or new production registry.
- No changes to feed material names or resolution of their 18 pending reviews.
- No production data, scientific values, formulas, units, constraints, generated
  packages, application code, or public API changes.
- No write-mode generation.

## Consumers and Generation Paths to Touch in Task 02

- Status selection UI / GuidedFeed (none currently read status display names — verify).
- Animal-status resolver definitions/registry (`horse/definitions.ts`, `horse/index.ts`).
- Data generator (`scripts/data/generator/merge.ts`, `validate.ts`) scoped to statuses.
- Generated packages/outputs (regenerated via official pipeline).
- Any consumer of `resolveAnimalStatus().statusDefinition` that would surface a label.

## Calculation Keys to Remain Untouched

All 67 mapped canonical IDs are calculation/lookup keys. In particular, Horse IDs drive
resolver regexes (`^pregnant_(\d+)m$`, `^lactating_(\d+)m$`) and the legacy
`animal-condition/types.ts` unions. `displayName` must not alter or replace them.
