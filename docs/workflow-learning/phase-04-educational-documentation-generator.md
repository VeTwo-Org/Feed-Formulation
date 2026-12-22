# Phase W4 — Educational Documentation Generator

Stable workflow identifier: `W4-EDU`

## A. Executive Summary

Phase W4 implements the educational Markdown documentation generator for canonical Workflow Definitions (W2). It converts canonical workflow definitions plus human-authored educational explanation metadata into structured Markdown educational documents at three explanation levels: `overview`, `standard`, and `deep-dive`.

The generator consumes:

- Canonical W2 workflow definitions from `@vetwo/feed-core` (`./calc/workflow/definitions/`)
- Educational explanation metadata from `packages/core/calc/workflow/educational/` (separate from canonical definitions, referencing stable workflow/step IDs)

It produces professional educational Markdown documents for three verified workflows:

| Workflow ID             | Name                             | Levels                        | Steps | Docs                                          |
| ----------------------- | -------------------------------- | ----------------------------- | ----- | --------------------------------------------- |
| `ANIMAL_STATUS`         | Animal Status Resolution         | overview, standard, deep-dive | 7     | `docs/educational/ANIMAL_STATUS-*.md`         |
| `NUTRIENT_REQUIREMENTS` | Nutrient Requirements Resolution | overview, standard, deep-dive | 3     | `docs/educational/NUTRIENT_REQUIREMENTS-*.md` |
| `HORSE_DFI`             | Horse Daily Feed Intake          | overview, standard, deep-dive | 4     | `docs/educational/HORSE_DFI-*.md`             |

Visual quality, educational readability, and technical correctness are equally mandatory acceptance criteria. Scientific calculations, domain logic, public APIs, and data are unchanged.

## B. Educational Documentation Generator

### B.1 Implementation

**Generator:** `packages/core/scripts/educational-doc-generator.ts`

- `generateEducationalDocument(workflowId, level, outputDir)` — generates a single Markdown document for a workflow at a given explanation level
- `generateAllDocuments({ outputDir, levels })` — generates all documents for all registered workflows at all levels
- `validateEducationalAgainstCanonical()` — cross-references educational metadata against canonical W2 definitions for step ID, execution order, and formula integrity
- CLI: `pnpm --dir packages/core docs:educational:generate`

**Registry:** `packages/core/calc/workflow/educational/index.ts`

- `getEducationalWorkflow(workflowId)` — retrieves educational metadata by workflow ID
- `listEducationalWorkflows()` — lists all registered workflow IDs
- `hasEducationalWorkflow(workflowId)` — checks if educational metadata exists

**Schema:** `packages/core/calc/workflow/educational/schema.ts`

- `ExplanationLevel` — `"overview" | "standard" | "deep-dive"`
- `EducationalInput` — step input explanation with type, unit, source, validation, usage
- `EducationalFormula` — formula explanation with symbols, input values, substitution, intermediate results, final result
- `EducationalDataSource` — provenance category (canonical/generated/runtime/derived), source path, fields, values
- `EducationalStep` — step-level explanation with purpose, inputs, logical explanation, data source, formula, output, validation, failure conditions
- `EducationalWorkflow` — workflow-level explanation with introduction, objectives, prerequisites, steps, glossary, references

### B.2 Educational Explanation Metadata

Human-authored educational metadata is stored separately from canonical W2 definitions:

| File                       | Workflow              | Steps | Formula Examples                                     | Data Sources                               |
| -------------------------- | --------------------- | ----- | ---------------------------------------------------- | ------------------------------------------ |
| `horse-dfi.ts`             | HORSE_DFI             | 4     | DFI formula (synthetic example, marked as synthetic) | `data/horse/consumption.json`              |
| `animal-status.ts`         | ANIMAL_STATUS         | 7     | None (lookup/validation only)                        | `registry.ts`, `horse/definitions.ts`      |
| `nutrient-requirements.ts` | NUTRIENT_REQUIREMENTS | 3     | None (lookup only)                                   | Animal Status engine, `@vetwo/feed-data-*` |

Formula examples use actual values from canonical data sources where available; synthetic examples are explicitly labeled as synthetic when runtime values are not available.

### B.3 Document Structure

Each generated Markdown document contains:

- **Title** with workflow ID, domain, and explanation level
- **Diagram reference** linking to the W3 SVG diagram
- **Introduction** — plain-language workflow overview
- **Learning Objectives** — what the student should learn
- **Prerequisites** — required prior knowledge
- **Workflow Overview** — high-level description with steps at a glance (standard/deep-dive levels)
- **Workflow Inputs** — entry-point input contract (standard/deep-dive levels)
- **Step-by-Step Explanation** — per-step: purpose, why necessary, learning objective, inputs with origins, logical explanation, data source/provenance, formula (standard/deep-dive), output, validation rules, failure conditions, common mistakes, next step relationship
- **Data Sources and Provenance** — four-way provenance classification (deep-dive level)
- **Summary** — workflow recap
- **Glossary** — term definitions
- **Related Workflows** — cross-references to other W2 workflows
- **References** — implementation and data source links

### B.4 Content Integrity Validation

The generator validates educational metadata against canonical W2 definitions:

- Workflow ID must match canonical definition
- Every canonical step ID must have an educational explanation (and vice versa)
- Step numbers must match canonical execution orders
- Formula IDs and expressions must match canonical formula metadata

Any mismatch is reported as an integrity issue (error or warning) during generation.

## C. Generated Documents

9 documents generated (3 workflows × 3 levels):

```
docs/educational/
  ANIMAL_STATUS-overview.md
  ANIMAL_STATUS-standard.md
  ANIMAL_STATUS-deep-dive.md
  HORSE_DFI-overview.md
  HORSE_DFI-standard.md
  HORSE_DFI-deep-dive.md
  NUTRIENT_REQUIREMENTS-overview.md
  NUTRIENT_REQUIREMENTS-standard.md
  NUTRIENT_REQUIREMENTS-deep-dive.md
```

All documents pass content integrity validation with zero errors and zero warnings.

## D. Design Governance

W4 follows the mandatory workflow documentation standards from AGENTS.md Sections 1–9:

- Stable workflow and step identifiers preserved from W2
- Execution order and dependencies match canonical definitions
- Data provenance uses four-way classification (Canonical / Generated / Runtime / Derived)
- Mathematical transparency: formulas include symbol definitions, input values, substitutions, intermediate results, final results, units, precision
- No scientific calculations, formulas, values, units, or domain logic modified
- Species-specific assumptions kept out of shared schema; only Horse data used in examples
- Educational metadata is separate from canonical W2 definitions; never modifies canonical data

## E. Verification

| Check                        | Result                                                                |
| ---------------------------- | --------------------------------------------------------------------- |
| Typecheck (`tsc --noEmit`)   | Pass                                                                  |
| Tests (vitest)               | 17/17 educational generator tests pass; 972/972 total core tests pass |
| Prettier format check        | Pass (new files)                                                      |
| `git diff --check`           | Clean (no trailing whitespace in new files)                           |
| Content integrity validation | Zero errors, zero warnings across all 9 documents                     |

## F. Files Created

| File                                                               | Purpose                                                    |
| ------------------------------------------------------------------ | ---------------------------------------------------------- |
| `packages/core/calc/workflow/educational/schema.ts`                | Educational content types and ExplanationLevel             |
| `packages/core/calc/workflow/educational/horse-dfi.ts`             | HORSE_DFI educational metadata (4 steps)                   |
| `packages/core/calc/workflow/educational/animal-status.ts`         | ANIMAL_STATUS educational metadata (7 steps)               |
| `packages/core/calc/workflow/educational/nutrient-requirements.ts` | NUTRIENT_REQUIREMENTS educational metadata (3 steps)       |
| `packages/core/calc/workflow/educational/index.ts`                 | Educational registry barrel exports                        |
| `packages/core/scripts/educational-doc-generator.ts`               | W4 document generation engine + CLI                        |
| `packages/core/test/educational-doc-generator.test.ts`             | 17 tests: registry, integrity, generation                  |
| `packages/core/package.json`                                       | Added `docs:educational:generate` script                   |
| `docs/educational/*.md`                                            | 9 generated educational documents (3 workflows × 3 levels) |

## G. Next Phases

- **W5 Runtime Tracing** — Record actual execution traces from test runs
- **W6 Web/PDF** — Web-based workflow representations and PDF study guides
- **W7 Integration/Migration** — Synchronize documentation across AGENTS.md, ROADMAP.md, workflow docs, and generated artifacts
