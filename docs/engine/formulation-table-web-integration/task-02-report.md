# Formulation Table Web Integration — Task 02 Report (Horse Inputs)

**Status:** COMPLETE (implementation + tests + verification).

## Scope

Built the horse-input section of `/Horse/formulation/start` so a user can select a canonical horse status, enter the parameters required by that status, see field-level validation, and produce a typed animal-input payload compatible with the new formulation engine. Ingredient selection, server-side formulation execution, and the result table belong to Tasks 03–05 and are out of scope here.

## Q7/D6

Resolved as a scoped decision: feasibility-only (zero-term minimize), source `User decision 2026-12-27: feasibility-only for the first executable Horse formulation integration; least-cost deferred.` Recorded in `docs/engine/decisions/decisions.md` and `docs/engine/units-and-bases.md`. Input work does not depend on the objective or solver policy, so it is not blocked.

## Canonical status source

Status IDs and labels come from the generated per-species display-names metadata (`data/horse/display-names.json`) consumed by `getStatusOptions('horse')` in `packages/core/calc/animal-status/displayNames.ts`, re-exported from `@vetwo/feed-core/animal-status` and `@vetwo/feed-core`. Values are canonical status IDs; labels are presentation-only. No second hardcoded status list is maintained.

## Parameter contract

Derived from the canonical domain contract in `@vetwo/feed-core/animal-status`:

- `HorseParameterSchema` (Zod), `HorseParameters` type.
- `HORSE_REQUIRED_PARAMETERS = ["ageInMonths"]`.
- `HORSE_OPTIONAL_PARAMETERS` (productionCategory, workIntensity, maintenanceLevel, sex, isBreeding, pregnantMonth, lactatingMonth, breedingStatus, pregnancyMonth, lactationMonth).

Per-status required/optional/conditional fields, numeric types, units, and bounds are derived by `buildHorseStatusInputRequirements(statusId)` in `packages/core/calc/validation/business-input/horse/rules.ts`, which categorizes each status (`growing` | `worker` | `maintained` | `breeder-male` | `breeder-female`) without a hardcoded duplicate status list. Status IDs come from `HORSE_STATUS_IDS`.

## Status-to-field mapping (derived, not hardcoded)

| Category       | Example statuses                                 | Required fields                                   | Conditional fields                                         |
| -------------- | ------------------------------------------------ | ------------------------------------------------- | ---------------------------------------------------------- |
| growing        | growing_4m, growing_18m_light, growing_24m_heavy | ageInMonths                                       | workIntensity (declared for growing; applies 13–23 months) |
| worker         | working_light, working_heavy, working_very_heavy | ageInMonths, productionCategory, workIntensity    | none                                                       |
| maintained     | adult_minimum, adult_average, adult_high         | ageInMonths, productionCategory, maintenanceLevel | none                                                       |
| breeder-male   | stallions_nonbreeding, stallions_breeding        | ageInMonths, productionCategory, sex, isBreeding  | none                                                       |
| breeder-female | pregnant_1m..11m, lactating_1m..6m               | ageInMonths, productionCategory, sex              | pregnancyMonth (pregnant), lactationMonth (lactating)      |

`ageInMonths` (unit: months, min 0) is required for every status; there are no weightless statuses. Pregnancy/lactation months are integer 1–11 / 1–6 respectively.

## Payload contract (interface for Task 03)

```
{
  species: "horse",
  statusId: string,           // canonical ID from getStatusOptions('horse')
  weightKg: number,           // > 0, kg
  season: "summer" | "winter",
  parameters: Record<string, unknown>,   // typed via buildEngineParameters; empty fields omitted
  feedIds: readonly string[],   // appended by Task 03
  expectedStatusId: string,   // current canonical selection; server derives + compares
}
```

Stability key consumed by Task 03 to detect stale results:

```
buildFormulationInputKey({ statusId, weightKg, season, parameters, feedIds })
```

Task 03 appends `feedIds` to this key and calls the same `formulateHorse` server action without redesigning the form state system.

## Client vs server validation responsibilities

- Client (`lib/validation.ts` + `components/ValidatedFormulationBuilder.tsx`): immediate field-level feedback via `validateInputs` (missing status, missing required fields, empty/non-finite/out-of-range/non-integer/invalid-enum values, empty/duplicate feed list). Empty strings are preserved, never coerced to zero.
- Server: re-validates all submitted data again (Task 04 scope). The client never performs nutrient calculations, DFI calculations, solver calls, or presentation totals.

## Implementation

- `lib/validation.ts`: added doc comment labeling `FIELD_LABELS`/`ENUM_OPTIONS` as presentational-only mappings tied to `HorseParameterSchema`; added pure, exported `buildEngineParameters`, `INTEGER_FIELDS`, `validateInputs`, and `ValidateInputsInput` (no React/solver/server-only imports, unit-testable).
- `components/ValidatedFormulationBuilder.tsx`: imports `buildEngineParameters`/`validateInputs` from `@/lib/validation`; status selector with explicit unselected state; status-specific required/optional fields; field-level errors with `aria-describedby`/`role="alert"`; `buildEngineParameters` preserves empty input; `handleStatusChange` clears params (no stale hidden values); no legacy/solver imports in the client.
- Integrated into existing route: `app/Horse/formulation/start/page.tsx` → `SpeciesFormulationStartPage.tsx` → `ValidatedFormulationBuilder`.

## Tests

- `packages/core/test/business-input-validation-horse-requirements.test.ts` (19 tests): canonical coverage (every status exists once), unknown status returns null, categorization, required/optional/conditional fields per category, types/units/bounds.
- `lib/horse-input.test.ts` (included in `pnpm web:unit`): catalog uniqueness + label→ID mapping, payload builder (empty omitted, booleans, enums, no defaults), validation (missing status/weight/season/params, out-of-range, non-integer, invalid enum, empty/duplicate feeds, status-change clears requirements).

## Verification

| Check                                                                                                | Result                                                                    |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `pnpm --dir packages/core run check-types`                                                           | clean                                                                     |
| `pnpm --dir packages/core run test:types`                                                            | clean                                                                     |
| `pnpm --dir packages/core exec vitest run test/business-input-validation-horse-requirements.test.ts` | 19/19 pass                                                                |
| `pnpm web:unit`                                                                                      | 27/27 pass                                                                |
| `pnpm web:lint`                                                                                      | 0 errors (26 pre-existing warnings in unrelated data-grid/pipeline files) |
| `pnpm web:build`                                                                                     | exit 0                                                                    |
| `pnpm --dir packages/core run format:check`                                                          | clean                                                                     |
| `pnpm --dir packages/core run workflow:audit`                                                        | PASS 0/0/0                                                                |
| `pnpm data:check` / `pnpm data:validate`                                                             | PASS                                                                      |
| `git diff --check`                                                                                   | clean                                                                     |

## Remaining blockers (out of scope for this task)

Least-cost/cost objective and contract (deferred per user decision), DM conversion, non-Horse wiring, per-species formulation UI for other species, legacy core migration phases 02+, Bun-first migration phases, educational extraction Task 08, optimization/verification deferrals, and pre-existing repo-wide build/typecheck/format issues. No commit/stage/push/merge/reset/stash.
