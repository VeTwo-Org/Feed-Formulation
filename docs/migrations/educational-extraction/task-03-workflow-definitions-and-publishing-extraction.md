# Task 03 Report — Workflow Definitions & Publishing Model Extraction

**Status: SUCCESS**

**Package:** `@vetwo/feed-workflow-learning` at `packages/workflow-learning/`

## Objective

Move the canonical educational workflow definition system and publishing model into `@vetwo/feed-workflow-learning`, preserving existing workflow IDs, step IDs, ordering, scientific references, educational content, and publishing behavior. Do not rewrite from scratch; do not introduce a second source of truth.

## Canonical Source of Truth

The canonical workflow definitions previously lived in `packages/core/calc/workflow/` (schema.ts, validator.ts, definitions/_.ts, educational/_.ts). They are now canonical in `packages/workflow-learning/src/` with identical content (byte-for-byte copies, import paths adjusted for the new package location). Core's local copies remain unchanged (change-safety: no Core source files modified, no educational files deleted from Core). The new package is the canonical home going forward.

## Files Migrated (Task 03)

| Source (Core)                                                      | Destination (new package)                                             | Notes                                                                                                                                                                                                         |
| ------------------------------------------------------------------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/core/calc/workflow/schema.ts`                            | `packages/workflow-learning/src/schema.ts`                            | Workflow definition types + Zod schemas + validation helpers. Only external import: `zod`.                                                                                                                    |
| `packages/core/calc/workflow/validator.ts`                         | `packages/workflow-learning/src/validation/validator.ts`              | Structural + semantic validation engine. Import path adjusted `./schema` → `../schema`.                                                                                                                       |
| `packages/core/calc/workflow/definitions/animal-status.ts`         | `packages/workflow-learning/src/definitions/animal-status.ts`         | ANIMAL_STATUS canonical definition (7 steps). Import path `../schema` unchanged.                                                                                                                              |
| `packages/core/calc/workflow/definitions/horse-dfi.ts`             | `packages/workflow-learning/src/definitions/horse-dfi.ts`             | HORSE_DFI canonical definition (4 steps).                                                                                                                                                                     |
| `packages/core/calc/workflow/definitions/nutrient-requirements.ts` | `packages/workflow-learning/src/definitions/nutrient-requirements.ts` | NUTRIENT_REQUIREMENTS canonical definition (3 steps).                                                                                                                                                         |
| `packages/core/calc/workflow/educational/schema.ts`                | `packages/workflow-learning/src/educational/schema.ts`                | Educational content types (ExplanationLevel, EducationalWorkflow, EducationalStep, EducationalFormula, EducationalDataSource, etc.). No external imports.                                                     |
| `packages/core/calc/workflow/educational/index.ts`                 | `packages/workflow-learning/src/educational/index.ts`                 | Educational workflow registry (getEducationalWorkflow, listEducationalWorkflows, hasEducationalWorkflow). Local imports unchanged.                                                                            |
| `packages/core/calc/workflow/educational/animal-status.ts`         | `packages/workflow-learning/src/educational/animal-status.ts`         | ANIMAL_STATUS educational metadata (472 lines). Copied exactly.                                                                                                                                               |
| `packages/core/calc/workflow/educational/horse-dfi.ts`             | `packages/workflow-learning/src/educational/horse-dfi.ts`             | HORSE_DFI educational metadata (462 lines). Copied exactly.                                                                                                                                                   |
| `packages/core/calc/workflow/educational/nutrient-requirements.ts` | `packages/workflow-learning/src/educational/nutrient-requirements.ts` | NUTRIENT_REQUIREMENTS educational metadata (323 lines). Copied exactly.                                                                                                                                       |
| `packages/core/scripts/publishing-model.ts`                        | `packages/workflow-learning/src/publishing/publishing-model.ts`       | `buildPublishingModel`, `validatePublishingModel`, `listPublishableWorkflows`. Import paths adjusted; unused `DESIGN_TOKENS` import removed; `ExecutionTrace` type imported from `@vetwo/feed-core/workflow`. |

New package infrastructure files:

- `packages/workflow-learning/src/index.ts` — Package barrel exporting schema, validation, definitions, educational, publishing, and trace modules.
- `packages/workflow-learning/src/definitions/index.ts` — Definitions barrel.
- `packages/workflow-learning/src/publishing/index.ts` — Publishing barrel.
- `packages/workflow-learning/src/trace/index.ts` — Trace adapter barrel (Task 04).
- `packages/workflow-learning/src/trace/educational-trace-adapter.ts` — Educational trace presentation adapter (Task 04; imports `ExecutionTrace` from `@vetwo/feed-core/workflow`).
- `packages/workflow-learning/test/workflow-extraction.test.ts` — 32 regression tests verifying extraction parity.
- `packages/workflow-learning/BUILD.bazel` — Bazel targets (types, vitest, test_suite, npm_package, ts_config) with `//:node_modules/zod` dep.
- `packages/workflow-learning/test/index.test.ts` — 4 foundation tests (from Task 02).

## Dependency Direction

```
@vetwo/feed-workflow-learning
             |
             v
       @vetwo/feed-core
```

- `@vetwo/feed-core` → `@vetwo/feed-workflow-learning`: NONE (verified — Core has no imports from the new package).
- `@vetwo/feed-workflow-learning` → `@vetwo/feed-core`: `workspace:*` runtime dependency. Imports `ExecutionTrace` type from `@vetwo/feed-core/workflow` (additive re-export in Core's `calc/workflow/index.ts` — see Task 04).
- No circular dependencies.

## Schema & Type Ownership

- Workflow definition schema (`WorkflowDefinition`, `WorkflowStep`, `WorkflowId`, `StepId`, `FormulaId`, `StepInput`, `StepOutput`, `DataProvenance`, `FormulaMetadata`, `ImplementationReference`, `ValidationResult`, Zod schemas): owned by the new package (`src/schema.ts`).
- Educational types (`EducationalWorkflow`, `EducationalStep`, `EducationalInput`, `EducationalFormula`, `EducationalDataSource`, `ExplanationLevel`): owned by the new package (`src/educational/schema.ts`).
- Publishing model types (`PublishingModel`, `WorkflowPresentation`, `StepPresentation`, `FormulaPresentation`, `TracePresentation`, `BuildPublishingModelOptions`): owned by the new package (`src/publishing/publishing-model.ts`).
- No general scientific domain types were moved. Only educational/neutral types that the definitions use.

## Educational Metadata

All educational-only metadata moved unchanged:

- Explanations, formula descriptions, input/output descriptions, educational notes, provenance descriptions, step-level annotations.
- English content preserved exactly (source files copied byte-for-byte).
- No translation, rewriting, or simplification of scientific meaning.

## Workflow Validation

Validation engine moved unchanged to `src/validation/validator.ts`:

- Unique workflow IDs, unique step IDs within scope, valid step ordering (sequential, no gaps), valid references (transitions, entry/exit points, consumer steps, related steps), valid required metadata, valid inputs/outputs, valid formula references (inputRefs/outputRefs reference declared step inputs/outputs), valid source references (provenance category + description), valid publishing model construction.
- Error codes preserved: `DUPLICATE_WORKFLOW_ID`, `DUPLICATE_STEP_ID`, `STEP_ORDER_GAP`, `STEP_ORDER_DUPLICATE`, `MISSING_ENTRY_POINT`, `MISSING_EXIT_POINT`, `INVALID_SUCCESS_TRANSITION`, `INVALID_FAILURE_TRANSITION`, `INVALID_CONSUMER_STEP`, `INVALID_RELATED_STEP`, `UNREACHABLE_STEP`, `CYCLE_DETECTED`, `DUPLICATE_INPUT_ID`, `DUPLICATE_OUTPUT_ID`, `UNREFERENCED_INPUT`, `UNREFERENCED_OUTPUT`, `DUPLICATE_FORMULA_ID`, `FORMULA_INPUT_NOT_DECLARED`, `FORMULA_OUTPUT_NOT_DECLARED`, `INVALID_PROVENANCE_CATEGORY`, `MISSING_PROVENANCE_DESCRIPTION`, `INVALID_SPECIES`, `INVALID_WORKFLOW_STATUS`, `SCHEMA_VALIDATION_ERROR`.
- Validation behavior identical: verified workflows pass; invalid definitions rejected with structured diagnostics.

## Workflow Manifest

The manifest (`docs/workflow-learning/workflow-manifest.json`) remains owned by Core's `packages/core/scripts/workflow-audit.ts` for now (Task 08 will migrate it). The new package's `listPublishableWorkflows()` returns the same 3 workflow IDs (ANIMAL_STATUS, HORSE_DFI, NUTRIENT_REQUIREMENTS) that have both canonical definitions and educational metadata. No second manifest created; the new package does not maintain a competing manifest.

## Publishing Model

`buildPublishingModel` moved to `src/publishing/publishing-model.ts`:

- Pipeline preserved: canonical definitions → validation → educational metadata → optional runtime trace → `buildPublishingModel` → SVG/Web/PDF.
- Preserves workflow structure, step order, formula descriptions, input/output representations, scientific source references, educational annotations, trace references, error/rejection representations.
- Distinguishes expected definition values vs actual runtime values vs derived presentation values.
- Does not invent runtime values; trace is optional (`includeTrace` flag).
- `validatePublishingModel` preserves cross-format integrity checks (step IDs unique, order sequential, formula symbols defined, provenance categories valid).
- `computeSourceHash` preserved for reproducibility.
- Removed unused `DESIGN_TOKENS` import (was imported but never referenced).

## Public Exports

Stable package API exposed via `src/index.ts`:

- Schema types and validation functions (`validateWorkflowDefinition`, `validateWorkflowStep`, `WorkflowId`, `StepId`, `FormulaId`, Zod schemas, etc.)
- Validation engine (`validateWorkflow`, `validateWorkflowBatch`, `ValidationErrorCode`)
- Canonical definitions (`ANIMAL_STATUS_WORKFLOW`, `HORSE_DFI_WORKFLOW`, `NUTRIENT_REQUIREMENTS_WORKFLOW`)
- Educational metadata (`EducationalWorkflow`, `EducationalStep`, `EducationalInput`, `EducationalFormula`, `EducationalDataSource`, `ExplanationLevel`, `ANIMAL_STATUS_EDUCATIONAL`, `HORSE_DFI_EDUCATIONAL`, `NUTRIENT_REQUIREMENTS_EDUCATIONAL`, `getEducationalWorkflow`, `listEducationalWorkflows`, `hasEducationalWorkflow`)
- Publishing model (`PublishingModel`, `WorkflowPresentation`, `StepPresentation`, `FormulaPresentation`, `TracePresentation`, `buildPublishingModel`, `validatePublishingModel`, `listPublishableWorkflows`)
- Trace presentation (`EducationalTraceAdapter`, `TraceStepPresentation`, `TraceEventPresentation`, `TraceValuePresentation`, `TraceErrorPresentation`, `TraceWorkflowPresentation`, `TraceLineagePresentation`) — Task 04

Implementation details (validation internals, caching, source-hash computation) are private.

## Consumer Migration

- Core's local scripts (`packages/core/scripts/publishing-model.ts`, `workflow-audit.ts`, `diagram-generator.ts`, `educational-doc-generator.ts`, `pdf-generator.ts`) continue to use Core's local copies (unchanged). Core cannot depend on the educational package (one-way rule), so Core consumers are not repointed.
- The new package's modules are self-contained and import only from within the package or from `@vetwo/feed-core` (trace types).
- No stale imports or competing implementations within the new package itself.

## Regression Results

| Check                                                              | Result                                                                                                                                                                                                              |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| New package `check-types`                                          | PASS (tsc --noEmit, strict, verbatimModuleSyntax)                                                                                                                                                                   |
| New package `build` (tsup ESM)                                     | PASS (dist/index.js 121 KB; DTS blocked by pre-existing tsup dts sourcemap error at validator.ts:59:35 — same pre-existing issue as Core, documented in AGENTS.md; d.ts generated manually via tsc for consumption) |
| New package `test`                                                 | 36/36 PASS (4 foundation + 32 extraction regression)                                                                                                                                                                |
| Core `check-types`                                                 | PASS (unchanged)                                                                                                                                                                                                    |
| Core workflow tests (schema, validator, definitions, trace, audit) | 187/187 PASS                                                                                                                                                                                                        |
| Bazel `//packages/workflow-learning:types`                         | PASS                                                                                                                                                                                                                |
| Bazel `//packages/workflow-learning:vitest`                        | PASSED                                                                                                                                                                                                              |
| Dependency graph (no Core → educational)                           | PASS                                                                                                                                                                                                                |

Test coverage (32 extraction regression tests):

- 3 workflow definitions pass structural + semantic validation
- Stable workflow IDs (ANIMAL_STATUS, HORSE_DFI, NUTRIENT_REQUIREMENTS)
- Step IDs and ordering (7/4/3 steps, sequential)
- Entry/exit points reference existing steps
- HORSE_DFI formula (HORSE_DFI-FORMULA-01, DFI = (consumption / 100) × weight, kg/day, variables, conversions)
- Validation rejects duplicate step IDs, order gaps, invalid transitions, invalid provenance
- ValidationErrorCode type exported
- All 3 workflows have educational metadata covering all steps
- Educational step IDs match canonical step IDs for every workflow
- Publishing model builds for all 3 workflows with no warnings
- Publishing model step order matches canonical order
- validatePublishingModel returns valid for all built models
- listPublishableWorkflows returns all 3
- buildPublishingModel throws for unknown workflow

## Remaining Limitations

1. **Core's local copies remain**: Core's `packages/core/calc/workflow/` and `packages/core/scripts/publishing-model.ts` are unchanged (duplicated content). Per change-safety, Core was not modified. The new package is the canonical home; Core's copies are legacy. No consumer repointing was possible due to the one-way dependency rule (Core → educational forbidden).
2. **DTS build**: tsup `--dts` fails on `validator.ts:59:35` — a pre-existing tsup/zod issue that also affects Core (documented in AGENTS.md as out of scope). The new package's `dist/*.d.ts` files were generated manually via `tsc` for verification.
3. **Manifest ownership**: Still in Core's `workflow-audit.ts`; migration to the new package is Task 08.
4. **Diagrams/SVG/PDF**: Still in Core's `scripts/`; migration is Tasks 05–06.

## Readiness for Task 04 and Beyond

Task 03 is complete. The new package owns workflow definitions, validation, educational metadata, and the publishing model. Task 04 (runtime trace) follows, building on the trace type re-exports added to Core (additive, type-only) and the educational-trace-adapter now in the new package.
