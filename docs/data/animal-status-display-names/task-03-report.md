# Task 03 — Animal Status Display Names: Consumer Integration Report

**Phase:** Animal Status Display Names
**Task:** 03 — Integrate into consumers (data-consumption + selection flows)
**Status:** SUCCESS
**Date:** 2026-12-24

## Result

Exposed the canonical per-species animal status display names through a typed
shared adapter in `@vetwo/feed-core`. Status IDs remain the only values used for
lookup, selection, validation, persistence, and calculations; display labels are
presentation-only metadata. No calculation, resolver, scientific value, unit,
constraint, or formula was changed. No new scientific workflow, resolver, or
mobile app was introduced (none existed). No commit/merge/push.

## Consumer contract exposed

Source of truth: generated per-species `displayNames` metadata (Task 02), keyed
by canonical status ID → explicit display label. Consumed via
`@vetwo/feed-core/animal-status` (new tsup entry + package.json subpath export).

```ts
type AnimalStatusOption = {
  readonly value: string; // canonical status ID (lookup/calc key)
  readonly label: string; // explicit human-readable display name
};
```

Public API (`packages/core/calc/animal-status/displayNames.ts`, re-exported from
`packages/core/calc/animal-status/index.ts`):

- `getStatusOptions(species): readonly AnimalStatusOption[]` — selectable options
  for a species, preserving generator ordering; `[]` for beef/poultry/unknown.
- `getStatusLabel(species, statusId): string | undefined` — explicit label, or
  `undefined` when metadata is missing (handled explicitly; never fabricated).
- `hasStatusOptions(species): boolean` — true iff the species has statuses.
- `getSupportedSpecies(): readonly string[]` — all 7 species.
- `assertCanonicalStatusId(species, statusId): void` — throws when a display
  label is passed where a canonical ID is required (calculation boundary guard).

Build wiring:

- `packages/core/tsup.config.ts` — added `calc/animal-status/index.ts` entry.
- `packages/core/package.json` — added `"./animal-status"` subpath export
  (types/import/default → `dist/animal-status/index.*`).

Note: the ESM build of `animal-status` succeeds. The `.d.ts` declaration build is
blocked by the pre-existing `calc/workflow/validator.ts:59` tsup `--dts` sourcemap
parse error (documented out of scope; affects all subpath exports equally).
`check-types` (tsc) passes clean.

## Species with / without selectable statuses

| Species | Selectable statuses | Notes                                             |
| ------- | ------------------- | ------------------------------------------------- |
| Horse   | 37                  | full resolver + requirements                      |
| Rabbit  | 4                   | top-level categories                              |
| Goat    | 7                   | `goat_requirements` + `additional_requirements`   |
| Sheep   | 17                  | `.requirements` only; concentration view excluded |
| Dairy   | 2                   | weight-keyed                                      |
| Beef    | 0                   | no explicit status IDs; no selector rendered      |
| Poultry | 0                   | empty `requirements.json`; no selector rendered   |

## Calculation boundaries preserved

- `resolveAnimalStatus()` unchanged: inputs/returns canonical `statusId` only;
  never emits or accepts a display label as a status.
- `nutrientRequirement()`, `dailyFeedIntake()`, GuidedFeed, diet-proportion,
  LP/HiGHS untouched.
- Display metadata is never passed into strict scientific-data normalizers.
- Beef/poultry: no resolver registered → `UNREGISTERED_SPECIES` (existing
  behavior preserved); no empty/invented status selector.
- Provisional Task 02 fallback labels retained:
  - Goat `milk_production_per_kg` → `"Milk Production"`
  - Dairy `maintenance_plus_last_2_months_gestation` → `"Maintenance (Late Gestation)"`

## Example (visible label vs submitted ID)

```ts
const options = getStatusOptions('horse');
// [{ value: "growing_4m", label: "Growing (4 Months)" }, ...]

// UI renders: <option value="growing_4m">Growing (4 Months)</option>
// Submission/persistence/calculation uses: "growing_4m" (the canonical ID)
// Never: "Growing (4 Months)" (the label)

const label = getStatusLabel('horse', 'growing_4m'); // "Growing (4 Months)"
assertCanonicalStatusId('horse', 'growing_4m'); // OK
assertCanonicalStatusId('horse', 'Growing (4 Months)'); // throws (label ≠ ID)
```

## Files changed

| File                                                     | Change                                        |
| -------------------------------------------------------- | --------------------------------------------- |
| `packages/core/calc/animal-status/displayNames.ts`       | NEW — shared display-name adapter             |
| `packages/core/calc/animal-status/index.ts`              | re-export adapter + `AnimalStatusOption` type |
| `packages/core/tsup.config.ts`                           | added `calc/animal-status/index.ts` entry     |
| `packages/core/package.json`                             | added `"./animal-status"` subpath export      |
| `packages/core/test/animal-status-display-names.test.ts` | NEW — 29 tests (all 8 criteria)               |

No generated data files, scientific sources, schemas, or APIs modified.

## Tests executed (all green)

| Gate                                      | Result                              |
| ----------------------------------------- | ----------------------------------- |
| core `test` (incl. new file)              | 1067/1067 pass (28 files)           |
| new `animal-status-display-names.test.ts` | 29/29 pass                          |
| core `check-types`                        | PASS                                |
| `workflow:audit`                          | PASS (0 ERROR / 0 WARNING / 0 INFO) |
| `pnpm data:validate`                      | PASS (7 species)                    |
| `pnpm data:test`                          | 317/317 pass                        |
| `pnpm data:check`                         | PASS (packages synchronized)        |
| `git diff --check`                        | clean                               |
| Prettier on changed files                 | clean                               |

## Pre-existing / out-of-scope (not caused by Task 03)

- Core `build` tsup `--dts` sourcemap error at
  `calc/workflow/validator.ts:59` — pre-existing, documented in AGENTS.md;
  blocks `.d.ts` generation for all subpath exports equally; ESM build of
  `animal-status` succeeds; `check-types`/tests green.
- `bazel build //...` node_modules symlink parse error — pre-existing,
  unrelated; targeted vitest targets build/pass.
- 33 core `format:check` files (trace/_, docs/educational/_, etc.) —
  pre-existing, unmodified, not Task 03 files.
- Two `Needs review` labels (goat `milk_production_per_kg`, dairy
  `maintenance_plus_last_2_months_gestation`) retain Task 02 fallback labels
  and await domain-expert confirmation.

## Remaining (separate task)

UI/GuidedFeed selection surfaces that render status labels and submit canonical
IDs — none existed in this codebase to integrate with; screen-level consumer
wiring is a separate task.

## Confirmation

- 67/67 explicit status IDs exposed with valid labels (fallbacks for 2 review items).
- Calculation behavior and scientific data unchanged (metadata-only adapter).
- All data, core, workflow-audit, and formatting gates pass.
