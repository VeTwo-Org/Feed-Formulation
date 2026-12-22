# Phase W2 — Workflow Definition Architecture & Validation Engine

Stable workflow identifier: `W2-ARCH`

## A. Executive Summary

Phase W2 implements the foundational architecture of the Workflow Learning & Execution Trace System for the VeTwo Feed Formulation project. It provides a canonical, structured, validated representation of the project's logical workflows, independent of SVG/PNG/Web/PDF rendering and runtime execution.

The architecture consists of:

- **Canonical Workflow Definition Schema** (`packages/core/calc/workflow/schema.ts`): Zod-based runtime schemas with inferred TypeScript types for workflow definitions, steps, data provenance, formula metadata, inputs/outputs, and implementation references.
- **Validation Engine** (`packages/core/calc/workflow/validator.ts`): Structural and semantic validation producing structured diagnostics with error codes, severity levels, and context.
- **Public API Barrel** (`packages/core/calc/workflow/index.ts`): Re-exports all schema types, validators, and the validation engine.
- **Initial Canonical Workflow Definitions** (`packages/core/calc/workflow/definitions/`): Three verified workflow definitions for Animal Status, Nutrient Requirements, and Horse DFI.

This phase does NOT implement SVG/PNG/Web/PDF generators or runtime execution tracing. Those are deferred to W3–W7.

## B. Architecture Decisions

### Package Location

The workflow definition architecture lives within the existing `@vetwo/feed-core` package under `packages/core/calc/workflow/`. No new package was created because:

- The schema and validator are lightweight infrastructure with no runtime calculation dependencies.
- Existing package conventions (tsup entry points, zod validation, vitest testing, Bazel globs) apply directly.
- Creating a new package would require changes to `pnpm-workspace.yaml`, `package.json` exports, and Bazel configuration without architectural benefit.

### Schema Technology

Zod is used for runtime validation because it is already a dependency of `@vetwo/feed-core` (declared in `packages/core/package.json`). No new dependencies were introduced.

### Type Strategy

TypeScript types are inferred from Zod schemas using `z.infer<typeof Schema>`, preventing duplicated definitions between runtime validation and compile-time types.

### Identifier Conventions

- **Workflow IDs**: Uppercase alphanumeric with underscores (e.g. `ANIMAL_STATUS`, `NUTRIENT_REQUIREMENTS`, `HORSE_DFI`). Validated by `WorkflowIdSchema` (`/^[A-Z][A-Z0-9_]*$/`).
- **Step IDs**: `WORKFLOW_ID-NN` format (e.g. `ANIMAL_STATUS-01`, `HORSE_DFI-04`). Validated by `StepIdSchema` (`/^[A-Z][A-Z0-9_]*-\d{2}$/`).
- **Formula IDs**: `WORKFLOW_ID` or `WORKFLOW_ID-FORMULA-NN` format. Validated by `FormulaIdSchema`.
- Existing Phase W1 identifiers (`GOV-01-01` through `GOV-01-06`) are preserved and not reused.

### Workflow Graph Representation

Steps are ordered by explicit `order` integers (1-based, sequential, no gaps). Transitions use `successTransitions` and `failureTransitions` arrays referencing step IDs. Branching, conditional transitions, and terminal steps are supported. Cycles in success transitions are detected and reported as errors.

### Provenance Representation

Four categories from W1: `canonical`, `generated`, `runtime`, `derived`. Each data source declaration supports `category`, `sourceName`, `sourcePath` (optional), `datasetId` (optional), `provider` (optional), `lookupKey` (optional), `field` (optional), `species` (optional), `status` (optional), `unit` (optional), and `description` (required).

### Formula Representation

Formula metadata includes `formulaId`, `name`, `expression` (textual), `variables` (name, unit, description, source), `inputRefs`, `outputRefs`, `unit`, `conversions` (fromUnit, toUnit, operation, description), `precision` (optional), `roundingPolicy` (optional), and `explanation` (optional). LaTeX is not the only representation — textual expressions are preserved for future rendering in multiple formats.

### Validation Architecture

Two-layer validation:

1. **Structural**: Zod schema validation via `validateWorkflowDefinition()` and `validateWorkflowStep()`.
2. **Semantic**: Custom checks in `validateWorkflow()` for unique IDs, step order, transition integrity, input/output references, formula references, provenance validity, species validity, cycle detection, and unreachable step warnings.

Validation results are structured: `{ valid: boolean, errors: ValidationError[] }` where each error has `code`, `workflowId`, `stepId`, `field`, `message`, `severity`, and `context`.

### Definition Status Model

Four statuses: `draft`, `incomplete`, `verified`, `deprecated`. All three initial definitions are marked `verified` because their implementation references have been checked against the repository.

## C. Canonical Definition Contract

### WorkflowDefinition

| Field                   | Type             | Required             | Description                                   |
| ----------------------- | ---------------- | -------------------- | --------------------------------------------- |
| `workflowId`            | `WorkflowId`     | Yes                  | Stable uppercase identifier                   |
| `name`                  | `string`         | Yes                  | Human-readable name                           |
| `description`           | `string`         | Yes                  | Human-readable description                    |
| `domain`                | `string`         | Yes                  | Domain/category (e.g. "animal-status")        |
| `version`               | `string`         | No (default "1.0.0") | Semantic version                              |
| `supportedSpecies`      | `SpeciesId[]`    | No (default [])      | Species supported; empty = species-agnostic   |
| `status`                | `WorkflowStatus` | No (default "draft") | draft \| incomplete \| verified \| deprecated |
| `steps`                 | `WorkflowStep[]` | Yes                  | At least one step required                    |
| `entryPoints`           | `StepId[]`       | No (default [])      | Entry point step IDs                          |
| `exitPoints`            | `StepId[]`       | No (default [])      | Terminal step IDs                             |
| `relatedWorkflows`      | `WorkflowId[]`   | No (default [])      | Related workflow IDs                          |
| `documentationMetadata` | `object`         | No                   | phase, reportPath, lastReviewed               |

### WorkflowStep

| Field                    | Type                      | Required        | Description                                                                     |
| ------------------------ | ------------------------- | --------------- | ------------------------------------------------------------------------------- |
| `stepId`                 | `StepId`                  | Yes             | WORKFLOW_ID-NN format                                                           |
| `order`                  | `number`                  | Yes             | 1-based execution order                                                         |
| `title`                  | `string`                  | Yes             | Human-readable title                                                            |
| `description`            | `string`                  | Yes             | Human-readable description                                                      |
| `operationType`          | `OperationType`           | Yes             | validation \| lookup \| calculation \| orchestration \| transformation \| error |
| `implementationRef`      | `ImplementationReference` | Yes             | Verified reference to actual implementation                                     |
| `inputs`                 | `StepInput[]`             | No (default []) | Declared inputs                                                                 |
| `outputs`                | `StepOutput[]`            | No (default []) | Declared outputs                                                                |
| `dataSources`            | `DataProvenance[]`        | No (default []) | Data provenance declarations                                                    |
| `formulas`               | `FormulaMetadata[]`       | No (default []) | Formula metadata                                                                |
| `validationRules`        | `string[]`                | No (default []) | Validation rules                                                                |
| `preconditions`          | `string[]`                | No (default []) | Preconditions                                                                   |
| `successTransitions`     | `StepId[]`                | No (default []) | Success transition targets                                                      |
| `failureTransitions`     | `StepId[]`                | No (default []) | Failure transition targets                                                      |
| `relatedSteps`           | `StepId[]`                | No (default []) | Related step IDs                                                                |
| `educationalExplanation` | `string`                  | No              | Documentation generator hint                                                    |

### ImplementationReference

| Field          | Type      | Required           | Description                            |
| -------------- | --------- | ------------------ | -------------------------------------- |
| `package`      | `string`  | Yes                | Package name (e.g. "@vetwo/feed-core") |
| `module`       | `string`  | Yes                | Module path within package             |
| `filePath`     | `string`  | Yes                | Repository-relative file path          |
| `exportedName` | `string`  | Yes                | Exported function/class name           |
| `methodName`   | `string`  | No                 | Method name for class exports          |
| `verified`     | `boolean` | No (default false) | Statically verified against repository |

### DataProvenance

| Field         | Type                 | Required | Description                                  |
| ------------- | -------------------- | -------- | -------------------------------------------- |
| `category`    | `ProvenanceCategory` | Yes      | canonical \| generated \| runtime \| derived |
| `sourceName`  | `string`             | Yes      | Human-readable source name                   |
| `sourcePath`  | `string`             | No       | File path or resource reference              |
| `datasetId`   | `string`             | No       | Dataset identifier                           |
| `provider`    | `string`             | No       | Provider/loader identifier                   |
| `lookupKey`   | `string`             | No       | Lookup key                                   |
| `field`       | `string`             | No       | Field/property reference                     |
| `species`     | `SpeciesId`          | No       | Applicable species                           |
| `status`      | `string`             | No       | Applicable status                            |
| `unit`        | `string`             | No       | Unit of data value                           |
| `description` | `string`             | Yes      | Description of data source role              |

### FormulaMetadata

| Field            | Type                  | Required        | Description                     |
| ---------------- | --------------------- | --------------- | ------------------------------- |
| `formulaId`      | `FormulaId`           | Yes             | Stable formula identifier       |
| `name`           | `string`              | Yes             | Formula name                    |
| `expression`     | `string`              | Yes             | Textual mathematical expression |
| `variables`      | `FormulaVariable[]`   | Yes             | Variable definitions            |
| `inputRefs`      | `InputId[]`           | Yes             | Referenced step input IDs       |
| `outputRefs`     | `OutputId[]`          | Yes             | Referenced step output IDs      |
| `unit`           | `string`              | No              | Result unit                     |
| `conversions`    | `FormulaConversion[]` | No (default []) | Unit conversions                |
| `precision`      | `number`              | No              | Decimal precision               |
| `roundingPolicy` | `string`              | No              | Rounding policy description     |
| `explanation`    | `string`              | No              | Educational explanation         |

## D. Validation Capabilities

### Structural Validation (Implemented)

- Required properties present
- Correct value types
- Valid identifier formats (WorkflowId, StepId, FormulaId)
- Non-empty steps array (min 1)
- Default array behavior for optional collections
- Supported enum values (ProvenanceCategory, OperationType, WorkflowStatus, SpeciesId)
- Optional field behavior (undefined defaults to defaults)

### Semantic Validation (Implemented)

- Unique workflow IDs (within batch)
- Unique step IDs (within workflow)
- Unique step order values (no duplicates)
- Sequential step order (no gaps: 1, 2, 3, ...)
- Entry/exit points reference existing steps
- Success/failure transitions reference existing steps
- Consumer step references reference existing steps
- Related step references reference existing steps
- Formula inputRefs reference declared step inputs
- Formula outputRefs reference declared step outputs
- Duplicate input/output IDs within a step
- Duplicate formula IDs within a step
- Data provenance category validity
- Data provenance description required
- Species ID validity
- Workflow status validity
- Cycle detection in success transitions (DFS)
- Unreachable step detection (warning only)

### Deferred Validation (Not Implemented)

- Mathematical expression evaluation / dimensional analysis
- Implementation reference static verification beyond `verified` flag
- Cross-workflow step reference validation (beyond duplicate workflow IDs)

### Validation Error Codes

| Code                             | Meaning                                        |
| -------------------------------- | ---------------------------------------------- |
| `DUPLICATE_WORKFLOW_ID`          | Workflow ID defined more than once             |
| `DUPLICATE_STEP_ID`              | Step ID declared more than once                |
| `STEP_ORDER_GAP`                 | Missing step order in sequence                 |
| `STEP_ORDER_DUPLICATE`           | Same order assigned to multiple steps          |
| `MISSING_ENTRY_POINT`            | Entry point references nonexistent step        |
| `MISSING_EXIT_POINT`             | Exit point references nonexistent step         |
| `INVALID_SUCCESS_TRANSITION`     | Success transition targets unknown step        |
| `INVALID_FAILURE_TRANSITION`     | Failure transition targets unknown step        |
| `INVALID_CONSUMER_STEP`          | Output consumer references unknown step        |
| `INVALID_RELATED_STEP`           | Related step references unknown step           |
| `UNREACHABLE_STEP`               | Step not reachable from entry points (warning) |
| `CYCLE_DETECTED`                 | Cycle in success transitions                   |
| `DUPLICATE_INPUT_ID`             | Input ID duplicated within step                |
| `DUPLICATE_OUTPUT_ID`            | Output ID duplicated within step               |
| `FORMULA_INPUT_NOT_DECLARED`     | Formula references undeclared input            |
| `FORMULA_OUTPUT_NOT_DECLARED`    | Formula references undeclared output           |
| `INVALID_PROVENANCE_CATEGORY`    | Invalid provenance category                    |
| `MISSING_PROVENANCE_DESCRIPTION` | Provenance missing description                 |
| `INVALID_SPECIES`                | Unrecognized species ID                        |
| `INVALID_WORKFLOW_STATUS`        | Invalid workflow status                        |
| `SCHEMA_VALIDATION_ERROR`        | Zod schema validation failure                  |

## E. Initial Workflow Definitions

### ANIMAL_STATUS

- **Workflow ID**: `ANIMAL_STATUS`
- **Status**: `verified`
- **Species**: `["horse"]`
- **Steps**: 7 (ANIMAL_STATUS-01 through ANIMAL_STATUS-07)
- **Entry Point**: `ANIMAL_STATUS-01`
- **Exit Point**: `ANIMAL_STATUS-07`
- **Related Workflows**: `NUTRIENT_REQUIREMENTS`
- **Implementation**: `resolveAnimalStatus()` in `packages/core/calc/animal-status/engine.ts`
- **Validation**: Passes structural and semantic validation
- **Key Steps**:
  1. Validate generic input structure (SharedInputSchema Zod)
  2. Validate six-field contract fields (age, sex, working)
  3. Lookup species registration (SpeciesResolverRegistry)
  4. Enforce minimum formulation age (4 months, AGE_BELOW_FORMULATION_MINIMUM)
  5. Load authoritative definitions (loadHorseStatusDefinitions)
  6. Delegate to species resolver (resolveStatusId)
  7. Verify status and return result (AnimalStatusResult)

### NUTRIENT_REQUIREMENTS

- **Workflow ID**: `NUTRIENT_REQUIREMENTS`
- **Status**: `verified`
- **Species**: `["horse", "dairy", "beef", "goat", "sheep", "rabbit", "poultry"]`
- **Steps**: 3 (NUTRIENT_REQUIREMENTS-01 through NUTRIENT_REQUIREMENTS-03)
- **Entry Point**: `NUTRIENT_REQUIREMENTS-01`
- **Exit Point**: `NUTRIENT_REQUIREMENTS-03`
- **Related Workflows**: `ANIMAL_STATUS`
- **Implementation**: `resolveNutrientRequirements()` in `packages/core/calc/requirements/workflow.ts`
- **Validation**: Passes structural and semantic validation
- **Key Steps**:
  1. Animal Status Resolution (delegates to resolveAnimalStatus)
  2. Nutrient Requirements Lookup (nutrientRequirement resolver)
  3. Result Construction (discriminated union with stage info)
- **Data Sources**: All seven species' canonical requirements from `@vetwo/feed-data-*` packages (category: canonical)

### HORSE_DFI

- **Workflow ID**: `HORSE_DFI`
- **Status**: `verified`
- **Species**: `["horse"]`
- **Steps**: 4 (HORSE_DFI-01 through HORSE_DFI-04)
- **Entry Point**: `HORSE_DFI-01`
- **Exit Point**: `HORSE_DFI-04`
- **Related Workflows**: `ANIMAL_STATUS`
- **Implementation**: `dailyFeedIntake()` in `packages/core/calc/consumption/workflow.ts`
- **Validation**: Passes structural and semantic validation
- **Key Steps**:
  1. Validate species (Horse only)
  2. Resolve consumption range (resolveConsumptionRange)
  3. Calculate DFI (calculateDailyFeedIntake with formula)
  4. Return DFI result
- **Formula**: `HORSE_DFI-FORMULA-01`: `DFI = (consumption / 100) × weight` via `@vetwo/units` `%` unit (toBaseFactor 0.01)
- **Data Sources**: Canonical `data/horse/consumption.json` (category: canonical), generated `@vetwo/feed-data-horse/consumption.json` (category: generated)

## F. Testing

### Test Files

| File                                              | Tests | Description                                                                                                                                                                 |
| ------------------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/core/test/workflow-schema.test.ts`      | 69    | Schema validation: valid/invalid definitions, steps, provenance, formulas, inputs/outputs, implementation references, identifiers                                           |
| `packages/core/test/workflow-validator.test.ts`   | 32    | Validation engine: valid definitions, duplicates, order gaps, invalid transitions, cycles, unreachable steps, provenance, species, formulas, batch validation               |
| `packages/core/test/workflow-definitions.test.ts` | 39    | Real workflow definitions: ANIMAL_STATUS, NUTRIENT_REQUIREMENTS, HORSE_DFI — identity, steps, order, implementation refs, data sources, formulas, cross-workflow validation |

### Test Results

| Suite                        | Status   | Tests   |
| ---------------------------- | -------- | ------- |
| workflow-schema.test.ts      | Pass     | 69      |
| workflow-validator.test.ts   | Pass     | 32      |
| workflow-definitions.test.ts | Pass     | 39      |
| **Total new**                | **Pass** | **140** |
| All pre-existing tests       | Pass     | 720     |
| **Grand total**              | **Pass** | **860** |

### Regression

All 720 pre-existing tests continue to pass. No existing tests were modified.

## G. Future Compatibility

### W3 — SVG Diagram Generation

The schema represents steps, order, transitions (success/failure/related), entry/exit points, and operation types — sufficient for SVG generators to reconstruct workflow flowcharts without guessing step order.

### W4 — Educational Docs

The `educationalExplanation` field on steps, `description` fields throughout, formula `explanation`, and provenance `description` fields provide content for educational Markdown generation.

### W5 — Runtime Tracing

Stable workflow and step IDs (`ANIMAL_STATUS-01`, `HORSE_DFI-FORMULA-01`, etc.) provide the identifiers needed by future runtime execution tracing. The `implementationRef.verified` flag and `filePath` enable tracing to actual code locations.

### W6 — Web/PDF

The structured schema can be consumed by Web and PDF generators without domain-specific rendering logic embedded in the schema.

### W7 — Integration/Migration

The batch validation API (`validateWorkflowBatch`) and duplicate workflow ID detection support cross-document synchronization and consistency checking.

**None of these systems are implemented in W2.** They are consumers of the canonical definitions produced by this phase.

## H. Limitations

1. **Mathematical expression evaluation not implemented**: Formula expressions are stored as text. No dimensional analysis or expression evaluation is performed. Future phases may add this.
2. **Implementation reference verification is manual**: The `verified` flag is set by the author, not automatically checked by the validation engine.
3. **Rabbit weightless behavior**: The NUTRIENT_REQUIREMENTS definition documents that Rabbit is weightless (lookup by status only), consistent with the implementation.
4. **Poultry requirements empty**: The NUTRIENT_REQUIREMENTS definition documents that Poultry requirements are empty, consistent with the implementation.
5. **Sheep `dm_percent: "% Body Weight"`**: Documented as an unsupported unit in the requirements data, consistent with Phase 06 findings.
6. **Only Horse has built-in status resolver**: The ANIMAL_STATUS definition documents `supportedSpecies: ["horse"]` because only Horse ships a built-in resolver.
7. **No SVG/PNG/Web/PDF generators**: Deferred to W3–W6.
8. **No runtime tracing**: Deferred to W5.

## I. Next Phase Requirements: Phase W3 — Workflow Diagram Generation

Phase W3 must:

1. Consume `WorkflowDefinition` objects from `@vetwo/feed-core` exports (`./workflow`).
2. Render SVG workflow diagrams from canonical definitions (steps, transitions, entry/exit points).
3. Support optional PNG/Web representations when configured.
4. Preserve stable workflow and step IDs in generated diagrams.
5. Distinguish verified definitions from incomplete definitions in rendering.
6. Generate diagrams for ANIMAL_STATUS, NUTRIENT_REQUIREMENTS, and HORSE_DFI workflows.
7. Not embed species-specific scientific assumptions in the rendering engine.

## Change Safety

- Scientific calculations unchanged: no formulas or values modified.
- No fabricated data: all implementation references verified against repository.
- No generated files manually modified.
- No tracing side effects introduced into domain calculations.
- No secrets or sensitive runtime data exposed.
- Existing APIs, features, data preserved: only additive exports and new files.
- No commits, merges, or pushes performed.
- Pre-existing working-tree changes preserved.
