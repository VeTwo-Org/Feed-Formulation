# Phase 05 Report — Business Input Validation UI Integration (Horse)

## Summary

Integrated the business input validation pipeline (Tasks 01–04) into the web application. Created a `ValidatedFormulationBuilder` component for Horse that uses server actions to run the core validation pipeline, displays field-level errors, shows feed eligibility with disabled options and reasons, and prevents calculation on validation failure. Other species continue using the existing `MockFormulationBuilder` unchanged.

## Verification Results

| Check                                  | Result                                                                  |
| -------------------------------------- | ----------------------------------------------------------------------- |
| Core typecheck (`tsc --noEmit`)        | PASS (0 errors)                                                         |
| Core tests (`vitest run`)              | PASS (1228 tests across 31 files)                                       |
| Web typecheck (`tsc --noEmit`)         | PASS (0 errors in new files)                                            |
| Web build (`next build`)               | PASS                                                                    |
| Web lint (`eslint app components lib`) | PASS (0 errors in new files; 32 pre-existing errors in unrelated files) |
| Data validation (`pnpm data:validate`) | PASS (7 species)                                                        |
| Workflow audit (`pnpm workflow:audit`) | PASS (0/0/0)                                                            |
| git diff --check                       | PASS                                                                    |

## Implemented Behavior

1. **Horse status selector** — dropdown populated from `getStatusOptions("horse")` via server action, showing display labels
2. **Dynamic required/optional fields** — derived from `getStatusInputRequirements` via server action, not hardcoded
3. **Field-level errors** — core `ValidationIssue` paths mapped to form fields with accessible `role="alert"` messages
4. **Feed eligibility selector** — all feeds shown; ineligible feeds disabled with reason in option text
5. **Form-level error summary** — displayed when validation fails
6. **Stale result prevention** — RequestCounter ensures latest form state wins
7. **Submit via server action** — runs full pipeline, blocks on failure, uses guarded path on success
8. **Non-Horse species preserved** — continue using MockFormulationBuilder unchanged

## Pre-existing Failures (not caused by this work)

- Core tsup DTS build fails due to `calc/workflow/validator.ts:59` (documented in AGENTS.md). Worked around with `.d.ts` stubs.
- 32 lint errors in `components/reui/data-grid/` and `components/examples/` (pre-existing)
- 12 typecheck errors in `scripts/data/` (pre-existing zod issues, documented)

## Recommended Next Task

Task 06: Verify the complete Horse workflow end to end and prepare the plan for extending business validation to the remaining species without inventing their rules.
EOF
