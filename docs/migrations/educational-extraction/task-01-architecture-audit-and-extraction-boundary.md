# Task 01 — Architecture Audit & Extraction Boundary

**Repository:** Feed-Formulation
**Working tree:** clean before this task; no user-owned changes present.
**Target package:** `@vetwo/feed-workflow-learning`
**Location:** `packages/workflow-learning/` (new)

---

## 1. Summary

This audit identifies every component of the educational workflow system currently implemented inside `@vetwo/feed-core` (`packages/core/`) and establishes a safe, complete extraction boundary for the new standalone package `@vetwo/feed-workflow-learning`.

**Verdict: SUCCESS**

Key boundary finding: the dependency direction must be strictly one-way:

```text
Educational Edition
       |
       +--------------------------+
       |                          |
       v                          v
   feed-core           feed-workflow-learning
                              |
                              v
                           feed-core
```

- `@vetwo/feed-core` must NOT depend on `@vetwo/feed-workflow-learning`. Verified: Core `package.json`, `tsconfig.json`, `tsup.config.ts`, `BUILD.bazel`, and all source imports contain no reference to `feed-workflow-learning`.
- `@vetwo/feed-workflow-learning` MAY depend on `@vetwo/feed-core`. Verified: the new package manifest declares `@vetwo/feed-core: workspace:*` as its only runtime dependency.
- The Core imports no PDF, SVG, diagram, publishing, trace, educational-document, or educational-rendering implementation.

No educational source files were moved, deleted, or modified during this task. The Core continues to own all scientific calculations.

---

## 2. Educational File Inventory (Complete)

All files were located under `packages/core/`. No educational scripts exist outside `packages/core` (the root and `apps/` contain no educational code). The inventory below classifies every relevant file.

### 2.1 — Workflow Definitions (Canonical W2)

| #   | Current path                                                       | Responsibility                                                  | Classification | Depends on                                   | Proposed destination                                                  | Generated? | Needs modification |
| --- | ------------------------------------------------------------------ | --------------------------------------------------------------- | -------------- | -------------------------------------------- | --------------------------------------------------------------------- | ---------- | ------------------ |
| 1   | `packages/core/calc/workflow/definitions/animal-status.ts`         | `ANIMAL_STATUS_WORKFLOW` canonical definition (7 steps)         | EDUCATIONAL    | `../schema` (`WorkflowDefinition` type only) | `packages/workflow-learning/src/definitions/animal-status.ts`         | No         | Yes (import path)  |
| 2   | `packages/core/calc/workflow/definitions/horse-dfi.ts`             | `HORSE_DFI_WORKFLOW` canonical definition (4 steps)             | EDUCATIONAL    | `../schema` (`WorkflowDefinition` type only) | `packages/workflow-learning/src/definitions/horse-dfi.ts`             | No         | Yes (import path)  |
| 3   | `packages/core/calc/workflow/definitions/nutrient-requirements.ts` | `NUTRIENT_REQUIREMENTS_WORKFLOW` canonical definition (3 steps) | EDUCATIONAL    | `../schema` (`WorkflowDefinition` type only) | `packages/workflow-learning/src/definitions/nutrient-requirements.ts` | No         | Yes (import path)  |

### 2.2 — Schema & Validation (W2)

| #   | Current path                               | Responsibility                                                                                                                                                                                                                   | Classification                                                                     | Depends on                | Proposed destination                                                                      | Generated? | Needs modification                                   |
| --- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------- |
| 4   | `packages/core/calc/workflow/schema.ts`    | Zod schemas + types (`WorkflowDefinition`, `WorkflowStep`, `DataProvenance`, `FormulaMetadata`, `StepInput`, `StepOutput`, `ImplementationReference`, `ValidationResult`) + `validateWorkflowDefinition`, `validateWorkflowStep` | SHARED CONTRACT (schema used by both Core index.ts export and educational package) | `zod`                     | `packages/workflow-learning/src/schemas/workflow.ts` (copy) — Core keeps its own copy too | No         | Yes (new package gets own copy; Core keeps existing) |
| 5   | `packages/core/calc/workflow/validator.ts` | `validateWorkflow`, `validateWorkflowBatch`, `ValidationErrorCode` structural/semantic validation engine                                                                                                                         | EDUCATIONAL                                                                        | `./schema`                | `packages/workflow-learning/src/validation/workflow.ts`                                   | No         | Yes (import path)                                    |
| 6   | `packages/core/calc/workflow/index.ts`     | Public API barrel: re-exports schema validators, types, and Zod schemas                                                                                                                                                          | SHARED CONTRACT (Core's public `./workflow` export)                                | `./schema`, `./validator` | Stays in Core (Core public API). Educational package gets its own barrel.                 | No         | No                                                   |

**Note on schema sharing:** The canonical `WorkflowDefinition` schema is consumed by Core's public `./workflow` export AND by educational generators. Per AGENTS.md W2 rule ("Reuse the canonical schema from `@vetwo/feed-core` exports (`./workflow`)"), the educational package should import the schema FROM Core rather than duplicate it. This avoids competing schemas. See Section 5.

### 2.3 — Educational Metadata (W4)

| #   | Current path                                                       | Responsibility                                                                                                                                            | Classification | Depends on                                                              | Proposed destination                                                  | Generated? | Needs modification |
| --- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------- | ------------------ |
| 7   | `packages/core/calc/workflow/educational/schema.ts`                | `EducationalWorkflow`, `EducationalStep`, `EducationalInput`, `EducationalFormula`, `EducationalDataSource`, `ExplanationLevel`, `GenerationResult` types | EDUCATIONAL    | None (standalone types)                                                 | `packages/workflow-learning/src/educational/schema.ts`                | No         | Yes (import path)  |
| 8   | `packages/core/calc/workflow/educational/index.ts`                 | Registry: `getEducationalWorkflow`, `listEducationalWorkflows`, `hasEducationalWorkflow`; re-exports types + 3 workflow constants                         | EDUCATIONAL    | `./schema`, `./horse-dfi`, `./animal-status`, `./nutrient-requirements` | `packages/workflow-learning/src/educational/index.ts`                 | No         | Yes (import paths) |
| 9   | `packages/core/calc/workflow/educational/horse-dfi.ts`             | `HORSE_DFI_EDUCATIONAL` — 4-step educational explanation (overview/standard/deep-dive fields)                                                             | EDUCATIONAL    | `./schema` (`EducationalWorkflow` type)                                 | `packages/workflow-learning/src/educational/horse-dfi.ts`             | No         | Yes (import path)  |
| 10  | `packages/core/calc/workflow/educational/animal-status.ts`         | `ANIMAL_STATUS_EDUCATIONAL` — 7-step educational explanation                                                                                              | EDUCATIONAL    | `./schema`                                                              | `packages/workflow-learning/src/educational/animal-status.ts`         | No         | Yes (import path)  |
| 11  | `packages/core/calc/workflow/educational/nutrient-requirements.ts` | `NUTRIENT_REQUIREMENTS_EDUCATIONAL` — 3-step educational explanation                                                                                      | EDUCATIONAL    | `./schema`                                                              | `packages/workflow-learning/src/educational/nutrient-requirements.ts` | No         | Yes (import path)  |

### 2.4 — Runtime Trace (W5)

| #   | Current path                                                     | Responsibility                                                                                                                                                                  | Classification | Depends on                                                                   | Proposed destination                                                | Generated? | Needs modification |
| --- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------- | ---------- | ------------------ |
| 12  | `packages/core/calc/workflow/trace/trace-event.ts`               | Zod schemas + types (`TraceEvent`, `ExecutionTrace`, `ProvenanceRef`, `TraceValue`, `LineageLink`, `ErrorInfo`, `TraceStatus`, etc.) + `createTraceEvent`, `validateTraceEvent` | EDUCATIONAL    | `../schema` (`StepIdSchema`, `WorkflowIdSchema`, `ProvenanceCategorySchema`) | `packages/workflow-learning/src/trace/trace-event.ts`               | No         | Yes (import path)  |
| 13  | `packages/core/calc/workflow/trace/trace-context.ts`             | `TraceContext`, `TraceRecordingPolicy`, `DEFAULT_RECORDING_POLICY`, `createTraceContext`, `createChildContext`, `redactValue`, `isTracingEnabled`                               | EDUCATIONAL    | `./trace-collector`, `./trace-event`                                         | `packages/workflow-learning/src/trace/trace-context.ts`             | No         | Yes (import path)  |
| 14  | `packages/core/calc/workflow/trace/trace-collector.ts`           | `TraceCollector` — bounded ordered event store, truncation, assembly, serialization                                                                                             | EDUCATIONAL    | `./trace-event`                                                              | `packages/workflow-learning/src/trace/trace-collector.ts`           | No         | Yes (import path)  |
| 15  | `packages/core/calc/workflow/trace/trace-provenance.ts`          | `recordProvenanceValue`, `canonicalProvenance`, `generatedProvenance`, `runtimeProvenance`, `derivedProvenance`, `incompleteProvenance`                                         | EDUCATIONAL    | `./trace-collector`, `./trace-context`, `./trace-event`                      | `packages/workflow-learning/src/trace/trace-provenance.ts`          | No         | Yes (import path)  |
| 16  | `packages/core/calc/workflow/trace/trace-calculation.ts`         | `recordCalculation`, `recordCalculationFailure` — observational math operation recording                                                                                        | EDUCATIONAL    | `./trace-context`, `./trace-event`                                           | `packages/workflow-learning/src/trace/trace-calculation.ts`         | No         | Yes (import path)  |
| 17  | `packages/core/calc/workflow/trace/trace-lineage.ts`             | `recordLineage`, `recordLineageChain` — value lineage links                                                                                                                     | EDUCATIONAL    | `./trace-context`, `./trace-event`                                           | `packages/workflow-learning/src/trace/trace-lineage.ts`             | No         | Yes (import path)  |
| 18  | `packages/core/calc/workflow/trace/trace-serializer.ts`          | `serializeEvent`, `serializeTrace`, `traceToJson` — JSON-safe serialization                                                                                                     | EDUCATIONAL    | `./trace-event`                                                              | `packages/workflow-learning/src/trace/trace-serializer.ts`          | No         | Yes (import path)  |
| 19  | `packages/core/calc/workflow/trace/trace-validator.ts`           | `TraceValidator`, `validateExecutionTrace` — trace integrity validation                                                                                                         | EDUCATIONAL    | `zod`, `../schema`, `./trace-event`                                          | `packages/workflow-learning/src/trace/trace-validator.ts`           | No         | Yes (import path)  |
| 20  | `packages/core/calc/workflow/trace/educational-trace-adapter.ts` | `EducationalTraceAdapter` — converts `ExecutionTrace` to presentation model                                                                                                     | EDUCATIONAL    | `./trace-event`                                                              | `packages/workflow-learning/src/trace/educational-trace-adapter.ts` | No         | Yes (import path)  |
| 21  | `packages/core/calc/workflow/trace/index.ts`                     | Trace public API barrel                                                                                                                                                         | EDUCATIONAL    | All trace submodules                                                         | `packages/workflow-learning/src/trace/index.ts`                     | No         | Yes (import paths) |

### 2.5 — Publishing Model (W6)

| #   | Current path                                | Responsibility                                                                                                                                                         | Classification | Depends on                                                                                                                                             | Proposed destination                                 | Generated? | Needs modification |
| --- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- | ---------- | ------------------ |
| 22  | `packages/core/scripts/publishing-model.ts` | `buildPublishingModel`, `validatePublishingModel`, `listPublishableWorkflows`; `PublishingModel`, `StepPresentation`, `FormulaPresentation`, `TracePresentation` types | EDUCATIONAL    | `../calc/workflow/definitions/*`, `../calc/workflow/schema`, `../calc/workflow/educational/*`, `../calc/workflow/trace/trace-event`, `./design-tokens` | `packages/workflow-learning/src/publishing/model.ts` | No         | Yes (import paths) |

### 2.6 — Rendering / Diagram Generation (W3)

| #   | Current path                                 | Responsibility                                                                                                                              | Classification                     | Depends on                                                                                                                     | Proposed destination                                       | Generated? | Needs modification                                |
| --- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- | ---------- | ------------------------------------------------- |
| 23  | `packages/core/scripts/design-tokens.ts`     | `DESIGN_TOKENS` (colors, typography, spacing), `generateSvgStyleBlock`, `nodeTypeToCssClass`, `nodeTypeToStyle`, `DiagramGeneratorNodeType` | EDUCATIONAL (shared design system) | None                                                                                                                           | `packages/workflow-learning/src/diagrams/design-tokens.ts` | No         | Yes (import path)                                 |
| 24  | `packages/core/scripts/diagram-generator.ts` | `buildDiagramModel`, `renderSVG`, `renderPNG`, `generateDiagram`, `DiagramModel`, `DiagramNode`, `DiagramEdge`                              | EDUCATIONAL                        | `../calc/workflow` (types + `validateWorkflow`), `./design-tokens`, `child_process` (`execSync` for ImageMagick), `fs`, `path` | `packages/workflow-learning/src/diagrams/generator.ts`     | No         | Yes (import paths; ImageMagick stays runtime dep) |
| 25  | `packages/core/scripts/generate-diagrams.ts` | CLI: generates SVG+PNG for all 3 canonical workflows                                                                                        | EDUCATIONAL (script)               | `../calc/workflow/definitions/*`, `./diagram-generator`                                                                        | `packages/workflow-learning/scripts/generate-diagrams.ts`  | No         | Yes (paths; output dir `docs/diagrams/`)          |

### 2.7 — Educational Documentation Generation (W4)

| #   | Current path                                         | Responsibility                                                                                    | Classification | Depends on                                                                                                   | Proposed destination                                              | Generated? | Needs modification                          |
| --- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- | ---------- | ------------------------------------------- |
| 26  | `packages/core/scripts/educational-doc-generator.ts` | `generateEducationalDocument`, `generateAllDocuments`, `validateEducationalAgainstCanonical`; CLI | EDUCATIONAL    | `../calc/workflow/definitions/*`, `../calc/workflow/educational`, `../calc/workflow/validator`, `fs`, `path` | `packages/workflow-learning/scripts/educational-doc-generator.ts` | No         | Yes (paths; output dir `docs/educational/`) |

### 2.8 — PDF Generation (W6)

| #   | Current path                             | Responsibility                                                                                                   | Classification | Depends on                                                                                                                                                       | Proposed destination                              | Generated? | Needs modification                                      |
| --- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ---------- | ------------------------------------------------------- |
| 27  | `packages/core/scripts/pdf-generator.ts` | `generatePdf` library API + CLI; US Letter PDF study guides; embeds Noto Sans via `@pdf-lib/fontkit` + `pdf-lib` | EDUCATIONAL    | `./publishing-model` (`buildPublishingModel`, `listPublishableWorkflows`), `../calc/workflow/schema` (`WorkflowId`), `pdf-lib`, `@pdf-lib/fontkit`, `fs`, `path` | `packages/workflow-learning/src/pdf/generator.ts` | No         | Yes (paths; font dir `/usr/share/fonts/truetype/noto/`) |

### 2.9 — Validation & Audit Tools (W7)

| #   | Current path                              | Responsibility                                                                                                                                                                     | Classification | Depends on                                                                                                                                                          | Proposed destination                                   | Generated? | Needs modification                                                           |
| --- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------- | ---------------------------------------------------------------------------- |
| 28  | `packages/core/scripts/workflow-audit.ts` | `auditWorkflows`, `auditCrossDefinition`, `auditFreshness`, `computeCurrentHashes`, `getCanonicalDefinitions`; CLI `workflow:audit` / `workflow:audit:update`; manifest read/write | EDUCATIONAL    | `../calc/workflow/schema`, `../calc/workflow/validator`, `../calc/workflow/definitions/*`, `../calc/workflow/educational/index`, `./publishing-model`, `fs`, `path` | `packages/workflow-learning/scripts/workflow-audit.ts` | No         | Yes (paths; manifest output `docs/workflow-learning/workflow-manifest.json`) |

### 2.10 — Tests (move with implementation)

| #   | Current path                                                      | Responsibility                  | Classification | Depends on                                                                                               | Proposed destination                                                | Generated? | Needs modification |
| --- | ----------------------------------------------------------------- | ------------------------------- | -------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ---------- | ------------------ |
| 29  | `packages/core/test/diagram-generator.test.ts` (95 tests)         | Diagram generator tests         | TEST           | `../scripts/diagram-generator`, `../calc/workflow/definitions/*`                                         | `packages/workflow-learning/test/diagram-generator.test.ts`         | No         | Yes (paths)        |
| 30  | `packages/core/test/educational-doc-generator.test.ts` (17 tests) | Educational doc generator tests | TEST           | `../scripts/educational-doc-generator`, `../calc/workflow/educational`, `../calc/workflow/definitions/*` | `packages/workflow-learning/test/educational-doc-generator.test.ts` | No         | Yes (paths)        |
| 31  | `packages/core/test/pdf-generator.test.ts` (16 tests)             | PDF generator tests             | TEST           | `../scripts/pdf-generator`, `../calc/workflow/definitions/*`                                             | `packages/workflow-learning/test/pdf-generator.test.ts`             | No         | Yes (paths)        |
| 32  | `packages/core/test/trace.test.ts` (33 tests)                     | Runtime trace tests             | TEST           | `../calc/workflow/trace`                                                                                 | `packages/workflow-learning/test/trace.test.ts`                     | No         | Yes (paths)        |
| 33  | `packages/core/test/workflow-audit.test.ts` (10 tests)            | Workflow audit tests            | TEST           | `../scripts/workflow-audit`, `../calc/workflow/*`                                                        | `packages/workflow-learning/test/workflow-audit.test.ts`            | No         | Yes (paths)        |
| 34  | `packages/core/test/workflow-definitions.test.ts`                 | Workflow definition tests       | TEST           | `../calc/workflow/definitions/*`, `../calc/workflow/schema`                                              | `packages/workflow-learning/test/workflow-definitions.test.ts`      | No         | Yes (paths)        |
| 35  | `packages/core/test/workflow-schema.test.ts`                      | Workflow schema tests           | TEST           | `../calc/workflow/schema`                                                                                | `packages/workflow-learning/test/workflow-schema.test.ts`           | No         | Yes (paths)        |
| 36  | `packages/core/test/workflow-validator.test.ts`                   | Workflow validator tests        | TEST           | `../calc/workflow/validator`, `../calc/workflow/schema`                                                  | `packages/workflow-learning/test/workflow-validator.test.ts`        | No         | Yes (paths)        |

### 2.11 — Generated Artifacts (do not move/regenerate manually)

| #   | Current path                                                                                                  | Source generator                                | Classification | Committed? | Reproducible?              | Owner                          |
| --- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | -------------- | ---------- | -------------------------- | ------------------------------ |
| 37  | `docs/diagrams/ANIMAL_STATUS.{svg,png}`                                                                       | `generate-diagrams.ts` → `diagram-generator.ts` | GENERATED      | Yes        | Yes (deterministic SVG)    | Educational package (Task 03+) |
| 38  | `docs/diagrams/HORSE_DFI.{svg,png}`                                                                           | `generate-diagrams.ts` → `diagram-generator.ts` | GENERATED      | Yes        | Yes                        | Educational package            |
| 39  | `docs/diagrams/NUTRIENT_REQUIREMENTS.{svg,png}`                                                               | `generate-diagrams.ts` → `diagram-generator.ts` | GENERATED      | Yes        | Yes                        | Educational package            |
| 40  | `docs/educational/{ANIMAL_STATUS,HORSE_DFI,NUTRIENT_REQUIREMENTS}-{overview,standard,deep-dive}.md` (9 files) | `educational-doc-generator.ts`                  | GENERATED      | Yes        | Yes (deterministic)        | Educational package            |
| 41  | `packages/core/docs/pdf/*.pdf` (9 PDFs)                                                                       | `pdf-generator.ts`                              | GENERATED      | Yes        | Yes (byte-identical, W6.5) | Educational package            |
| 42  | `docs/workflow-learning/workflow-manifest.json`                                                               | `workflow-audit.ts --update-manifest`           | GENERATED      | Yes        | Yes (sourceHash-based)     | Educational package            |

### 2.12 — Documentation (relocate/update)

| #   | Current path                                                                  | Responsibility             | Classification | Proposed destination                                                                                     |
| --- | ----------------------------------------------------------------------------- | -------------------------- | -------------- | -------------------------------------------------------------------------------------------------------- |
| 43  | `docs/workflow-learning/phase-01-...md` through `phase-08-...md` (12 reports) | Phase W1–W8 reports        | DOCUMENTATION  | Stay in `docs/workflow-learning/` (historical), new reports in `docs/migrations/educational-extraction/` |
| 44  | `docs/workflows/horse-dfi-workflow.md`                                        | DFI workflow documentation | DOCUMENTATION  | Stay (Core-owned, references implementation)                                                             |

---

## 3. Dependency Boundary Analysis

### 3.1 — Current dependency graph (educational system → Core)

Educational files import from Core exclusively through the public `@vetwo/feed-core` `./workflow` barrel (`packages/core/calc/workflow/index.ts`) and internal `../calc/workflow/schema` / `../calc/workflow/validator` paths:

- `schema.ts` → `zod` only (no Core import)
- `validator.ts` → `./schema` only
- `definitions/*.ts` → `../schema` (`WorkflowDefinition` type only)
- `educational/*` → `./schema` only
- `trace/trace-event.ts` → `../schema` (`StepIdSchema`, `WorkflowIdSchema`, `ProvenanceCategorySchema`)
- `trace/*.ts` → `./trace-event`, `./trace-context`, `./trace-collector` (internal trace)
- `scripts/publishing-model.ts` → `../calc/workflow/definitions/*`, `../calc/workflow/schema`, `../calc/workflow/educational/*`, `../calc/workflow/trace/trace-event`, `./design-tokens`
- `scripts/diagram-generator.ts` → `../calc/workflow` (types + `validateWorkflow`), `./design-tokens`
- `scripts/generate-diagrams.ts`, `scripts/educational-doc-generator.ts`, `scripts/workflow-audit.ts`, `scripts/pdf-generator.ts` → definition + educational + script modules

**No Core source imports any educational functionality.** Core's `calc/workflow/index.ts` exports schema/validator types only — it does not import trace, educational metadata, publishing, diagram, SVG, or PDF code.

### 3.2 — Proposed dependency graph

```text
@vetwo/feed-workflow-learning
  ├─ runtime:  @vetwo/feed-core (workspace:*)  — imports canonical WorkflowDefinition schema + validator types only
  ├─ runtime:  zod                              — schema validation (shared with Core)
  ├─ runtime:  pdf-lib, @pdf-lib/fontkit        — PDF generation (Task 06+)
  ├─ runtime:  ImageMagick `convert`            — PNG generation (Task 03+, non-fatal)
  ├─ dev:      tsup, typescript, vitest, etc.
  └─ no import of PDF/SVG/publishing/trace into Core (Core remains clean)
```

**Reverse dependency (Core → educational): NONE.** Verified.

### 3.3 — Minimum Core public API required by educational package

The educational package needs only the canonical workflow definition types from Core:

- `WorkflowDefinition`, `WorkflowStep`, `StepInput`, `StepOutput`, `DataProvenance`, `FormulaMetadata`, `ImplementationReference`, `ValidationResult`, `ValidationError` (types)
- `WorkflowIdSchema`, `StepIdSchema`, `FormulaIdSchema`, `ProvenanceCategorySchema`, `OperationTypeSchema`, `WorkflowStatusSchema`, `SpeciesIdSchema`, `DataProvenanceSchema`, `FormulaMetadataSchema`, `StepInputSchema`, `StepOutputSchema`, `ImplementationReferenceSchema`, `WorkflowStepSchema`, `WorkflowDefinitionSchema`, `ValidationErrorSchema`, `ValidationResultSchema` (Zod schemas)
- `validateWorkflowDefinition`, `validateWorkflowStep` (validation helpers)

All of these are already exported from `@vetwo/feed-core` via the `./workflow` subpath (`packages/core/calc/workflow/index.ts`). No new Core public API is required.

Per AGENTS.md W2 rule, the educational package imports the schema FROM Core (`./workflow`) rather than duplicating it, preventing competing schemas.

### 3.4 — Deep imports into private Core modules

Some scripts import Core internals directly (e.g. `../calc/workflow/schema`, `../calc/workflow/validator`, `../calc/workflow/trace/trace-event`). These are deep imports into private Core modules. During migration, the educational package should replace these with imports from the `@vetwo/feed-core` public `./workflow` export where the needed symbols are exported. For symbols not publicly exported (e.g. internal trace classes), a minimal neutral type surface may need to be added to Core — but this is deferred to Task 04 and only if actual technical evidence requires it. No such instrumentation contract is implemented in this task.

### 3.5 — Circular dependencies

None exist. The graph is a DAG: educational → Core → (feed-data, nutrition-units, units, zod). Core does not point back to educational.

### 3.6 — Runtime vs dev-only dependencies

| Dependency                                          | Kind             | Used by                                             |
| --------------------------------------------------- | ---------------- | --------------------------------------------------- |
| `@vetwo/feed-core`                                  | runtime          | All educational modules (schema types)              |
| `zod`                                               | runtime          | `schema.ts`, `trace-event.ts`, `trace-validator.ts` |
| `pdf-lib`                                           | runtime          | `pdf-generator.ts` (Task 06+)                       |
| `@pdf-lib/fontkit`                                  | runtime          | `pdf-generator.ts` (Task 06+)                       |
| ImageMagick `convert`                               | runtime (system) | `diagram-generator.ts` `renderPNG` (non-fatal)      |
| `tsup`, `typescript`, `vitest`, `prettier`, `madge` | dev              | Build/test/tooling                                  |

---

## 4. Runtime Trace Boundary

### 4.1 — What Core currently exposes during execution

The trace system (`packages/core/calc/workflow/trace/`) is opt-in and observational. Domain functions accept an optional `TraceContext`. When omitted or `enabled: false`, behavior is identical to untraced code. The trace API surface (`TraceContext`, `TraceCollector`, `recordProvenanceValue`, `recordCalculation`, `recordLineage`, `EducationalTraceAdapter`, serializers, validator) is fully typed and exported from `packages/core/calc/workflow/trace/index.ts`.

### 4.2 — Trace data classification (four-way provenance)

Every traced value carries a `ProvenanceRef` classified as:

- `canonical` — authoritative source data (e.g. `@vetwo/feed-data-horse`, `speciesResolverRegistry`)
- `generated` — generated runtime artifact (e.g. `@vetwo/feed-data-horse/consumption.json`)
- `runtime` — observed during execution (e.g. caller-supplied input)
- `derived` — computed/transformed (e.g. calculation results, intermediate values)

### 4.3 — Can the educational package capture all trace info via Core public APIs?

**Yes.** The trace API is opt-in, observational, and type-only when disabled. The educational package can:

- Create `TraceContext` via `createTraceContext()` (Core export)
- Record values via `recordProvenanceValue()`, `recordCalculation()`, `recordLineage()` (Core exports)
- Assemble/serialize/validate traces via `TraceCollector`, `traceToJson`, `TraceValidator` (Core exports)
- Convert to presentation via `EducationalTraceAdapter` (Core export)

No Core knowledge of PDF/SVG/diagrams/publishing/templates is required. Core exposes neutral execution events/observer interfaces only. No instrumentation contract needs to be added to Core for the educational package to function — the existing opt-in `TraceContext` is sufficient.

**No new Core public API is required for trace.** Any future minimal type-only instrumentation (Task 04) would be additive only.

---

## 5. Generated Artifact Ownership

| Output                  | Source generator                                                           | Canonical input                                | Output path                                     | Committed? | Reproducible?                           | Owner               |
| ----------------------- | -------------------------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------- | ---------- | --------------------------------------- | ------------------- |
| SVG diagrams (3)        | `generate-diagrams.ts` → `diagram-generator.buildDiagramModel`+`renderSVG` | Canonical W2 definitions                       | `docs/diagrams/<ID>.svg`                        | Yes        | Yes (deterministic, byte-identical)     | Educational package |
| PNG diagrams (3)        | `diagram-generator.renderPNG` (ImageMagick `convert`)                      | SVG                                            | `docs/diagrams/<ID>.png`                        | Yes        | Yes (png:exclude-chunks=tIME)           | Educational package |
| Educational docs (9 MD) | `educational-doc-generator.ts`                                             | W2 definitions + W4 educational metadata       | `docs/educational/<ID>-<level>.md`              | Yes        | Yes (deterministic)                     | Educational package |
| PDFs (9)                | `pdf-generator.ts`                                                         | Publishing model (W2 + W4 + optional W5 trace) | `packages/core/docs/pdf/<ID>-<level>.pdf`       | Yes        | Yes (byte-identical, W6.5 pinned dates) | Educational package |
| Workflow manifest       | `workflow-audit.ts --update-manifest`                                      | Publishing model `sourceHash`                  | `docs/workflow-learning/workflow-manifest.json` | Yes        | Yes (sourceHash-based)                  | Educational package |

Migration preserves existing generated output behavior. Generated files are never manually edited or deleted.

---

## 6. Proposed Package Architecture

`@vetwo/feed-workflow-learning` internal structure (smallest structure matching the existing implementation; no empty layers):

```text
packages/workflow-learning/
├── src/
│   ├── index.ts                     # package metadata entrypoint (Task 02)
│   ├── schemas/                     # (re-exports Core ./workflow schema; no duplicate schema)
│   ├── definitions/                 # workflow definitions (migrated Task 03+)
│   ├── educational/                 # educational metadata + registry (migrated Task 03+)
│   ├── trace/                       # runtime trace types + collectors + adapters (migrated Task 04+)
│   ├── publishing/                  # publishing model builder + validator (migrated Task 05+)
│   ├── diagrams/                    # design tokens + diagram model + SVG/PNG render (migrated Task 06+)
│   ├── pdf/                         # PDF generator (migrated Task 07+)
│   └── validation/                  # workflow validation engine (migrated Task 03+)
├── scripts/
│   ├── generate-diagrams.ts         # CLI (migrated Task 06+)
│   ├── educational-doc-generator.ts # CLI (migrated Task 06+)
│   ├── pdf-generator.ts             # CLI (migrated Task 07+)
│   └── workflow-audit.ts            # CLI + manifest (migrated Task 08+)
├── tests/                           # tests migrated with each module
├── docs/
├── package.json
├── tsconfig.json
├── tsconfig.test.json
├── vitest.config.ts
├── tsup.config.ts
└── BUILD.bazel
```

The `schemas/` directory does NOT duplicate the canonical `WorkflowDefinition` schema; it re-exports from `@vetwo/feed-core` `./workflow` per W2 rules. This is the single source of truth.

---

## 7. Public Package API Strategy

Proposed public entrypoints (only created when corresponding modules exist):

| Entrypoint                                  | Maps to                           | Status at Task 02  |
| ------------------------------------------- | --------------------------------- | ------------------ |
| `@vetwo/feed-workflow-learning`             | `src/index.ts` (package metadata) | ✅ Created         |
| `@vetwo/feed-workflow-learning/definitions` | workflow definitions              | Not yet (Task 03+) |
| `@vetwo/feed-workflow-learning/trace`       | runtime trace                     | Not yet (Task 04+) |
| `@vetwo/feed-workflow-learning/publishing`  | publishing model                  | Not yet (Task 05+) |
| `@vetwo/feed-workflow-learning/diagrams`    | diagram/SVG generation            | Not yet (Task 06+) |
| `@vetwo/feed-workflow-learning/pdf`         | PDF generation                    | Not yet (Task 07+) |
| `@vetwo/feed-workflow-learning/validation`  | workflow validation               | Not yet (Task 03+) |

- Public exports: only real, extracted modules. No placeholder/fake APIs.
- Internal-only modules: implementation details not exported at package root.
- Type-only exports: all schema/trace/publishing types exported as `type` where appropriate.
- Runtime dependencies: `@vetwo/feed-core`, `zod` (+ `pdf-lib`, `@pdf-lib/fontkit` later).
- Optional rendering dependencies: PDF/SVG/image deps declared but loadable lazily.
- Versioning: `1.0.0` initial, following Core's convention.
- ESM output: `"type": "module"`, tsup `format: ["esm"]`, `target: "node20"`.
- `sideEffects: false` for tree-shaking (matches Core).

The package must not expose unstable implementation internals. No public exports are created for modules not yet extracted.

---

## 8. Migration Risks

| Risk                                                                   | Severity | Mitigation                                                                                                                                |
| ---------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Schema duplication vs Core import — competing schemas prohibited by W2 | High     | Educational package imports `WorkflowDefinition` schema from `@vetwo/feed-core` `./workflow`, never redefines it                          |
| Deep imports into private Core modules (trace internals)               | Medium   | Replace with public `./workflow` exports where available; add minimal neutral type surface to Core only if technically required (Task 04) |
| ImageMagick `convert` system dependency for PNG                        | Low      | PNG failure is non-fatal (warning only); SVG is primary output                                                                            |
| Noto Sans font path `/usr/share/fonts/truetype/noto/` for PDF          | Low      | Documented system dependency; verify presence in build/CI environments                                                                    |
| Bazel sandbox EROFS writing to `docs/` (fixed in W8)                   | Low      | Route test output to temp dir; guard `main()` on direct CLI invocation                                                                    |
| Deterministic PDF/output byte-identity                                 | Medium   | SourceHash-pinned dates, deterministic font subsetting, no wall-clock timestamps                                                          |
| Lockfile changes from new workspace package                            | Low      | `pnpm install` updates lockfile; verify no unintended changes                                                                             |

---

## 9. Exact Extraction Sequence (Planned, not yet executed)

1. **Task 02 (done):** Create `@vetwo/feed-workflow-learning` package foundation (manifest, tsconfig, tsup, BUILD.bazel, minimal entrypoint, tests). Register in workspace. Verify build/typecheck/tests/dependency boundary.
2. **Task 03:** Migrate workflow definitions + schema validation (definitions, validation engine). Update import paths to Core `./workflow`.
3. **Task 04:** Migrate runtime trace system (trace module). Verify opt-in, observational behavior preserved.
4. **Task 05:** Migrate educational metadata (schema, registry, 3 workflow explanations).
5. **Task 06:** Migrate publishing model + diagram/SVG generation (design tokens, generator, CLI).
6. **Task 07:** Migrate PDF generation (pdf-lib, fontkit, CLI).
7. **Task 08:** Migrate workflow audit + manifest (CLI, freshness).
8. **Task 09:** Migrate all tests with their implementations. Update docs/AGENTS.md/ROADMAP.md.

Each task verifies: package typecheck, build, tests, Bazel target build, dependency boundary (Core ← educational never), and Core regression check.

---

## 10. Change-Safety Confirmation

- No commits, merges, or pushes.
- Working tree not reset; no pre-existing untracked files deleted.
- No scientific data, formulas, Animal Status, DFI, nutrient requirements, or LP/HiGHS behavior changed.
- No Core public API modified unnecessarily.
- No educational dependency introduced into Core (verified).
- No existing educational source files moved, deleted, or modified (Task 02 only creates new package files).
- No generated artifacts manually edited or deleted.
- No fake placeholder APIs created.
- No new package manager introduced (pnpm remains exclusive).
- No unnecessary dependencies added.
