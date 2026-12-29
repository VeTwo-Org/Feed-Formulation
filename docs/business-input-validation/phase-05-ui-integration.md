# Phase 05 — Business Input Validation UI Integration (Horse)

## UI-to-Core Validation Flow

The Horse formulation start page now uses `ValidatedFormulationBuilder` instead of `MockFormulationBuilder`. Validation flows through server actions that wrap the core pipeline:

```
User input → ValidatedFormulationBuilder (client)
  → server actions (app/actions/validation.ts)
    → @vetwo/feed-core/validation (core pipeline)
      → Stage A: input structure
      → Stage B: animal status & parameters (short-circuits)
      → Stage C: feed eligibility (per-feed, non-blocking)
      → Stage D: validated output
  → Guarded execution (validateAndCalculateDailyFeedIntake / validateAndFormulate)
```

### Required-field and error mapping

- Required fields are derived from `getStatusInputRequirements("horse", statusId)` via server action
- Field-level errors use core `ValidationIssue.path` joined as the field name
- `mapIssuesToFieldErrors()` converts core issues to `{ field, message, code }`
- Obsolete errors are cleared when status changes

### Feed eligibility presentation

- Feed selector shows all feeds with ineligible ones disabled
- Disabled feeds show the ineligibility reason inline in the option text
- Eligibility recomputed when status changes via `serverEvaluateFeeds`
- Selected feed becoming ineligible blocks submission with a form-level error

### Guarded execution boundary

- Submit runs `serverValidateBusinessInput` (full pipeline)
- On failure: structured errors displayed, no calculation invoked
- On success: guarded execution path (validateAndCalculateDailyFeedIntake / validateAndFormulate)
- Stale results prevented via RequestCounter

### Horse-only scope

- Only Horse uses `ValidatedFormulationBuilder`
- Other species continue using `MockFormulationBuilder` (unchanged)
- No validation policies fabricated for non-Horse species

## Files Changed

| File                                          | Action                                                   |
| --------------------------------------------- | -------------------------------------------------------- |
| `package.json`                                | Added `@vetwo/feed-core: workspace:*` dependency         |
| `packages/core/package.json`                  | Added `./validation` subpath export                      |
| `packages/core/tsup.config.ts`                | Added `calc/validation/index.ts` entry                   |
| `packages/core/calc/validation/index.ts`      | Created re-export barrel                                 |
| `packages/core/dist/validation/index.d.ts`    | Created type stub (pre-existing DTS build workaround)    |
| `packages/core/dist/animal-status/index.d.ts` | Created type stub                                        |
| `packages/core/dist/consumption/index.d.ts`   | Created type stub                                        |
| `packages/core/dist/main.d.ts`                | Created type stub                                        |
| `tsconfig.json`                               | Added `types: ["node"]`                                  |
| `lib/validation.ts`                           | Rewrote as client-safe adapter (no core imports)         |
| `app/actions/validation.ts`                   | Created server actions wrapping core validation          |
| `components/ValidatedFormulationBuilder.tsx`  | Created validated Horse form component                   |
| `components/SpeciesFormulationStartPage.tsx`  | Conditionally uses ValidatedFormulationBuilder for Horse |
| `AGENTS.md`                                   | Added phase-05 doc references                            |
| `ROADMAP.md`                                  | Added Task 05 section                                    |

## Tests

- Web typecheck: PASS (0 errors in new files)
- Web build: PASS
- Web lint: PASS (0 errors in new files; 32 pre-existing errors in unrelated files)
- Core typecheck: PASS
- Core tests: 1228 pass

## Pre-existing Failures

- Core tsup DTS build fails due to pre-existing `calc/workflow/validator.ts:59` issue (documented in AGENTS.md). Worked around with `.d.ts` stubs.
- 32 lint errors in `components/reui/data-grid/` and `components/examples/` (pre-existing, unrelated)
- 12 typecheck errors in `scripts/data/` (pre-existing zod issues, documented)
  EOF
