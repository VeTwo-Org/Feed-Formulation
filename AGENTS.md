# AGENTS.md — Feed-Formulation

Guidance for AI agents working in this repository.

## Project overview

- Domain repository inside the VeTwo Super Monorepo. pnpm-native workspace
  scripts orchestrate tasks and the Root pnpm workspace owns installation
  (`packageManager: pnpm@11.21.0` is the historical domain policy; installs run
  from the Root).
- `packages/` — workspace packages and libraries (`@vetwo/feed-core` = core
  feed-formulation logic + the generated `@vetwo/feed-data-*` packages).
  - Token governance: `docs/ui/token-governance-decision.md`, `docs/ui/phase-a-token-governance-report.md`; runtime flow `tokens/Color.css` → `tokens/tokens.css` → `styles/globals.css`; `pnpm tokens:check` / `pnpm tokens:test` gate in `verify:domain`.
    types, schema, resolver, public API. See
    `docs/workflows/animal-condition-and-status.md` for usage.
- `packages/core/calc/animal-status/` — Unified, species-agnostic status
  resolution engine with species resolver registry, shared input validation,
  and standardized output contract. Enforces a strict shared minimum
  formulation age of 4 months across all registered species: ages below 4
  months are rejected with `AGE_BELOW_FORMULATION_MINIMUM` before any
  species-specific resolver hook runs and receive no status (no rounding; age
  exactly 4 is accepted). The built-in Horse resolver is registered
  explicitly by the public Animal Status API module so registration remains
  reliable with `sideEffects: false`. See
  `docs/workflows/animal-status-architecture.md` for usage.
- `packages/core/calc/requirements/` — Requirements Data Provider: read-only
  data-access layer for nutrient requirements across all seven species
  (horse, dairy, beef, goat, sheep, rabbit, poultry). JSON and TypeScript
  sources normalize to a canonical contract. See
  `docs/nutrients/phase-01-requirements-data-foundation.md` and
  `docs/nutrients/requirements-data-audit.md` for usage.
  Phase 03/04/05 add quantity/identity/context/target-unit output fields, the
  `resolveNutrientRequirements()` workflow, and a comprehensive E2E runner
  (`packages/core/scripts/nutrient-requirements-e2e-runner.ts` + 53 tests;
  see `docs/nutrients/nutrient-requirements-e2e-testing.md`). Non-horse species
  use per-species mock status resolvers in the runner (only Horse ships a
  built-in resolver); the runner exits non-zero on unexpected failures/mismatches.
  Phase 06 documents and implements output normalization: supported CP is reported
  in `kg`, Horse DE in `Mcal/kg` (from `Mcal/day` using the actual animal weight),
  and original nutrient source values/units remain attached to entries. Bazel
  `build //...`/`test //...` restored (75 targets / 9 test targets pass).
  Production gaps remain for Rabbit DE (basis ambiguous), Sheep `dm_percent: "% Body Weight"`
  (unsupported unit blocks full sheep lookups), Beef/Goat (`cp`/`de` absent), and empty
  Poultry requirements. See
  `docs/nutrients/phase-06-bazel-and-unit-normalization.md`; status is complete.
- `apps/` — runnable applications.
- `data/` — canonical data sources; `generated/` — auxiliary generated output
  formats (csv, sql, sqlite, mock); `md/` — data-platform documentation.
  Production generated packages live under `packages/feed-data-*`.
  `pnpm data:check` validates those seven production packages against `data/`
  (byte comparison of every planned file plus missing/extra detection).
- `docs/workflows/` — workflow documentation (includes animal-condition,
  animal-status, animal-status-architecture, animal-status-decision-flow,
  animal-status-domain-model, animal-status-input-test-matrix,
  animal-status-input-test-report, animal-status-exhaustive-test-matrix,
  animal-status-exhaustive-test-report, animal-status-e2e-and-registration-report,
  repository-validation-blockers-resolution, horse-dfi-workflow).
- `docs/business-input-validation/` — business input validation: phase-01 audit,
  phase-01 architecture, phase-02 animal validation, phase-02 report, phase-03
  feed eligibility, phase-03 report, phase-04 pipeline, phase-04 report,
  phase-05 ui integration, phase-05 report.
  Implementation in `packages/core/calc/validation/business-input/`.
- `docs/nutrients/` — nutrient requirements documentation (includes
  phase-01-requirements-data-foundation, requirements-data-audit,
  phase-03-nutrition-units-integration,
  phase-04-end-to-end-integration, phase-05-final-implementation-report,
  phase-06-bazel-and-unit-normalization,
  horse-consumption-data-audit, phase-07-horse-consumption-provider,
  phase-08-horse-consumption-range-and-dfi-calculator,
  phase-09-horse-dfi-public-api-and-e2e,
  horse-dfi-mathematical-transparency, horse-dfi-execution-trace).
- `docs/testing/` — testing documentation (includes animal-status-e2e-runner).
- `ROADMAP.md` — project roadmap.
- See `README.md` for the full command list (`pnpm build:domain/test:domain/
typecheck:domain/verify:domain/ci`, `pnpm data:*`). Run tasks through the
  pnpm-native `:domain` scripts from the Root and installs from the Root only
  — never add a nested workspace or switch package managers.
- Website lint uses the root flat `eslint.config.mjs`. Its global ignores use
  `**/` prefixes (for example `**/.next/**`) because patterns are relative to
  the config file at the repo root, not to `apps/web`.

## VeTwo Packages and Skills

VeTwo packages installed under `node_modules/@vetwo/` ship their own
documentation, and project-local AI skills for them live in
`.opencode/skills/`. When working with a VeTwo package or its APIs, follow
these rules:

1. Discover the **smallest set of `.opencode/skills/` skills** relevant to the
   current task — select by task keywords (e.g. nutrition math, unit
   conversion, LP coefficients, feed data, web UI), not by loading everything.
2. **Read the full `SKILL.md` of every selected skill** before planning or
   editing any code that touches its package.
3. Use the matching VeTwo package skill whenever you work **with that package
   or its APIs** (imports, function/class names, types, errors, unit symbols).
4. **Prefer documented public exports** over internal implementation details;
   never invent APIs, package capabilities, or examples — verify against the
   installed package's README/docs or installed type declarations.
5. Follow the package's **documented constraints and test requirements**
   (architectural boundaries, error behavior, float-precision comparisons).
6. **Load additional VeTwo skills when the task crosses package boundaries**
   (e.g. nutrition calculations that interact with generated feed-data
   packages).
7. **Avoid loading every skill** for unrelated work (styling, docs, data
   pipeline, infrastructure).
8. **Report** in your final summary: which skills were loaded, which were
   unavailable, and which checks were actually executed.

### Skill-routing index

| Package                        | Skill                                     | Notes                                                          |
| ------------------------------ | ----------------------------------------- | -------------------------------------------------------------- |
| `@vetwo/nutrition-units` 0.0.1 | `.opencode/skills/vetwo-nutrition-units/` | Nutrition math, basis conversion, LP coefficients, unit schema |

Currently documented packages: **`@vetwo/nutrition-units`** (direct dependency
at the root; full published README + shipped examples).

Known VeTwo packages **without** a dedicated skill:

- `@vetwo/units` 0.0.1 — installed transitively as the dependency of
  `@vetwo/nutrition-units` (also described in its README as a required peer).
  Its installed `README.md` is **empty (0 bytes)**, so the documentation needed
  for a reliable standalone skill is missing; only its installed type
  declarations (`node_modules/.pnpm/@vetwo+units@0.0.1/node_modules/@vetwo/units/dist/index.d.ts`)
  describe its API. The `@vetwo/nutrition-units` skill documents the
  `@vetwo/units` utilities it is known to be used with (Quantity, error
  classes) as far as they are covered by the nutrition-units docs. Re-examine
  this package after any version bump in case documentation is published.

## Mandatory Workflow Documentation & Educational Traceability

Every new or modified feature, function, calculation, resolver, provider, data pipeline, or implementation phase MUST include corresponding workflow documentation.

This is a mandatory engineering requirement, not an optional documentation task.

### 1. Workflow Definition

For every operation, document:

- Stable workflow and step identifiers.

- Execution order and dependencies.

- Actual function or operation responsible for each step.

- Input parameters and their origins.

- Data providers, datasets, files, lookup keys, and retrieved values.

- Intermediate and final outputs.

- Validation rules and failure paths.

- Units, dimensions, and conversions.

- Mathematical formulas whenever applicable.

Do not invent missing formulas, scientific values, data sources, or execution steps.

### 2. Mathematical Transparency

For every mathematical operation:

- Document the original formula.

- Explain every variable and its unit.

- Show the actual substituted input values.

- Show intermediate calculations where applicable.

- Show the resulting value and output unit.

- Preserve the original precision unless an explicit rounding rule exists.

- Document the source of every input value.

If an operation does not perform a mathematical calculation, explicitly document that it is a lookup, validation, transformation, or other non-mathematical operation.

### 3. Actual Execution Trace

Where runtime tracing is supported, record:

- The actual operation executed.

- Actual input values or safely redacted representations.

- The data source accessed.

- The lookup key and lookup result.

- The actual formula and substituted values.

- Intermediate and final outputs.

- Execution status and validation results.

- Errors and the exact stage where they occurred.

Never present expected behavior as actual execution.

### 4. Generated Educational Artifacts

Every completed phase must generate or update applicable artifacts:

- SVG workflow diagram.

- PNG diagram when requested or required by the output configuration.

- Web-based workflow representation.

- Educational Markdown documentation.

- PDF study guide.

- Execution trace example or report when runtime tracing is applicable.

All artifacts MUST be generated from the canonical workflow definitions and verified implementation contracts.

Do not independently maintain conflicting manual versions of the same workflow.

### 5. Species Compatibility

The workflow documentation engine MUST support all project species without embedding species-specific scientific assumptions in the shared rendering engine.

Species-specific logic, formulas, data sources, units, and supported operations must remain defined by their respective domain implementations.

Never apply a formula or requirement from one species to another without an explicit verified domain contract.

### 6. Phase Completion Requirements

A phase cannot be marked SUCCESS until:

1. Implementation tests pass.

2. Workflow definitions are created or updated.

3. Workflow definitions pass schema validation.

4. Diagrams are generated and verified.

5. Educational explanations are generated.

6. Mathematical substitutions and units are checked where applicable.

7. Data provenance is documented.

8. PDF and Web outputs are generated when applicable.

9. Documentation and generated artifacts are synchronized.

10. AGENTS.md and ROADMAP.md reflect the actual phase status.

If any required artifact cannot be generated, report the exact reason and mark the relevant gate BLOCKED or FAILED.

### 7. Previous Phase Continuity

Before starting a new phase:

- Read the previous phase report.

- Read existing workflow definitions and generated artifacts.

- Preserve stable workflow and step identifiers.

- Update existing workflows instead of creating duplicates.

- Resolve relevant documentation inconsistencies before proceeding.

### 8. Change Safety

- Do not change scientific calculations merely to make diagrams or explanations easier.

- Do not fabricate data for educational examples.

- Do not modify generated files manually.

- Do not introduce tracing side effects into domain calculations.

- Do not expose secrets or sensitive runtime data in reports.

- Preserve existing APIs, features, data, and unrelated working-tree changes.

- Do not commit, merge, or push unless explicitly authorized.

### 9. Documentation Governance (Phase W1–W7)

Documentation is governed as a multi-phase initiative tracking the capture, validation, and publication of workflow documentation across the repository. Phases are stable and additive; they are never renumbered or removed once recorded.

Phases:

- **W1 Governance** — Establish documentation standards, phase tracking, data provenance classification, and AGENTS.md/ROADMAP.md integration.
- **W2 Architecture** — Document architecture decisions, module boundaries, data contracts, and public API surface for each domain.
- **W3 Diagrams** — Generate SVG workflow diagrams (and PNG/Web representations when configured) from canonical workflow definitions.
- **W4 Educational Docs** — Produce educational Markdown documentation, step-by-step explanations, and data provenance records.
- **W5 Runtime Tracing** — Record actual execution traces from test runs, including input values, lookup keys, formulas, intermediate/final outputs, and error stages. Report: `docs/workflow-learning/phase-05-runtime-tracing.md`. Implementation: `packages/core/calc/workflow/trace/`.
- **W6 Web/PDF** — Generate web-based workflow representations and PDF study guides when applicable.
- **W7 Integration/Migration** — Synchronize documentation across AGENTS.md, ROADMAP.md, workflow docs, and generated artifacts; resolve inconsistencies; perform legacy migration where needed.

Four-way data provenance classification:

- **Canonical** — Authoritative source data (e.g., `data/`, `packages/feed-data-*` canonical JSON/TS). Never modified by documentation work.
- **Generated** — Auxiliary output derived from canonical data (e.g., `generated/`, `packages/feed-data-*` generated formats). Never manually edited.
- **Runtime** — Values observed during actual execution (test traces, E2E runner output). Recorded, never fabricated.
- **Derived** — Computed/transformed values (unit conversions, normalized outputs, DFI results). Preserve original precision unless an explicit rounding rule exists.

Documentation work does not modify scientific calculations, data sources, APIs, or implementation code. It only documents existing verified behavior.

### 10. Canonical Workflow Definition Architecture (Phase W2)

Phase W2 establishes the canonical workflow definition schema and validation engine as the single source of truth for workflow descriptions consumed by future W3–W7 generators.

Mandatory rules for all future agents:

- Reuse the canonical schema from `@vetwo/feed-core` exports (`./workflow`). Do not define competing workflow schemas.
- Preserve stable workflow and step IDs. Changing an identifier is a compatibility-sensitive change.
- Validate definitions before generating artifacts (SVG, Web, PDF, reports).
- Never independently duplicate workflow logic in rendering tools.
- Distinguish verified definitions from incomplete definitions.
- Keep domain-specific scientific behavior outside generic infrastructure.
- Implementation references must point to verifiable repository code (package, module, filePath, exportedName).
- The four provenance categories (Canonical/Generated/Runtime/Derived) from W1 apply to all data source declarations.

### Definition of Done

A feature is not fully documented merely because its API or implementation is described.

Its logical workflow, data provenance, mathematical reasoning, actual execution behavior where supported, and educational outputs must also be traceable and verifiable.

### 11. Canonical Workflow Diagram Generation (Phase W3)

Phase W3 implements the Educational Design System and Workflow Diagram Generator that consumes canonical Workflow Definitions (W2) and produces SVG (+ PNG via ImageMagick) workflow diagrams. All visual output must meet professional educational design standards, not merely technical correctness.

**Generator:** `packages/core/scripts/diagram-generator.ts` — `buildDiagramModel()`, `renderSVG()`, `renderPNG()`, `generateDiagram()`.
**Design tokens:** `packages/core/scripts/design-tokens.ts` — shared typography, color, spacing, semantic components.
**CLI:** `packages/core/scripts/generate-diagrams.ts` — generates diagrams for all three canonical workflow definitions.
**Package script:** `pnpm --dir packages/core diagrams:generate`
**Output directory:** `docs/diagrams/`
**Report:** `docs/workflow-learning/phase-03-educational-design-system-and-diagram-generator.md`

Generated diagrams:

| Workflow ID             | Name                             | SVG                                       | PNG                                       | Steps |
| ----------------------- | -------------------------------- | ----------------------------------------- | ----------------------------------------- | ----- |
| `ANIMAL_STATUS`         | Animal Status Resolution         | `docs/diagrams/ANIMAL_STATUS.svg`         | `docs/diagrams/ANIMAL_STATUS.png`         | 7     |
| `NUTRIENT_REQUIREMENTS` | Nutrient Requirements Resolution | `docs/diagrams/NUTRIENT_REQUIREMENTS.svg` | `docs/diagrams/NUTRIENT_REQUIREMENTS.png` | 3     |
| `HORSE_DFI`             | Horse Daily Feed Intake          | `docs/diagrams/HORSE_DFI.svg`             | `docs/diagrams/HORSE_DFI.png`             | 4     |

**Permanent rules for W3:**

1. **Shared design system usage** — All generators must consume tokens from `packages/core/scripts/design-tokens.ts`. No independent color palettes, font sizes, or spacing values in individual generators.
2. **Visual acceptance** — Visual quality (readability, hierarchy, composition, no overflow) is mandatory and equal to technical correctness. SVG must be inspected for text overflow, clipping, and connector routing before phase completion.
3. **SVG-first generation** — SVG is the primary output format. PNG is generated from SVG via ImageMagick `convert`; PNG failure is non-fatal (warning only).
4. **Formula and provenance integrity** — Formulas and data provenance are derived from W2 canonical definitions only. No values fabricated. No independent workflow definitions created for diagrams.
5. **Change safety** — No scientific calculations, formulas, values, units, domain logic, or public APIs modified. Canonical W2 definitions remain the single source of truth.

**Validation:** Generator validates each definition via `validateWorkflow()` before rendering. Invalid definitions still produce SVG output; validation status is reported by the CLI.

**Test file:** `packages/core/test/diagram-generator.test.ts` (95 tests, all passing).

**Design constraints:**

- No new dependencies introduced (uses existing zod, tsx, ImageMagick `convert`).
- No tsup entry point or Bazel BUILD.bazel changes (scripts are not package source).
- Relative imports from `../calc/workflow` match existing script conventions.
- SVG output is deterministic (byte-identical for identical input).
- Preserves stable workflow and step IDs from W2 definitions.

### 12. Educational Documentation Generation (Phase W4)

Phase W4 implements the Educational Documentation Generator that consumes canonical Workflow Definitions (W2) plus human-authored educational explanation metadata and produces structured Markdown educational documents at three explanation levels: `overview`, `standard`, and `deep-dive`. All documents meet professional educational design standards, not merely technical correctness.

**Generator:** `packages/core/scripts/educational-doc-generator.ts` — `generateEducationalDocument()`, `generateAllDocuments()`, `validateEducationalAgainstCanonical()`.
**Schema:** `packages/core/calc/workflow/educational/schema.ts` — `ExplanationLevel`, `EducationalInput`, `EducationalFormula`, `EducationalDataSource`, `EducationalStep`, `EducationalWorkflow`.
**Registry:** `packages/core/calc/workflow/educational/index.ts` — `getEducationalWorkflow()`, `listEducationalWorkflows()`, `hasEducationalWorkflow()`.
**Educational metadata:** `packages/core/calc/workflow/educational/horse-dfi.ts`, `animal-status.ts`, `nutrient-requirements.ts`.
**CLI:** `packages/core/scripts/educational-doc-generator.ts` — generates documents for all three canonical workflow definitions.
**Package script:** `pnpm --dir packages/core docs:educational:generate`
**Output directory:** `docs/educational/`
**Report:** `docs/workflow-learning/phase-04-educational-documentation-generator.md`

Generated documents:

| Workflow ID             | Name                             | Levels                        | Steps | Docs                                          |
| ----------------------- | -------------------------------- | ----------------------------- | ----- | --------------------------------------------- |
| `ANIMAL_STATUS`         | Animal Status Resolution         | overview, standard, deep-dive | 7     | `docs/educational/ANIMAL_STATUS-*.md`         |
| `NUTRIENT_REQUIREMENTS` | Nutrient Requirements Resolution | overview, standard, deep-dive | 3     | `docs/educational/NUTRIENT_REQUIREMENTS-*.md` |
| `HORSE_DFI`             | Horse Daily Feed Intake          | overview, standard, deep-dive | 4     | `docs/educational/HORSE_DFI-*.md`             |

**Permanent rules for W4:**

1. **Educational metadata separate from canonical** — Educational explanation metadata lives in `packages/core/calc/workflow/educational/` and references stable W2 workflow/step IDs; it never modifies canonical W2 definitions.
2. **Content integrity validation** — Educational step IDs, execution order, and formula metadata are validated against canonical W2 definitions before rendering. Mismatches are reported as errors/warnings.
3. **Formula integrity** — Formulas, symbols, units, and input values are derived from W2 canonical definitions only. Synthetic examples are explicitly labeled as synthetic; no values are fabricated.
4. **Four-way provenance** — Data sources use the Canonical / Generated / Runtime / Derived classification from W1.
5. **Change safety** — No scientific calculations, formulas, values, units, domain logic, or public APIs modified. Species-specific assumptions kept out of shared schema; only Horse data used in examples.
6. **Three explanation levels** — `overview` (high-level, no formula detail), `standard` (step-by-step with formulas), `deep-dive` (adds input values, intermediate calculations, data provenance details).

**Validation:** Generator validates each definition via `validateWorkflow()` before rendering and cross-references educational metadata against canonical definitions. Invalid definitions still produce output; validation status is reported by the CLI.

**Test file:** `packages/core/test/educational-doc-generator.test.ts` (17 tests, all passing).

**Design constraints:**

- No new dependencies introduced (uses existing fs, path, tsx).
- No tsup entry point or Bazel BUILD.bazel changes (scripts are not package source).
- Relative imports from `../calc/workflow` match existing script conventions.
- Document output is deterministic (byte-identical for identical input).
- Preserves stable workflow and step IDs from W2 definitions.

### 13. Runtime Execution Trace (Phase W5)

Phase W5 implements the runtime execution trace system for Feed Formulation workflows. It records actual execution traces from test runs and production invocations, capturing input values, lookup keys, formulas, intermediate/final outputs, and error stages — all while remaining opt-in and non-invasive to domain code.

**Module root:** `packages/core/calc/workflow/trace/`

**Barrel export:** `packages/core/calc/workflow/trace/index.ts`

**Files:**

| File                           | Purpose                                                                                                                                                                                                           |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `trace-event.ts`               | Zod schemas and types for `TraceEvent`, `TraceValue`, `LineageLink`, `ExecutionTrace`, `ErrorInfo`, `ProvenanceRef`, `TraceStatus`, `TraceEventCategory`, `TraceEventType`, `TraceStatusResult`                   |
| `trace-context.ts`             | `TraceContext`, `TraceRecordingPolicy`, `DEFAULT_RECORDING_POLICY`, `createTraceContext()`, `createChildContext()`, `redactValue()`, `isTracingEnabled()` type guard                                              |
| `trace-collector.ts`           | `TraceCollector`, `TraceEventInput` — bounded ordered event store with truncation, value/lineage/instrumentation-error tracking, assembly, serialization                                                          |
| `trace-provenance.ts`          | `recordProvenanceValue()`, `canonicalProvenance()`, `generatedProvenance()`, `runtimeProvenance()`, `derivedProvenance()`, `incompleteProvenance()` — four-way provenance classification                          |
| `trace-calculation.ts`         | `recordCalculation()`, `recordCalculationFailure()` — records actual mathematical operations: operands, substitutions, intermediate results, final results, provenance, lineage                                   |
| `trace-lineage.ts`             | `recordLineage()`, `recordLineageChain()` — records lineage links between traced values                                                                                                                           |
| `trace-validator.ts`           | `TraceValidator` — validates assembled traces: identity, step references, sequence, event type/category pairing, lifecycle transitions, provenance completeness, value references, completion/failure consistency |
| `trace-serializer.ts`          | `serializeEvent()`, `serializeTrace()`, `traceToJson()` — JSON-safe serialization                                                                                                                                 |
| `educational-trace-adapter.ts` | `EducationalTraceAdapter` — converts `ExecutionTrace` to presentation model for W6/W7 rendering                                                                                                                   |
| `index.ts`                     | Public API barrel exports                                                                                                                                                                                         |

**Core design principles:**

- **Opt-in tracing:** `TraceContext` is optional on all instrumented domain functions. When omitted or `enabled: false`, domain behavior is identical to untraced code. `isTracingEnabled()` narrows `TraceContext \| undefined` to `TraceContext`.
- **Lenient integrity:** Trace collection errors are recorded as instrumentation errors but never throw or alter domain results.
- **Four-way provenance:** Every traced value carries a `ProvenanceRef` classified as `canonical`, `generated`, `runtime`, or `derived`.
- **Observational only:** `recordCalculation` records operands, substitutions, and results produced by the real domain calculation. Never independently recalculates.

**Instrumented domain files:** `consumption/calculator.ts`, `consumption/resolver.ts`, `consumption/workflow.ts`, `requirements/resolver.ts`, `requirements/workflow.ts`, `animal-status/engine.ts`, `animal-status/horse/resolver.ts`.

**Test file:** `packages/core/test/trace.test.ts` (33 tests, all passing).

**Report:** `docs/workflow-learning/phase-05-runtime-tracing.md`

**Permanent rules for W5:**

1. **Observational only** — Trace recording never independently recalculates or changes domain results.
2. **Opt-in** — No `TraceContext` means zero trace overhead and identical domain behavior.
3. **Lenient integrity** — Trace failures are isolated from domain results; never throw or alter production output.
4. **Four-way provenance** — All traced values carry canonical/generated/runtime/derived provenance; no fabricated values.
5. **Change safety** — No scientific calculations, formulas, values, units, domain logic, or public APIs modified.

### 14. Professional Web and PDF Publishing (Phase W6)

Phase W6 implements the Professional Web and PDF Publishing layer. A single shared **publishing
model** is consumed by both the Web renderer (`/learn`, `/learn/[workflowId]`) and a new PDF
study-guide generator, so the two formats never maintain independent copies of educational facts.

**Files:**

| File                                        | Purpose                                                                                                                                                                                                                                    |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `packages/core/scripts/publishing-model.ts` | `buildPublishingModel()`, `validatePublishingModel()`, `listPublishableWorkflows()`; types `FormulaPresentation`, `StepPresentation`, `WorkflowPresentation`, `TracePresentation`, `PublishingModel`                                       |
| `packages/core/scripts/pdf-generator.ts`    | `generatePdf()` library API + CLI (`tsx scripts/pdf-generator.ts <workflowId\|all> [level] [outputDir] [--trace]`); US Letter, embedded Noto Sans fonts via `@pdf-lib/fontkit`, two-pass accurate TOC, conditional formulas/trace sections |
| `packages/core/test/pdf-generator.test.ts`  | 16 tests (model + PDF)                                                                                                                                                                                                                     |

**Fonts:** Standard base-14 fonts (Helvetica) cannot encode Unicode (→, ×, –, em-dashes), so the
PDF generator embeds Noto Sans (Regular/Bold/Italic/BoldItalic) from
`/usr/share/fonts/truetype/noto/` via `@pdf-lib/fontkit` (installed at the workspace root along
with `pdf-lib`). Fonts are embedded per-document via a `WeakMap<PDFDocument, Promise<PdfFonts>>`
— a module-wide font cache is invalid because pdf-lib fonts are document-scoped.

**PDF structure:** cover, accurate TOC (omits Formulas when a workflow has none — ANIMAL_STATUS
and NUTRIENT_REQUIREMENTS are procedural — and omits Runtime Trace when no trace data), introduction, diagram, step-by-step, conditional formulas & calculations (purpose, general formula, multi-line substitution, symbols/input-values/intermediate-results tables, result, ranges, interpretation), conditional data sources & provenance, summary, glossary, references, conditional runtime trace, and a publication-information back-matter page.

**Known limitation:** raw PDF bytes are not byte-identical across runs because pdf-lib/fontkit embed
non-deterministic font-subset IDs. Reproducibility is enforced at the model level via `sourceHash`
(derived only from canonical content). Do not assert PDF byte-equality in tests.

**CLI:** `pnpm --dir packages/core pdf:generate <workflowId> <level> <outputDir>` and
`pnpm --dir packages/core pdf:generate:all <level> <outputDir>`.

**Test file:** `packages/core/test/pdf-generator.test.ts` (16 tests, all passing).

**Report:** `docs/workflow-learning/phase-06-professional-web-and-pdf-publishing.md`

**Permanent rules for W6:**

1. **Single source of truth** — Web and PDF render from `buildPublishingModel()` only; no independently maintained educational facts.
2. **Change safety** — No scientific calculations, formulas, values, units, domain logic, or public APIs modified.
3. **Deterministic content** — Model `sourceHash` is stable; PDF bytes are byte-identical across repeated builds (CreationDate/ModDate pinned to a sourceHash-derived date; font subsetting is deterministic). Do not assert PDF byte-instability.
4. **Fonts must embed** — Use embedded Unicode fonts (Noto Sans + fontkit); base-14 fonts drop required glyphs.
5. **No fabricated data** — Formula substitutions/results come from metadata or actual domain values; synthetic examples are labeled.

### 14.5. PDF Reproducibility & TypeScript Build Integrity (Phase W6.5)

Phase W6.5 remediated two limitations remaining after W6:

**PDF reproducibility:** PDF `CreationDate`/`ModDate` are now pinned to a deterministic date derived from the publishing model's `sourceHash` (`packages/core/scripts/pdf-generator.ts`, set before `doc.save()`). Font subsetting (Noto Sans via `@pdf-lib/fontkit`) is itself deterministic, so repeated builds produce **byte-identical** PDFs. Tests in `packages/core/test/pdf-generator.test.ts` verify byte-identical output across 3 builds × all workflows/levels plus `sourceHash` stability.

**TypeScript build integrity:** Root `tsconfig.json` now excludes Bazel-generated output directories (`bazel-Feed-Formulation`, `bazel-bin`, `bazel-out`, `bazel-testlogs`) and workspace packages (`packages`, which own their own `check-types`), so stale Bazel artifacts no longer cause root TypeScript failures. The 12 remaining `scripts/data/` errors are pre-existing zod issues, outside W6.5 scope, and correctly classified.

Permanent rules for W6.5:

1. **PDF timestamps must be deterministic** — never wall-clock; derive from `sourceHash` or a fixed reference date.
2. **Font subsetting must not be disabled solely for reproducibility** — subsetting is deterministic; disabling it increases file size without benefit.
3. **Root tsconfig excludes Bazel outputs and workspace packages** — Bazel owns generated artifacts; each package owns its type-check. Do not re-add `**/*.ts` scanning of `bazel-out`/`packages`.
4. **sourceHash is the content fingerprint** — computed from workflow definition + educational metadata (+ trace); `level` is intentionally excluded (rendering choice, not source content).

## Educational Design & Publishing Quality Governance

All workflow-learning outputs must be designed as professional educational publications, not merely technical artifacts generated from code.

### 1. Design-First Principle

Visual and educational quality is a mandatory acceptance criterion, equal in importance to technical correctness.

A technically correct diagram or document must not be considered complete if its layout is cluttered, difficult to read, visually inconsistent, or unsuitable for learning.

### 2. Unified Educational Design System

Establish and maintain a shared design system covering:

- Typography, font hierarchy, line height, and readable text widths.
- Color palettes and semantic color usage.
- Spacing, alignment, grids, and layout composition.
- Diagram nodes, connectors, legends, and visual hierarchy.
- Formula blocks, worked examples, tables, notes, and callouts.
- Headers, footers, page numbering, navigation, and document structure.
- Responsive behavior and output-specific presentation rules.

All generators must consume the same design tokens and shared visual conventions.

Do not implement independent, inconsistent styling inside individual workflow generators.

### 3. Editorial and Educational Readability

Every generated artifact must:

- Establish a clear reading order.
- Use meaningful headings and section hierarchy.
- Avoid unnecessary visual density.
- Provide sufficient whitespace between distinct concepts.
- Keep related information visually grouped.
- Use consistent terminology and units.
- Make important inputs, transformations, formulas, and outputs easy to distinguish.
- Avoid excessive decoration, unnecessary colors, and repetitive visual elements.
- Remain understandable to students without requiring them to inspect the source code.

### 4. Scientific Formula Presentation

Whenever a formula is documented, present it as a structured educational explanation:

1. Formula name and purpose.
2. General mathematical expression.
3. Definition of every symbol.
4. Input values and their units.
5. Substitution of actual values.
6. Intermediate calculations, when relevant.
7. Final result and unit.
8. Interpretation of the result.

Never invent values or calculations. Every substitution must be traceable to verified inputs and data sources.

### 5. Output-Specific Quality

**SVG and PNG**

- Professional infographic composition.
- Clear hierarchy and readable labels.
- Carefully routed connectors.
- No overlaps, clipping, or unnecessarily long connections.
- Suitable scaling and high-resolution output.

**Web**

- Excellent long-form reading experience.
- Responsive layouts.
- Navigation and section hierarchy.
- Accessible contrast and typography.
- Interactive elements only when they improve understanding.

**PDF**

- Professional publication layout.
- Consistent page templates.
- Proper page breaks and pagination.
- Readable formulas, diagrams, and tables.
- No clipped or fragmented educational content.
- Consistent headers, footers, and document navigation.

### 6. Design Review and Acceptance Gates

Every new output format or major template must undergo:

- Visual inspection at realistic viewing sizes.
- Readability review.
- Layout and alignment review.
- Typography and contrast review.
- Formula and unit presentation review.
- Overflow, clipping, and pagination checks where applicable.
- Cross-format consistency review.

Automated tests alone cannot establish visual quality.

Where practical, generate representative visual previews and inspect them before declaring the phase complete.

### 7. Design Quality Is Not Optional

Do not accept a deliverable solely because:

- The generator runs successfully.
- The output file exists.
- The SVG or PDF is technically valid.
- Unit tests pass.

The output must also meet the educational design and readability standards above.

Each phase report must document its visual review, representative outputs inspected, identified design issues, and their resolution status.

---

## Phase W7 — Completeness & Freshness Validation (in progress)

W7 adds a structured completeness/freshness validator over the canonical workflow
definitions and their generated artifacts (diagrams, educational docs, PDFs), plus a
freshness manifest keyed by the publishing model's stable `sourceHash`.

**Validator:** `packages/core/scripts/workflow-audit.ts`

- Exports `auditWorkflows({ updateManifest?, manifestPath? })`, `auditCrossDefinition`,
  `auditFreshness`, `computeCurrentHashes`, `getCanonicalDefinitions`, and the
  `AuditResult`/`AuditDiagnostic`/`AuditOptions` types.
- Emits `ERROR` / `WARNING` / `INFO` diagnostics for: invalid definitions (via
  `validateWorkflow`), invalid publishing models (via `validatePublishingModel`),
  duplicate workflow/step IDs, missing implementation files/exports, incomplete
  provenance, missing educational metadata, missing diagrams (ERROR) / educational
  docs / PDFs (WARNING), and freshness (manifest present + `sourceHash` match).
- CLI: `pnpm --dir packages/core workflow:audit` (exit non-zero on any ERROR) and
  `workflow:audit:update` (regenerate `docs/workflow-learning/workflow-manifest.json`).
- Manifest: `docs/workflow-learning/workflow-manifest.json` (`{ version, entries: [{ workflowId, sourceHash, updatedAt }] }`).
  `sourceHash` is level-independent (rendering choice only), so one entry per workflow suffices.
- Tests: `packages/core/test/workflow-audit.test.ts` (10 tests) — clean canonical pass,
  duplicate step/workflow ID detection, freshness missing/not-recorded/stale/current,
  and manifest write-then-reaudit.

**W6.5 reproducibility (confirmed):** PDF `CreationDate`/`ModDate` pinned to a
`sourceHash`-derived deterministic date in `packages/core/scripts/pdf-generator.ts`
is sufficient for byte-identical output with the default compressed `doc.save()`;
font subsetting (`subset: true`) is deterministic. No `useObjectStreams` workaround
needed. Verified: 3 repeated builds byte-identical; `pdf-generator.test.ts`
(`pdf reproducibility > builds byte-identical PDFs…`) passes across all 9 docs.
Raw PDF bytes are deterministic; do not assert otherwise.

**Root TypeScript:** root `tsconfig.json` excludes `bazel-Feed-Formulation`,
`bazel-bin`, `bazel-out`, `bazel-testlogs`, and `packages`; root `tsc --noEmit`
reports 0 bazel errors. The only remaining root errors are 12 pre-existing zod
type issues in `scripts/data/` (outside W7 scope, per W6.5).

**W7 status: complete (SUCCESS).** Final integration, validation & handoff delivered:
`docs/workflow-learning/phase-07-final-integration-and-validation.md`. Validator
`packages/core/scripts/workflow-audit.ts` + manifest
`docs/workflow-learning/workflow-manifest.json`; CLI
`pnpm --dir packages/core workflow:audit` / `workflow:audit:update`; 14 tests pass;
audit reports PASS (0/0/0). PDF byte-reproducibility confirmed (pinned
CreationDate/ModDate + deterministic subsetting); root `tsc` reports 0 bazel errors
(12 pre-existing `scripts/data/` zod errors remain, out of scope).

**W8 status: complete (SUCCESS).** Bazel vitest sandbox limitations resolved:
`docs/workflow-learning/phase-08-bazel-vitest-sandbox-fix.md`. Fixed (1) EROFS writing
to `docs/educational/` by routing test output to a temp dir and guarding `main()` in
`educational-doc-generator.ts` so it only runs on direct CLI invocation; (2) `pdf-lib`
module resolution by declaring `@pdf-lib/fontkit` and `pdf-lib` as `packages/core`
dependencies and running `pnpm install`. `bazel build //packages/core:vitest` and
`bazel test //packages/core:vitest` both pass (1038 tests).

**Dependency-upgrade (2026-12-21): latest versions applied.** All direct/transitive
deps upgraded via `pnpm update --latest` + catalog reconciliation. Report:
`docs/migrations/bun-first/dependency-upgrade-latest.md`. Pinned TypeScript to 6.0.3
(TS 7.1.2 deferred — typescript-eslint 8.76 / eslint-config-next 16.5.3 peer range
is `<6.1.0`). Fixed the pnpm catalog blocker (added missing `next` entry; several
catalog entries had drifted), added `"types": ["node"]` to `tsconfig.base.json`
(@types/node 26 stopped auto-including Node globals), raised core `vitest.config.ts`
`testTimeout` to 30s (ImageMagick-spawning diagram tests), and fixed 2 ESLint 10
react-hooks errors properly (SmoothScrolling ref-during-render + latent null-context
bug → state-based Lenis; ThemeProvider setState-in-effect → useSyncExternalStore).
All 7 feed-data `vitest` moved to `catalog:`. Full verification green: core 1038/1038,
feed-data 35/35, web build+lint, data validate/check/test (300), madge circular,
workflow audit PASS, Bazel build/test PASS. Pre-existing out-of-scope (unchanged):
12 `scripts/data/` typecheck errors (zod-type-shape, present under zod 3.25.76 too),
core tsup `--dts` sourcemap error in untracked `validator.ts` (reproduces on TS 5.9.3
and tsup 8/9), advisory esbuild peer warning (tsup→bundle-require 0.24.2 vs vite 8
^0.27; harmless, not overridden).

---

## Workflow Learning Operating Procedure (permanent)

A repeatable, species-agnostic process for adding any operation/workflow
(see `docs/workflow-learning/phase-07-final-integration-and-validation.md`, Task 2
for full detail).

### Mandatory (every workflow)

1. Identify the operation and its real implementation (record `implementationRef`).
2. Identify real inputs and outputs (`StepInput`/`StepOutput`).
3. Identify dependencies and execution order (`entryPoints`/`exitPoints`, step order).
4. Define stable workflow and step IDs (never change after publication).
5. Classify canonical / generated / runtime / derived data (four-way provenance).
6. Document actual data sources and lookup behavior (no fabricated data).
7. Document formulas and units where applicable (or document as non-mathematical).
8. Define expected validation and failure behavior per step.
9. Write educational explanations (register `EducationalWorkflow`; label synthetic examples).
10. Generate diagrams: `pnpm --dir packages/core diagrams:generate` → `valid=true`.
11. Run validation: `pnpm --dir packages/core workflow:audit` → `Status: PASS` (0 ERRORs).
12. Inspect visual outputs (SVG, PNG, Web page, PDF) manually.
13. Update AGENTS.md / ROADMAP.md / phase docs with actual status.

### Optional (apply only when relevant)

14. Add runtime instrumentation (opt-in `TraceContext`; observational-only, never recalculates).
15. Generate Web and PDF outputs (`pdf:generate:all`; web page renders).

### Rules

- Canonical W2 definitions are the single source of truth; no competing schemas.
- Web and PDF both consume `buildPublishingModel()` only.
- Do not treat unsupported capabilities as errors when explicitly declared unsupported.
- No fake data, no invented traces, no scientific/data/API changes.
- Do not commit, merge, or push unless explicitly authorized.

---

## Bun-First Monorepo Migration (Permanent Constraints)

The repository is migrating to a Bun-first execution environment while preserving
pnpm as the exclusive dependency and workspace management system. Phase 01
(Repository Audit & Migration Architecture) is complete; Phase 02 (Bun Runtime
Foundation) is in progress.

### Tool Ownership Boundaries

| Responsibility               | Owner                            |
| ---------------------------- | -------------------------------- |
| Runtime execution            | Bun >= 1.5.0                     |
| Script execution             | Bun                              |
| Package installation         | pnpm                             |
| Dependency resolution        | pnpm                             |
| Workspace management         | pnpm                             |
| Workspace package linking    | pnpm                             |
| Lockfile ownership           | pnpm (`pnpm-lock.yaml` only)     |
| TypeScript language baseline | TypeScript 7.x (Phase 03)        |
| Formatting                   | Bun tooling (Phase 04)           |
| Linting                      | Bun tooling (Phase 04)           |
| Testing                      | Bun Test Runner (Phase 04)       |
| Bundling                     | Bun where appropriate (Phase 04) |
| Build orchestration          | Bazel                            |

### Bun Version Policy

- Minimum supported Bun version: **1.5.0**
- Installed Bun (1.4.0) is **below minimum** — must be upgraded before Phase 02
- Version management via `mise` (mise.toml currently empty — to be configured)
- Machine-enforced check: `bun run runtime:check`
- CI and Bazel must enforce Bun >= 1.5.0

### pnpm Restrictions

- pnpm owns `pnpm install`, workspace installation, dependency management,
  dependency resolution, workspace package linking, workspace filtering, and
  `pnpm-lock.yaml`.
- Do NOT introduce `bun install`, `bun add`, `bun remove`, `bun update`, or
  a Bun-owned lockfile (`bun.lock` / `bun.lockb`).
- Do NOT replace pnpm workspace functionality with Bun workspaces.
- Do NOT introduce `npm install`, `npx`, or other package managers.

### Migration Rules

- Do not replace a tool simply because Bun offers a similarly-named feature.
- A replacement must be demonstrated to preserve required functionality.
- Preserve existing package boundaries, public exports, ESM/CJS compatibility,
  declaration generation, source maps, generated scientific data, feed-data
  package generation, HiGHS WASM integration, Next.js behavior, Bazel targets,
  existing test coverage, and AGENTS.md/ROADMAP.md governance.
- Node compatibility APIs (`process.*`, `node:` imports) are not automatically
  prohibited — Bun supports them natively.
- Remaining Node-only tools must be explicitly documented with owner and reason.
- Do not commit, merge, or push unless explicitly authorized.

### Migration Documents

- `docs/migrations/bun-first/phase-01-repository-audit-and-migration-architecture.md` — Phase 01 report (SUCCESS)
- `docs/migrations/bun-first/phase-02-bun-runtime-foundation.md` — Phase 02 report (planned)
- `docs/migrations/bun-first/compatibility-matrix.md` — Tool compatibility classifications
- `docs/migrations/bun-first/node-dependency-inventory.md` — Node.js dependency inventory
- `docs/migrations/bun-first/typescript-7-readiness.md` — TypeScript 7 readiness audit
- `docs/migrations/bun-first/migration-risk-register.md` — Migration risk register

## Educational Extraction — `@vetwo/feed-workflow-learning`

The educational workflow system (workflow definitions, educational metadata,
runtime traces, publishing models, diagram/SVG/PDF generation, and validation)
is being extracted from `@vetwo/feed-core` into a new standalone package:

- **Package:** `@vetwo/feed-workflow-learning` at `packages/workflow-learning/`
- **Reports:** `docs/migrations/educational-extraction/task-01-architecture-audit-and-extraction-boundary.md`, `task-02-standalone-package-foundation.md`, `task-03-workflow-definitions-and-publishing-extraction.md`, `task-04-runtime-trace-and-core-integration.md`, `task-05-svg-diagrams-and-web-rendering-extraction.md`, `task-06-pdf-and-educational-documents-extraction.md`

### Strict dependency direction (enforced)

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

- `@vetwo/feed-core` must NOT depend on `@vetwo/feed-workflow-learning`.
- `@vetwo/feed-workflow-learning` MAY depend on `@vetwo/feed-core` (one-way only).
- Core must not import PDF, SVG, diagram, publishing, trace, educational-document,
  or educational-rendering implementations.
- Educational rendering libraries must not become dependencies of Core.

### Planned tasks (Task 01–07 complete; 08 pending)

1. Task 01 — Architecture Audit & Extraction Boundary (SUCCESS)
2. Task 02 — Standalone Package Foundation (SUCCESS)
3. Task 03 — Workflow Definitions & Publishing Model (SUCCESS)
   - Report: `docs/migrations/educational-extraction/task-03-workflow-definitions-and-publishing-extraction.md`
   - Migrated: `schema.ts`, `validator.ts`, 3 workflow definitions, educational schema + metadata, `publishing-model.ts`
4. Task 04 — Runtime Trace & Core Integration (SUCCESS)
   - Report: `docs/migrations/educational-extraction/task-04-runtime-trace-and-core-integration.md`
   - Migrated: `educational-trace-adapter.ts` (imports `ExecutionTrace` types from Core via `@vetwo/feed-core/workflow`)
   - Core change: additive type-only trace re-exports in `calc/workflow/index.ts` (no behavior change)
5. Task 05 — SVG, Diagrams & Web Rendering Extraction (SUCCESS)
   - Report: `docs/migrations/educational-extraction/task-05-svg-diagrams-and-web-rendering-extraction.md`
   - Migrated: `src/svg/design-tokens.ts`, `src/svg/diagram-generator.ts` (+ `./svg` export), `generateAllDiagrams`/`generateDiagram` (PNG non-fatal, deterministic SVG)
   - Web repoint: `app/learn/[workflowId]/page.tsx` now imports `buildPublishingModel`/`listPublishableWorkflows`/`WorkflowId`/publishing types from `@vetwo/feed-workflow-learning`; root `package.json` gained `"@vetwo/feed-workflow-learning": "workspace:*"`. Model equivalence verified (identical except `generatedAt`); `next build` EXIT:0, `/learn/[workflowId]` builds.
6. Task 06 — PDF & Educational Documents Extraction (SUCCESS)
   - Report: `docs/migrations/educational-extraction/task-06-pdf-and-educational-documents-extraction.md`
   - Migrated: `src/pdf/pdf-generator.ts` (+ `./pdf` export; embedded Noto Sans, sourceHash-pinned deterministic timestamps, byte-identical PDFs) and `src/educational-docs/educational-doc-generator.ts` (+ `./educational-docs` export; `main()` guarded for Bazel/vitest, REPO_ROOT-resolved)
   - Tests: `test/pdf-generator.test.ts`, `test/educational-doc-generator.test.ts`; full suite 58 passing
7. Task 07 — Testing, Build & Package Independence (SUCCESS)
   - Report: `docs/migrations/educational-extraction/task-07-testing-build-and-package-independence.md`
   - `verify` = `check-types && test && build && lint` (all pass): `check-types` clean (src+test), `build` (tsup ESM + `tsc -p tsconfig.build-types.json` declarations), `test` 73 tests across 7 files, `lint` 0 errors via flat `eslint.config.mjs`
   - `format:check` passes via Prettier; `format` applied
   - Bazel: `bazel build //packages/workflow-learning:vitest` and `bazel test //packages/workflow-learning:vitest` both pass (BUILD.bazel uses `size = "large"`; `forceExit: true` in vitest.config.ts)
   - Isolated consumer test (3.6): temp TS/ESM project symlinking the package; all entrypoints (`.`, `./svg`, `./pdf`, `./educational-docs`, `./definitions`, `./validation`, `./trace`, `./audit`) resolve; TS typecheck clean; PDF/SVG/educational-doc generation and audit all work at runtime
   - `workflow:audit` and `workflow:audit:update` scripts wired; audit reports PASS (0/0/0)
   - Regression: Core tests 1038/1038 pass (pre-existing tsup DTS sourcemap error at `validator.ts:59` unchanged)

Change-safety: no Core source files modified; no educational files moved/deleted;
no scientific formulas/data changed; no new package manager; pnpm remains
exclusive for installation and the lockfile.

### Build / test commands (new package)

- `pnpm --dir packages/workflow-learning run check-types`
- `pnpm --dir packages/workflow-learning run build`
- `pnpm --dir packages/workflow-learning run test`
- `pnpm --dir packages/workflow-learning run lint`
- `pnpm --dir packages/workflow-learning run format:check`
- `pnpm --dir packages/workflow-learning run verify`
- `pnpm --dir packages/workflow-learning run workflow:audit`
- `pnpm --dir packages/workflow-learning run workflow:audit:update`

## Feed Display Name Standardization (2026-12-24)

Added human-readable display names to 107 canonical feed materials (66 shared + 41 Horse-specific). Constraint keys migrated from Capitalized to lowercase `snake_case` (437 total). Core feed ID references updated (`barseem_hay`, `wheat_straw_horse`, `dicalcium_phosphate`, `limestone`).

**Status:** COMPLETE (Tasks 01–02)

- Mapping: `docs/data/feed-display-names/task-01-mapping.md`
- Specification: `docs/data/feed-display-names/task-01-specification.md`
- Task 01 report: `docs/data/feed-display-names/task-01-report.md`
- Task 02 report: `docs/data/feed-display-names/task-02-report.md`

**Key changes:**

- `data/shared/feeds.json` (66 feeds) and `data/horse/feeds.json` (41 feeds) gain `displayName` field
- `data/horse/meta.json`: added `"diet-proportion"` to `requiredDatasets`
- All constraint keys in `data/{species}/feed-constraints.json` migrated to lowercase `snake_case`
- Generator: `merge.ts` extends `FeedCatalogFeed` with `displayName`; `validate.ts` scopes `displayName` validation to `feeds` only
- Tests: `gen-display-names.test.ts` (12 tests) and `gen-feed-name-migration.test.ts` (107/437/371 checks)
- Core: `horse.ts`, `func.ts`, `Engine.test.ts` updated to lowercase feed IDs

**Review flags (18 Needs review):** `lime_stone`, `oystershell`, `corn_stove`, `dl_methionine_analog86_ca`, `alfalfa_meal_*_cp` series (12). Provisional safe labels applied; domain-expert confirmation recommended.

**Verification:** `pnpm data:test` 317/317, `pnpm data:validate` PASS, `pnpm data:check` PASS, core `check-types` PASS, core `test` 1038/1038, `workflow:audit` PASS (0/0/0)

## Animal Status Display Names (2026-12-24, Tasks 01-03)

Audit-only mapping/proposal (Task 01), implementation as parallel per-species
`display-names.json` metadata datasets (Task 02), and a shared core consumer
adapter exposing typed selectable options (Task 03). Canonical IDs remain
lowercase `snake_case` and are calculation/lookup keys; `displayName` is
additive human-readable metadata (UI renders label, submits ID). No scientific
values, units, constraints, formulas, or calculation keys changed. No feed
material names touched (separate workstream). Only Horse has a resolver;
other species are definitions-only. Beef/Poultry have no explicit status IDs.

**Status:** COMPLETE (Tasks 01-03). 67 explicit status IDs mapped (65 Ready,
2 Needs review with safe fallbacks). Beef (0) and Poultry (0) contribute no explicit
IDs. Data + generator + validator + mock fixtures + core display-name adapter
implemented and verified; screen-level UI/calc wiring remains a separate task.

- Mapping: `docs/data/animal-status-display-names/task-01-mapping.md`
- Specification: `docs/data/animal-status-display-names/task-01-specification.md`
- Task 01 report: `docs/data/animal-status-display-names/task-01-report.md`
- Task 02 report: `docs/data/animal-status-display-names/task-02-report.md`
- Task 03 report: `docs/data/animal-status-display-names/task-03-report.md`

**Counts:** Horse 37, Rabbit 4, Goat 7, Sheep 17, Dairy 2 = 60 across 5 species
(+ Beef 0, Poultry 0) = 67 total. Storage: `data/{species}/display-names.json`
(parallel metadata; in-structure `displayName` would break core strict normalizers).
Generated `packages/feed-data-{species}/dist/index.js` exports `displayNames` (37/4/7/17/2/0/0).
**Needs review (2, safe fallbacks applied):** Goat `milk_production_per_kg` (unit scope),
Dairy `maintenance_plus_last_2_months_gestation` (2-month window).

**Generator/validator:** `scripts/data/generator/species.ts` registers the
`displayNames` dataset; `scripts/data/generator/validate.ts` adds
`extractStatusIds` + `validateDisplayNamesCoverage` (per-species exact coverage).
`data/{species}/meta.json` `requiredDatasets` includes `display-names` (all 7).
Mock fixtures `scripts/data/fixtures/mock-data/*/display-names.json` added.

**Consumer adapter:** `packages/core/calc/animal-status/displayNames.ts` exposes
`AnimalStatusOption` (`value` = canonical ID, `label` = display name) plus
`getStatusOptions`/`getStatusLabel`/`hasStatusOptions`/`getSupportedSpecies`/
`assertCanonicalStatusId`; re-exported from `packages/core/calc/animal-status/index.ts`;
wired as tsup entry `calc/animal-status/index.ts` and package.json subpath
export `"./animal-status"` (ESM builds; `.d.ts` blocked by pre-existing
`validator.ts:59` tsup issue). `resolveAnimalStatus()` unchanged — IDs only.

**Verification:** `pnpm data:test` 317/317, `pnpm data:validate` PASS,
`pnpm data:check` PASS, core `check-types` PASS, core `test` 1067/1067,
`workflow:audit` PASS (0/0/0), Bazel core vitest PASS, `git diff --check` clean,
Prettier clean on changed files. Pre-existing out-of-scope: 33 core `format:check`
files (unmodified), Bazel `//...` node_modules symlink parse error, core tsup `--dts`
sourcemap build error at `calc/workflow/validator.ts:59`.

## Formulation Engine — Phase 01 (2026-12-25)

**Status:** COMPLETE (implementation + tests).

A NEW, independent formulation domain inside `@vetwo/feed-core` at
`packages/core/calc/formulation/` (no new package). Horse-only, nutrients CP and
DE, intake DFI. Legacy formulation code is not reused, imported, wrapped, or
executed.

**Implemented:** contract types (`types.ts`); error taxonomy (`errors.ts`);
contract guards (`guards.ts`); barrel export (`index.ts`); 107 tests across 5
files in `packages/core/test/formulation/`, all passing; typecheck clean.

**Documentation:** `docs/engine/` (README.md, architecture.md, pipeline.md,
contracts.md, units-and-bases.md, horse-capabilities.md,
validation-and-errors.md, testing-strategy.md,
decisions/decisions.md, phases/phase-reports.md, phases/template.md).

**Blockers carried forward:** Q7 (`docs/engine/units-and-bases.md`) — product
decision on objective policy (feasibility vs cost). Q1–Q6 resolved against
source data (DFI: % body weight → kg/day as-fed; CP/DE: daily totals g/day &
Mcal/day, minimum semantics; feed CP/DE: as-fed basis; DM: % of as-fed weight;
unit conversion: supported by `@vetwo/units` and `@vetwo/nutrition-units`).

**Next phase:** Phase 02 — Feed catalog identification and classification.
(Q7 does not block classification; it remains pending for later objective/
constraint construction.)

**Verification:** core `check-types` PASS, core `test` 1335/1335 pass,
Prettier clean on new files.

## Formulation Engine — Phase 02 (2026-12-25)

**Status:** COMPLETE (implementation + tests).

A NEW, independent feed catalog classification layer inside `@vetwo/feed-core`
at `packages/core/calc/formulation/classification/` (no new package). Horse-only,
nutrients CP and DE, intake DFI. Legacy formulation code is not reused, imported,
wrapped, or executed.

**Implemented:** classification types (`types.ts`); classifier functions
(`classifier.ts`); feed data adapter over `@vetwo/feed-data-horse`
(`feedDataAdapter.ts`); barrel export (`index.ts`); formulation `index.ts`
re-export; 72 tests across 4 files in
`packages/core/test/formulation/classification/`, all passing; typecheck clean.

**Documentation:** `docs/engine/feed-classification.md`,
`docs/engine/feed-source-mapping.md`,
`docs/engine/phases/phase-02-feed-classification.md`; updated
`docs/engine/architecture.md`, `docs/engine/contracts.md`,
`docs/engine/testing-strategy.md`, `docs/engine/phases/phase-reports.md`.

**Classification states:** `known`, `unknown`, `missing`, `conflicting` — from
structured `type` field only, never from feed names. Nutrient source statuses:
`present`, `missing`, `invalid`, `ambiguous` — CP `%` as-fed, DE `Mcal/kg`
as-fed, DM `%` as-fed. Zero values are `present`, never replaced with default.

**Blockers carried forward:** Q7 (`docs/engine/units-and-bases.md`) — product
decision on objective policy (feasibility vs cost). Q1–Q6 resolved against
source data.

**Next phase:** Phase 03 — Horse requirements and daily feed intake:
`nutrientRequirement()` and `dailyFeedIntake()` APIs producing
`HorseRequirementSnapshot`. Phase 03 is COMPLETE, Phase 04 request assembly is
COMPLETE; the next phase is Phase 05 validation, then Phase 06 normalization.

**Verification:** core `check-types` PASS, core `test` 1407/1407 pass
(1335 Phase 01 + 72 Phase 02), Prettier clean on new files.

## Formulation Engine — Phase 03 (2026-12-25)

**Status:** COMPLETE (implementation + tests + documentation).

Integrates the new, independent formulation domain inside `@vetwo/feed-core` at
`packages/core/calc/formulation/` with the authoritative horse APIs
(`resolveAnimalStatus()`, `nutrientRequirement()`, `dailyFeedIntake()`),
producing a `HorseRequirementSnapshot` plus a discriminated adapter result.
Horse-only; CP and DE; DFI lower/upper. Legacy formulation code is not reused,
imported, wrapped, or executed.

**Implemented:** new `horseRequirements.ts` (pure adapter with optional
raw-input wrapper, dependency injection, structured diagnostics, and pure
helpers); extended `types.ts` with `RequirementObservation`, `DfiObservation`,
`HorseRequirementsObservations`, `RequirementsAdapterState`, and the
discriminated `HorseRequirementsAdapterComplete/Partial/Failed/Result`;
extended `HorseRequirementSnapshot` with optional `state`/`diagnostics`/
`observations` and `Requirement<number> | Missing` bounds (missing is explicit,
never zero); added new error codes in `errors.ts`; barrel/tsup/
`packages/core/package.json` `"./formulation"` export. 134 new tests across 6
files in `packages/core/test/formulation/horse-requirements/`; full formulation
suite 294/294 (15 files); full core suite 1522/1522 (46 files); source/test
typecheck clean.

**Documentation:** `docs/engine/horse-requirements.md`,
`docs/engine/horse-requirements-source-mapping.md`,
`docs/engine/phases/phase-03-horse-requirements.md`; updated
`docs/engine/README.md`, `architecture.md`, `pipeline.md`, `contracts.md`,
`units-and-bases.md`, `horse-capabilities.md`,
`validation-and-errors.md`, `testing-strategy.md`,
`decisions/decisions.md`, `phases/phase-reports.md`, root `AGENTS.md`, and
`ROADMAP.md`.

**Behavior contracts:** default path never re-resolves status (raw wrapper
resolves once); CP/DE snapshots use original daily totals (630 g/day, 16.7
Mcal/day for 500 kg `adult_average`) while observations preserve reported
normalized values (0.63 kg, 0.0334 Mcal/kg) and source units (g, Mcal/day); real
CP/DE are minimum only (Q2), target/range/maximum are synthetic-only; selection
rule and ambiguity/missing diagnostics; DFI preserves `%` and `kg/day` as-fed
bounds exactly (no rounding/clamping/DM conversion), equal/zero allowed, missing
/reversed produce diagnostics and no DFI observation; partial/failed are not
usable and never zero-fill; results frozen/deterministic.

**Real-data verification:** 500 kg `adult_average` → CP 630 g/day (reported
0.63 kg, source 630 g), DE 16.7 Mcal/day (reported 0.0334 Mcal/kg, source
16.7 Mcal/day), DFI 1.5–2 % → 7.5–10 kg/day; 9 statuses x 3 weights (27 cases)
match direct upstream outputs, including 400 kg `adult_high` DFI lower
`7.000000000000001` (no rounding).

**Verification:** core `check-types` PASS, `test:types` PASS, core `test`
1522/1522 pass, formulation suite 294/294, workflow:audit PASS (0/0/0),
`git diff --check` clean, Prettier clean on changed/new files, data:check/
data:validate PASS. Build: ESM includes the formulation entry; targeted
formulation DTS succeeds (57.33 KB declarations). Repo-wide build still exits 1
at the pre-existing `calc/workflow/validator.ts:59` DTS error (unrelated;
documented in AGENTS.md and reproduced on the baseline). Pre-existing
out-of-scope: 12 root tsc zod errors, 33 pre-existing core format:check files,
Bazel `//...` node_modules symlink parse error, tsup DTS validator error.

**Next phase:** Phase 05 — COMPLETE (validation of the assembled request:
cross-field consistency, feasibility/readiness, diagnostic/blocking rules).
Next: Phase 06 — unit/basis normalization, then Phase 07+ objective/constraint
construction (Q7 product decision still required). No Phase 05 blockers.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Optimization Engine

Phase 08 release readiness report: `docs/optimization/phase-08-release-readiness.md`. Status COMPLETE with documented deferrals. Packages: optimization-core, optimization-highs, optimization-glpk, optimization-bench.

## Independent Engine Verification

Report: `docs/optimization/independent-verification.md`. Status COMPLETE (with deferrals).

## Legacy Core Migration

Docs: `docs/legacy-core-migration/` (index `README.md`). Phase 01 report:
`docs/legacy-core-migration/12-phase-01-report.md`.
**Phase 01 status: COMPLETE — READY FOR PHASE 02** (forensic audit and docs only;
no production/scientific/data/API/dependency changes).

### Mandatory Legacy Migration Protocol (future agents)

1. Read `AGENTS.md`, `docs/legacy-core-migration/README.md`, the previous phase
   report, and the relevant supporting docs before editing code.
2. Inspect actual source and reconcile docs; record discrepancies.
3. Resolve prior-phase blockers/conditions in scope first; never silently bypass
   scientific/data blockers.
4. Identify the symbol-level matrix entries addressed in
   `docs/legacy-core-migration/06-legacy-to-new-migration-matrix.md` and keep
   their statuses current (`KEEP`, `REUSE_NEW`, `ADAPT`, `SPLIT`, `REIMPLEMENT`,
   `DEFER`, `REMOVE_AFTER_PARITY`, `BLOCKED`). State missing replacements
   explicitly ("none yet") with impact.
5. Respect phase scope in `10-phased-migration-roadmap.md`; do not change
   scientific calculations, formulas, units, canonical data, or public APIs
   without explicit decision and parity tests.
6. Preserve pre-existing working-tree changes; no reset/stash/commit/merge/push
   unless authorized.
7. Run characterization/parity tests and safe verification gates; record exact
   commands, exit codes, and pre-existing failures separately from regressions.
8. Never fabricate values, runtime traces, or data. Surface unsupported species
   explicitly: Horse-only mineral limits/consumption/status resolver; Poultry
   empty feeds/requirements; Sheep `% Body Weight` unsupported unit; Rabbit DE
   basis ambiguity; Beef/Goat missing `cp`/`de`.
9. Respect dependency direction: `@vetwo/feed-core` must never depend on
   `@vetwo/feed-workflow-learning`; workflow-learning may depend on core.
10. Update implementation/tests, the migration matrix, phase report, and
    `AGENTS.md`/`ROADMAP.md` to actual outcome. If workflow definitions or
    educational metadata change, regenerate artifacts and pass `workflow:audit`.
11. Pending UI feature (not started): per-species formulation-table subpage for
    all species using each species' own parameters, canonical data, monochrome
    token system, and explicit empty/unavailable states (e.g., Poultry). Do not
    invent values/limits/conversions/traces.

## Formulation Engine — Phase 04 (2026-12-25)

**Status:** COMPLETE (implementation + tests + documentation).

Adds a deterministic, immutable formulation request assembly layer inside the
existing `packages/core/calc/formulation/` domain (no new package, no solver).
It consumes Phase 02 classified feeds and the Phase 03 horse adapter result,
performs only structural request identity/selection/source-identity/settings
checks, and produces a frozen `FormulationRequest` or a fully diagnostic
`ok: false` result. It never calls upstream APIs, reclassifies/filters feeds,
normalizes units, calculates requirements/DFI, builds an LP model, or solves.

**Implemented:** new `requestAssembly.ts` (`assembleFormulationRequest()`,
`getScopedFeedIdentity()`, and the `FormulationRequest`/selected-feed/settings/
completeness/result types); scoped source identity = dataset + species scope +
feed id (NUL separator), original feed id never slugified/indexed; unique
selected item ids; repeated source selection with distinct item ids is an explicit
warning, same-id duplicates and conflicting scoped identities are fatal;
caller-supplied request identity (`id`, `schemaVersion: "1.0"`, optional
`correlationId`) with no generated ids/timestamps/randomness; explicit-only
settings (`quantityBasis`, `objectivePolicy`; no defaults, unknown keys dropped,
invalid known values fatal, objective metadata never interpreted/executable);
immutable clone/freeze with cycle safety and no input mutation/freeze;
preserved order/items/feeds/classification/descriptors/provenance/horse
observations/diagnostics; unresolved upstream data stays unresolved with
warning diagnostics and `completeness: "partial"`; fatal failures return all
collected diagnostics. Added Phase 04 error codes for identity/schema, selected
and source ids, duplicates/conflicts/shared ids, unresolved feed classification/
nutrients/units/bases, horse snapshot missing/incomplete/unresolved requirements/
DFI, and unsupported settings. Barrel export through `calc/formulation/index.ts`
and the existing `"./formulation"` subpath. 98 new tests across 7 files in
`packages/core/test/formulation/request-assembly/` (including a real 9 statuses x
3 weights integration matrix and partial/conflicting real cases); full formulation
suite 392/392 (22 files); full core suite 1620/1620 (53 files).

**Documentation:** `docs/engine/request-contract.md`,
`docs/engine/request-assembly.md`,
`docs/engine/request-assembly-source-mapping.md`,
`docs/engine/phases/phase-04-request-assembly.md`; updated
`docs/engine/README.md`, `architecture.md`, `pipeline.md`, `contracts.md`,
`units-and-bases.md`, `validation-and-errors.md`, `testing-strategy.md`,
`decisions/decisions.md` (D13–D18), `phases/phase-reports.md`, root `AGENTS.md`,
and `ROADMAP.md`.

**Behavior contracts:** the assembler is pure/deterministic and never mutates
inputs; repeated source selection with distinct item ids is preserved and warned;
same `itemId` twice, missing/invalid source identity/source reference, empty feed
lists, conflicting scoped identities, same feed id across namespaces (warning),
non-horse species, and invalid settings are assembly failures; incomplete
horse snapshots or unresolved feed data assemble with `completeness: "partial"`
and warnings (never zero-fill/complete); objective policy is metadata only and
Q7 remains undecided for objective/constraint construction.

**Real-data verification:** 500 kg `adult_average` with alfalfa + oats assembles
complete with CP 630 g/day (reported 0.63 kg, source 630 g), DE 16.7 Mcal/day
(reported 0.0334 Mcal/kg, source 16.7 Mcal/day), DFI 7.5–10 kg/day (1.5–2 %,
as-fed, no DM conversion), 9 statuses x 3 weights all matching Phase 03 upstream
outputs, and `inputUnmutated: true`.

**Verification:** core `check-types` PASS, `test:types` PASS, core `test`
1620/1620 pass, formulation suite 392/392, workflow:audit PASS (0/0/0),
data:check/data:validate PASS, targeted formulation DTS build succeeds
(63.61 KB declarations), `git diff --check` clean, Prettier clean on
changed/new files. Repo-wide build still exits 1 at the pre-existing
`calc/workflow/validator.ts:59` DTS error (unrelated). Pre-existing out-of-scope:
12 root tsc zod errors, 33 pre-existing core format:check files, Bazel `//...`
node_modules symlink parse error.

**Next phase:** Phase 05 — COMPLETE (validation of the assembled request:
cross-field consistency, feasibility/readiness, diagnostic/blocking rules).
Next: Phase 06 — unit/basis normalization, then Phase 07+ objective/constraint
construction (Q7 product decision still required). No Phase 05 blockers.

## Formulation Engine — Phase 05 (2026-12-25)

**Status:** COMPLETE (implementation + tests).

Adds a deterministic, read-only validation layer for the canonical Phase 04
`FormulationRequest` in `packages/core/calc/formulation/validation/` (no new
package, no solver, no unit conversion, no calculation). Validates request
structure/identity, horse reference/snapshot/observations, selected feeds, feed
descriptors, units, bases, settings, and completeness consistency. Merges
upstream diagnostics with dedupe/escalation/ordering. Does not mutate inputs.

**Implemented:** `validation/types.ts`, `diagnostics.ts`, `units.ts`, `checks.ts`,
`validate.ts`, `validation/index.ts`; 7 new error codes in `errors.ts`
(`INVALID_REQUEST_STRUCTURE`, `INCONSISTENT_REQUEST_COMPLETENESS`,
`INCONSISTENT_HORSE_REFERENCE`, `INCONSISTENT_REQUIREMENT_OBSERVATION`,
`FEED_INPUT_MUTATED`, `INVALID_FEED_DM_VALUE`,
`MISSING_REQUIREMENT_OBSERVATIONS`); barrel export from `calc/formulation/index.ts`
and the existing `"./formulation"` subpath. 91 new tests across 7 files in
`packages/core/test/formulation/validation/` (API, request structure/identity,
horse, feeds, units, diagnostics, real data). Full formulation suite at the
Phase 05/06 commit: 559/559 (37 files); current full suite: 731/731 (51 files).
Standalone report: `phase-05-request-validation.md`. `ok === true` only when computed completeness is "complete" and there
are no blocking diagnostics; a partial request is never ready. Missing values are
never zero-filled; missing units/bases are never invented. Units validated via
`@vetwo/units`; bases via `@vetwo/nutrition-units`; no parallel unit registry.
Missing/invalid/ambiguous DM is warning-only for as-fed and blocking for DM
basis; `MISSING_FEED_DM_ANALYSIS` is removed from `BLOCKING_CODES`.
`objectivePolicy` remains metadata only; Q7 remains a product decision required
before Phase 07+.

**Verification:** core `check-types` PASS (formulation validation clean),
`test:types` PASS (formulation validation clean), formulation suite at the
Phase 05/06 commit 559/559 (37 files), current full suite 731/731 (51 files),
workflow:audit PASS (0/0/0), data:check/data:validate PASS, targeted formulation
DTS build succeeds (66.81 KB declarations), `git diff --check` clean, Prettier
clean on changed/new files.

**Next phase:** Phase 06 — unit/basis normalization. Q7 (objective policy)
remains required before objective/constraint construction (Phase 07+).

## Formulation Engine — Phase 06 (2026-12-26)

**Status:** COMPLETE (implementation + tests + documentation).

Adds deterministic, immutable as-fed unit/basis normalization inside
`packages/core/calc/formulation/normalization/` (no new package, no solver,
no DM conversion, no objective/constraint work). Produces a canonical
`NormalizedFormulationInput` on the `kg/day as-fed` basis from a validated
Phase 04 `FormulationRequest`; Phase 05 validation is the single readiness gate
and is never bypassed. 4 new error codes
(`QUANTITY_BASIS_NOT_DECLARED`, `UNSUPPORTED_QUANTITY_BASIS`,
`MISSING_DM_FOR_NORMALIZATION`, `NORMALIZATION_BASIS_CONFLICT`); shared
quantity-basis policy in `calc/formulation/policy.ts`. Output types updated to
as-fed (`g/kg`, `Mcal/kg`, `kg/day`) with `NormalizationTraceability`. 8 files,
76 tests. Full formulation suite 559/559 (37 files). Standalone report:
`phase-06-as-fed-normalization.md`. `ok === true` only when Phase 05 passes,
completeness is "complete", `quantityBasis` is not `kgDMPerDay`, and there are
no blocking normalization diagnostics. Explicit `kgDMPerDay` is rejected;
omitted basis defaults to as-fed with `QUANTITY_BASIS_NOT_DECLARED`. Missing
request-basis DM is warning-only for as-fed; explicit `kgDMPerDay` is rejected
with `UNSUPPORTED_QUANTITY_BASIS`. A DM-basis feed nutrient is
rejected (`MISSING_DM_FOR_NORMALIZATION` or `NORMALIZATION_BASIS_CONFLICT`)
rather than converted. CP percent → g/kg as-fed via `@vetwo/units` with no
hard-coded factor. No rounding/clamping. Output deeply frozen, independent of
input nested references, deterministic, no new ids or timestamps.

**Verification:** core `check-types` clean for `calc/formulation`,
`test:types` clean, formulation suite 559/559, targeted formulation DTS build
succeeds (~71 KB declarations), workflow:audit PASS (0/0/0),
data:check/data:validate PASS, `git diff --check` clean, Prettier clean on
changed/new files. Pre-existing out-of-scope unchanged.

**Next phase:** Phases 05–09 are implemented and documented (validation,
as-fed normalization, coefficient generation, decision variables, and DFI
constraint construction); Phase 10 is complete; Phase 11 remains BLOCKED on Q7
(objective policy).

## Formulation Engine — Phase 07 (2026-12-26)

**Status:** COMPLETE (implementation + tests + documentation).

Generates per-feed CP (`g/kg` as-fed) and DE (`Mcal/kg` as-fed) coefficients from
the Phase 06 normalized input in `calc/formulation/coefficients/` (no new package,
no solver, no objective/unit conversion/DM conversion/rounding/clamping). One
coefficient pair per selected feed in normalized order; explicit zeros preserved;
source normalized values/units/bases preserved; metadata counts fixed. Reuses
Phase 05/06 error codes; no new codes. 14 new tests in
`test/formulation/coefficients/coefficients.test.ts`; full formulation suite
573/573 (38 files) at the time. The phase barrel exports the generator and types;
the main `calc/formulation/index.ts` re-exports the Phase 07 types, and the
generator is imported directly by the pipeline/tests.

**Real-data verification:** 500 kg `adult_average` with alfalfa + oats +
limestone → 3 records / 6 coefficients; alfalfa CP `180 g/kg`, DE `2.24 Mcal/kg`,
limestone `0/0`; a 12%-DM alfalfa request still yields `180 g/kg`.

**Verification:** targeted 14/14; full formulation 573/573 (38 files); typecheck
clean for formulation (only pre-existing legacy missing-module errors); targeted
DTS build succeeds; Prettier clean; `git diff --check` clean; workflow audit
PASS (0/0/0); data:check/data:validate PASS.

**Limitations:** The main formulation barrel does not re-export
`generateNutrientCoefficients`; a top-level re-export is a one-line follow-up if
the function must be public through `./formulation`. No solver/objective metadata.
Q7 remains pending.

**Next phase:** Phase 08 consumes the coefficient result and creates one
continuous `feedQty:<selectedItemId>` variable per selected feed.

## Formulation Engine — Phase 08 (2026-12-26)

**Status:** COMPLETE (implementation + tests + documentation).

Creates one continuous, non-negative feed-quantity variable per selected feed
from the Phase 07 coefficient result in
`calc/formulation/decisionVariables/` (no new package, no solver, no objective,
no variable-bound mutation). Variables are `kg/day` as-fed, lower `0`, upper
explicitly unbounded (`null`), with `coefficientSelectedItemId`; no DFI bound
copying; no solver metadata. 15 new tests in
`test/formulation/decisionVariables/decisionVariables.test.ts`; full formulation
suite 588/588 (39 files) at the time. The phase barrel exports the generator and
types; the main barrel exports both.

**Real-data verification:** 500 kg `adult_average` with 3 selected feeds →
3 variables `feedQty:item-0..2`, all lower `0` / upper `null`, metadata
`variableCount: 3`, `unboundedUpperCount: 3`; reordering preserves the ID set;
same display names do not merge; DFI bounds are not copied.

**Verification:** targeted 15/15; full formulation 588/588 (39 files); typecheck
clean for formulation (only pre-existing legacy missing-module errors); targeted
DTS build succeeds; Prettier clean; `git diff --check` clean; workflow audit
PASS (0/0/0); data:check/data:validate PASS.

**Limitations:** Variables remain explicitly unbounded; no upper bounds are
inferred from DFI/requirements. Phase 12 pre-solve validation is implemented for
assembled models (infeasibility-only proofs and objective boundedness analysis),
but solver execution/global feasibility proof is not. No solver
matrices/objective coefficients/solution values. Q7 remains pending.

**Next phase:** Phase 09 builds one aggregate `dfi-total` / `daily-feed-intake`
constraint from these variables and the normalized DFI bounds.

## Formulation Engine — Phase 09 (2026-12-26)

**Status:** COMPLETE (implementation + tests + documentation).

Builds one aggregate `dfi-total` / `daily-feed-intake` constraint from the Phase
08 variables and normalized DFI bounds in
`calc/formulation/dfiConstraint/` (no new package, no solver, no objective, no
DM conversion, no variable-bound mutation). One coefficient-1 term per variable
in deterministic order; DFI bounds copied exactly; variable bounds remain
`0`/`null`; no solver metadata. Reuses Phase 03/05/06 error codes, including
`DFI_LOWER_GT_UPPER`; no new codes. 21 new tests in
`test/formulation/dfiConstraint/dfiConstraint.test.ts`; full formulation suite
609/609 (40 files) at the time. The phase barrel exports the builder and types;
the main barrel exports both.

**Real-data verification:** 500 kg `adult_average` DFI `1.5–2 %` → `7.5–10 kg/day`
as-fed; constraint `dfi-total` with lower `7.5`, upper `10`, 3 coefficient-1
terms; variable bounds remain `0`/`null`; DFI bounds are not copied.

**Verification:** targeted 21/21; full formulation 609/609 (40 files); typecheck
clean for formulation (only pre-existing legacy missing-module errors); targeted
DTS build succeeds; Prettier clean; `git diff --check` clean; workflow audit
PASS (0/0/0); data:check/data:validate PASS.

**Limitations:** Structural aggregate only; no global feasibility, optimality, or
solver execution. No changes to CP/DE constraints or the model. Q7 remains
pending.

**Next phase:** Phase 10 builds CP/DE daily-total constraints and leaves this DFI
constraint unchanged.

## Formulation Engine — Phase 10 (2026-12-26)

**Status:** COMPLETE (implementation + tests + documentation).

Adds solver-independent CP (`g/day`) and DE (`Mcal/day`) daily-total nutrient
constraints inside `packages/core/calc/formulation/nutrientConstraints/` from the
Phase 06 normalized input, Phase 07 coefficients, and Phase 08 variables. No solver,
objective, DFI/variable-bound mutation, DM conversion, or legacy path.

**Implemented:** `nutrientConstraints/types.ts`, `bounds.ts`, `builder.ts`,
`index.ts`; exports from `calc/formulation/index.ts` and the `"./formulation"`
subpath; 12 new blocking error codes in `errors.ts` and
`validation/diagnostics.ts`; tests in `test/formulation/nutrientConstraints/` (7
files, 81 tests), including real 500 kg pipeline, synthetic math, requirement
semantics, identity/mapping, units/bases, numeric/immutability, public API/
boundaries, and full integration through Phase 09 DFI.

**Behavior contracts:** canonical basis is `kgAsFedPerDay`; variables are
`kg/day as-fed`; coefficients are `g/kg` or `Mcal/kg` as-fed; expressions are
`g/day` or `Mcal/day`. `minimum` → `[value, null]`; `maximum` →
`[null, value]`. `range`, `target`, equality-like, and unknown semantics are
rejected because `Requirement<number>` has one value and no bound pair. CP must be
`g/day`; DE must be `Mcal/day`; concentration units/non-daily time bases are
rejected. Association is by `selectedItemId`, never array position; counts/ID sets
are cross-checked; duplicate/missing IDs, ghost coefficients, and mismatched
`sourceFeedId` are fatal. One dense term per variable, including explicit zeros,
in deterministic order. Missing values are never zero-filled; zero
coefficients/bounds are valid. Aggregate atomicity: `ok: true` only when both
constraints are valid and no blocking diagnostics exist; otherwise
`constraints: null` and all diagnostics. IDs are `cp-daily-total` and
`de-daily-total`; no solver/objective metadata.

**Real-data verification:** 500 kg `adult_average` with alfalfa + oats reaches
complete through validation, normalization, coefficients, variables, Phase 09 DFI
(`7.5–10 kg/day`), and Phase 10 (CP `630 g/day`, DE `16.7 Mcal/day`). A
concentration-unit DE requirement blocks upstream (Phase 03 partial, then Phase 06
`UNRESOLVED_DE_REQUIREMENT`) and is not converted.

**Verification:** targeted 81/81; full formulation 690/690 (47 files); full core
1754 passed with 5 pre-existing legacy suite failures from pre-existing
working-tree deletions; typecheck clean for formulation/Phase 10 (only pre-existing
legacy missing-module errors); targeted formulation build succeeds (256.01 KB ESM /
84.44 KB declarations); full package build exits 1 only at pre-existing missing
legacy modules, unrelated. Prettier clean on Phase 10 files; `git diff --check`
clean; workflow audit PASS (0/0/0); `data:check`/`data:validate` PASS.

**Next phase:** Phase 11 — structural model assembly is implemented and tested,
but the phase is BLOCKED on Q7 for an executable objective. Phase 12 pre-solve
validation and Phase 13 adapter/contract/real-backend integration are COMPLETE
for their scopes. Stop after Phase 13; no Phase 14/15. Complete Phase 11 only
after an explicit feasibility approval or approved cost contract/source.

## Formulation Engine — Phase 11 (2026-12-26)

**Status: BLOCKED on Q7 (objective policy).** Structural solver-independent model
assembly is implemented and tested; the phase is not COMPLETE because no executable
objective policy is approved and no cost/price/currency contract exists.

**Implemented:** `calc/formulation/model/{types,objective,assembly,index}.ts`;
exports from `calc/formulation/index.ts` (no new public subpath); 19 new blocking
error codes; tests in `test/formulation/model/` (4 files, 41 tests). The assembler
accepts successful Phase 08–10 components, validates
identities/bounds/units/bases/dense coverage, resolves a fail-closed objective
(missing/undecided blocked; explicit feasibility-only zero objective allowed; cost
requires a contract), and returns a deep-cloned, deeply frozen model with fixed
`[DFI, CP, DE]` order and objective terms in variable order — or `model: null` with
all diagnostics. No solver, solver matrices, or solution values. Phase 12
pre-solve validation is implemented (infeasibility-only proofs and objective
boundedness analysis, no solver); it does not claim feasibility or optimality.

**Real-data evidence:** the 500 kg `adult_average` pipeline reaches complete through
Phase 10 (DFI `7.5–10 kg/day`, CP `630 g/day`, DE `16.7 Mcal/day`). With no
objective, assembly blocks with `MISSING_OBJECTIVE_POLICY` and no model; with a
test-only explicit feasibility approval it assembles a 3-variable/3-constraint
model. A test-only cost contract (`1/2/3` per TEST/kg) evaluates to `6` at
`(1,1,1)`. The 10/10 as-fed fixture (`4 + 6 kg/day`, CP `120/80 g/kg`,
DE `3/2 Mcal/kg`) evaluates to DFI `10`, CP `960 g/day`, DE `24 Mcal/day`; a
test-only `2/3` currency/kg cost evaluates to `26`. Test fixtures, not
recommendations.

**Verification:** targeted 41/41; full formulation 731/731 (51 files); full core
1795 passed with 5 pre-existing legacy test-file failures from pre-existing
working-tree deletions; typecheck clean for formulation/Phase 11 (only pre-existing
legacy missing-module errors); targeted formulation build succeeds (424.44 KB ESM /
90.14 KB declarations); Prettier clean; `git diff --check` clean; workflow audit
PASS (0/0/0); `data:check`/`data:validate` PASS.

**Limitations:** Q7/D6 undecided; no production cost/price/currency contract;
`MISSING_PRICE_CONVERSION`/`UNSUPPORTED_OBJECTIVE_TYPE` registered but not emitted
by the current fail-closed path; Phase 11 itself has no solver, solution values,
or optimality claim. Phase 12 pre-solve validation is COMPLETE (infeasibility-only
proofs and objective boundedness analysis, no solver) and does not claim
feasibility or optimality. Phase 13 later adds a solver adapter/result contract
for validated/test-only models; it does not make Phase 11 executable for a
production default objective.

**Next phase:** Phase 12 is COMPLETE; Phase 13 is COMPLETE for adapter/contract/
real-backend integration. Production default execution remains BLOCKED on Q7/D6.
Stop after Phase 13; no Phase 14/15. Phase 11 remains BLOCKED on Q7/D6; complete
it only after an explicit objective decision, passing gates, and documentation
synchronization. The Phases 05–09 documentation gap is closed by the five new
reports.

**Documentation gap:** Phases 05–09 now have reports
(`phase-05-request-validation.md`, `phase-06-as-fed-normalization.md`,
`phase-07-nutrient-coefficient-generation.md`,
`phase-08-decision-variables.md`, `phase-09-dfi-constraint.md`); this gap is
closed. Phase 10/11 reports no longer leave it open.

## Formulation Engine — Phase 12 (2026-12-26)

**Status:** COMPLETE (implementation + tests + documentation).

Adds solver-independent pre-solve validation over the Phase 11
`FormulationModel` in `calc/formulation/model/validation/` (no new package, no
solver, no solution values). Public API: `validateFormulationModel(model)` exported
from `calc/formulation/model/validation`, `model/index.ts`, and
`calc/formulation/index.ts` through the existing `"./formulation"` subpath. It
validates the Phase 11 structural contract, tightens upper bounds with exact
rational arithmetic, proves infeasibility only from an exact contradiction, and
reports objective boundedness (`bounded`/`unbounded`/`unknown`) with
side/direction-specific boundedness. `MODEL_INFEASIBLE_PROVEN` is blocking and
added to `BLOCKING_CODES`; `OBJECTIVE_UNBOUNDED` is a warning. Unknown feasibility
remains success; `valid` is structural only, while `ok` also requires no proven
infeasibility. Input is not mutated/frozen; success returns the same model
reference; failure returns `model: null`. No new IDs/timestamps/solver metadata or
solution values.

**Implemented:** `model/validation/{types,rational,analysis,validate,index}.ts`;
`FormulationErrorEntry` extended with optional model/variable/constraint/objective
IDs and expected/actual/unit/basis fields; `BLOCKING_CODES`/dedupe key updated;
23 new tests across 3 files in `test/formulation/model-validation/` (structural,
analysis, and real-data integration). Exports are additive through the existing
`"./formulation"` subpath; no new public subpath.

**Real-data evidence:** the real 500 kg `adult_average` feasibility-only and test
cost models validate `ok: true` with `feasibility: "unknown"`, bounded objectives
via the finite DFI upper, and zero blocking entries. A synthetic DFI `0–2` /
CP `500` model proves `MODEL_INFEASIBLE_PROVEN` and returns `model: null`. A
synthetic `0.3` boundary model remains `unknown` and valid, demonstrating exact
rational boundary handling. No solver/solution/matrix fields are exposed.

**Verification:** targeted 23/23; full formulation 754/754 (54 files); full core
1818 passed with 5 pre-existing legacy suite failures from pre-existing
working-tree deletions; typecheck only pre-existing legacy missing-module errors
(no new `calc/formulation` errors); targeted formulation build succeeds
(485.89 KB ESM / 93.33 KB declarations, ESM+CJS+DTS); workflow audit PASS
(0/0/0); `data:check` PASS; Prettier clean; `git diff --check` clean.

**Limitations:** no solver, matrices, solution values, optimality claims, or
feasibility proof (infeasibility only); bound tightening is conservative and can
leave feasibility `unknown`; objective unboundedness is non-blocking; no DM
conversion, rounding, clamping, or zero-filling. Bazel was not rerun for this
increment; new files are covered by existing globs and the full Vitest suite passes,
with the same pre-existing legacy test failures.

**Next phase:** Phase 13 is COMPLETE for the HiGHS adapter/result contract and
real-backend integration; production default execution remains BLOCKED on Q7/D6.
Stop after Phase 13; no Phase 14/15. Phase 11 remains BLOCKED on Q7/D6; complete
it only after an explicit objective decision, passing gates, and documentation
synchronization.

## Formulation Engine — Phase 13 (2026-12-26)

**Status:** COMPLETE for the adapter, result contract, translation/execution/
verification, real HiGHS integration, and tests/documentation. Production
default execution remains BLOCKED on Q7/D6; Phase 11 remains BLOCKED for an
executable production objective; Phase 14 is complete for
reconstruction/verification; Phase 15 is complete for its scope; Phase 16 is
complete for verification-only end-to-end verification.

Adds `calc/formulation/solver/{types,translator,highsBackend,verification,solve,index}.ts`
and public exports through the existing `"./formulation"` subpath. It enforces
the Phase 12 gate on a frozen snapshot, translates to neutral/HiGHS input, runs
the persistent HiGHS backend, maps statuses, extracts/verifies a primal, separates
`candidate` from `accepted`, and returns deeply frozen diagnostic results. It
adds 7 solver error codes (`SOLVER_INVALID_OPTIONS`,
`SOLVER_GATE_NOT_READY`, `SOLVER_TRANSLATION_FAILED`,
`SOLVER_BACKEND_UNAVAILABLE`, `SOLVER_RESULT_MALFORMED`,
`SOLVER_VERIFICATION_FAILED`, `SOLVER_STATUS_UNSUPPORTED`); the latter two are
registered/reserved but not emitted by the current path. It updates the existing
`highs` range from `^1.14.2` to `^1.16.1` (no new dependency). 41 new tests
across 4 files in `test/formulation/solver/`; real 500 kg feasibility and a
test-only cost optimum (`8` at `(8,0)`, deterministic) are covered.

**Verification:** targeted 41/41; full formulation 795/795 (58 files); full core
1859 passed with the same 5 pre-existing legacy suite failures from pre-existing
working-tree deletions; typecheck/test:types only pre-existing legacy
missing-module errors; targeted formulation build succeeds (515.53 KB ESM /
519.84 KB CJS / 98.61 KB declarations, ESM+CJS+DTS); circular check PASS
(116 files, 12 pre-existing warnings); workflow audit PASS (0/0/0);
`data:check` PASS; Prettier clean; `git diff --check` clean. Bazel build PASS;
Bazel test runs the full suite with 1859 passes and only the same 5 pre-existing
legacy suite failures; new files are covered by existing globs.

**Limitations:** Phase 13 itself performs no solution reconstruction/feed
quantities/nutrient totals/presentation; Phase 14 separately implements
reconstruction/verification for its scope, Phase 15 adds the shared presentation
model, and Phase 16 adds verification-only end-to-end coverage. No Phase 14/15/16
behavior is part of Phase 13 itself; no production default objective/execution
until Q7/D6; alternate optima not asserted by quantity; no DM
conversion/rounding/clamping/zero-filling; no solver metadata in the model; no
feasibility/optimality proof beyond the verified optimal result and Phase 12
infeasibility-only analysis.

**Next phase:** Current cumulative status: Phase 14 is complete for
solver-independent reconstruction/verification; Phase 15 is complete for its
scope; Phase 16 is complete for verification-only end-to-end verification.
Phase 11 remains BLOCKED on Q7/D6; production default execution requires that
decision plus a separate plan. The Phase 12 report's "stop after Phase 12" is
superseded for Phase 13's scope; Phase 12 behavior is unchanged.

## Formulation Engine — Phase 14 (2026-12-26)

**Status:** COMPLETE for the solver-independent reconstruction scope (implementation, tests, documentation, and targeted/full verification below). Phase 11 remains BLOCKED on Q7/D6 for an executable production objective; production default execution remains blocked. Phase 14 is complete; Phase 15 is complete for its scope; Phase 16 is complete for verification-only end-to-end verification.

**Implemented:** `packages/core/calc/formulation/resultReconstruction/{types,canonical,mapping,quantities,objective,verification,reconstruct,index}.ts`; public exports through the existing `"./formulation"` subpath. Adds `computeModelFingerprint` and `reconstructSolverResult`, an explicit numerical verification policy (no defaults), as-fed/DM output, model-derived CP/DE contributions, feasibility/cost objective reconstruction, independent bounds/constraint/objective/total/DM verification, canonical content fingerprints, atomic frozen results, and 7 new fatal/error codes registered in `BLOCKING_CODES`. No new dependency, solver rerun, objective decision, DM-basis solver model, presentation, or Phase 11/12/13 contract change.

**Behavior contracts:** acceptance requires verified model identity, an eligible accepted optimal result, a valid explicit policy (or explicit tolerance reuse), and passing all checks. Failure results have `ingredients: null`/`totals: null`; no partial rows/zero-fill. Missing/unusable DM is explicit `Missing` for as-fed output and inconclusive for DM output, never defaulted. CP/DE contributions use model constraint coefficients; DFI uses original model expression/bounds; cost only for explicit cost objectives. Canonical model remains as-fed-only. Results are deeply frozen/deterministic and do not mutate inputs.

**Real-data/synthetic evidence:** real 500 kg `adult_average` feasibility values `[6,2,1]` reconstruct to DFI `9`, CP `1316 g/day`, DE `19.14 Mcal/day`, as-fed total `9 kg/day` (test-selected feasible point, not uniqueness); missing DM is explicit `Missing` for as-fed and inconclusive for DM; a real alfalfa/oats two-feed DM fixture succeeds; test-only cost `8` at `(8,0)` reconstructs exactly; corrupted primals/objectives, wrong fingerprints/models, duplicate/incomplete structures, and missing policies are rejected/inconclusive without partial totals. Source limestone DM `0` makes real 500 kg DM output inconclusive rather than defaulted.

**Verification:** 34 new tests across 7 files; full formulation 846/846 (67 files); full core 1893 passed with the same 5 pre-existing legacy suite failures from pre-existing working-tree deletions; new-file typecheck/test:types clean; targeted formulation build succeeds (ESM 577.72 KB / CJS 582.22 KB / DTS 106.77 KB, ESM+CJS+DTS); workflow audit PASS (0/0/0); `data:check`/`data:validate` PASS; Prettier clean; `git diff --check` clean. Bazel //packages/core:vitest PASS for build and runs 1893/1893 tests across 91 files; the target exits 1 only for the same 5 pre-existing legacy missing-module suites (`calc/speciesData`, legacy `calc/engine`, `calc/solver`, `calc/validation/business-input`, and their feed/pipeline entry points).

**Limitations:** no solver rerun/solver metadata/Phase 16; no production default objective/execution until Q7/D6; no optimality claim beyond the verified optimal result; canonical model is as-fed-only; DM solver models out of scope; no rounding/clamping/zero-filling/partial totals; source limestone DM `0` blocks real 500 kg DM output rather than being defaulted.

**Next phase:** Phase 15 — shared presentation model (COMPLETE for its scope), then Phase 16 — verification-only end-to-end verification (COMPLETE). Phase 11 remains BLOCKED on Q7/D6; complete it only after an explicit objective decision, passing gates, and documentation synchronization. Phase 14 and Phase 16 do not choose/default a production objective.

## Formulation Engine — Phase 15 (2026-12-26)

**Status:** COMPLETE for the shared deterministic presentation model, lightweight consumer demonstrations, and documentation. Phase 16 is complete for verification-only end-to-end verification. Phase 11 remains BLOCKED on Q7/D6 for an executable production objective; production default execution remains blocked.

**Implemented:** `packages/core/calc/formulation/presentation/{types,formatting,presentation,index}.ts`; public exports through the existing `"./formulation"` subpath. Adds `buildFormulationPresentation(outcome, options?)` returning a discriminated `FormulationPresentation`: accepted-only formulation with raw/display values, stable identities, totals/DFI/cost, constraint review, verification, diagnostics/warnings, and metadata; or a table-free failure with status, `FailureReason`, summary, solver outcome, optional verification/fingerprint/related constraint IDs, and diagnostics/warnings. Options make locale, rounding, currency display, unavailable text, zero-row/identifier/diagnostic/constraint/objective visibility, verification-status display, and residual display explicit. No new package/subpath/runtime dependency, solver rerun, objective decision, model-field change, scientific calculation, or legacy code reuse.

**Behavior contracts:** accepted presentations use canonical Phase 14 values/totals; display rounding never changes raw values or acceptance. Zero-quantity rows are preserved by default and may be hidden for display without changing totals. Missing values remain explicit (`Missing`/null/unavailable) with no defaults/zero-fill/substitution. Feasibility-only objectives are not labeled least-cost and do not show a cost total; cost appears only for explicit cost objectives. Constraint review uses the supplied original model when available; otherwise DFI/CP/DE are derived and CP/DE bounds/policies are explicitly unavailable. Failure presentation distinguishes invalid input, policy violation, non-eligible results, missing verification, infeasible, unbounded, infeasible-or-unbounded, timeout/limit, interruption, solver/backend error, malformed payload, model mismatch, reconstruction rejection, numerical verification failure, missing numerical policy, and inconclusive/unsupported outcomes. It has no ingredient/total tables and does not claim infeasibility or a responsible constraint without evidence. The builder is pure/deterministic, does not mutate inputs, and supports CLI/web/PDF adapters.

**Evidence:** real 500 kg `adult_average` feasibility `[6,2,1]` presents DFI `9`, CP `1316 g/day`, DE `19.14 Mcal/day`, as-fed total `9 kg/day`, constraints DFI/CP/DE verified, missing DM/cost explicit; least-cost test-only cost `13` presents `6/4/3` cost contributions and total `13`; synthetic two-feed zero-quantity `[8,0]` preserves the zero row and totals `8`; missing DM/cost and all major failure classes have no ingredient/total tables; plain-text/HTML consumers share the same model and keep failure output table-free. Source limestone DM `0`/missing DM remains explicit for as-fed output rather than defaulted.

**Verification:** 17 new presentation tests across 2 files; Phase 14 targeted 34/34; full formulation 846/846 (67 files); workflow audit PASS (0/0/0); `data:check` PASS; Prettier clean on new files; no new presentation typecheck/test:types errors. Full package build remains blocked only by pre-existing missing legacy modules; full core Vitest has the same pre-existing legacy missing-module suites and was not run to a clean full-suite summary in this increment.

**Limitations:** Phase 15 itself does not implement Phase 16 end-to-end CLI/web/PDF rendering or a new design system; Phase 16 adds verification-only tests for the existing presentation and full real-engine chain. No production default objective/execution; no production cost/price/currency contract; constraint metadata without an original model is explicitly partial for CP/DE bounds/policies; no solver metadata/generated IDs/timestamps/solver rerun/nutrient recalculation.

**Next phase:** Phase 16 — verification-only end-to-end verification (COMPLETE). Phase 11 remains BLOCKED on Q7/D6; complete it only after an explicit objective decision, passing gates, and documentation synchronization. Phase 15 does not choose/default a production objective.

## Formulation Engine — Phase 16 (2026-12-26)

**Status:** COMPLETE — GO for verification-only. The new formulation engine's real pipeline was verified from request assembly through presentation using real stage functions, synthetic hand-calculated fixtures, the real 500 kg horse scenario with real HiGHS, negative/infeasible/corrupted cases, DM/as-fed boundary behavior, presentation consistency, and legacy isolation. Phase 11 remains BLOCKED on Q7/D6 for an executable production objective; production default execution remains blocked. No production source, formula, data, public API, or scientific calculation was changed in Phase 16.

**Implemented:** `packages/core/test/formulation/e2e/` with `e2e-helpers.ts`, `synthetic-optimum.test.ts`, `dfi-boundaries.test.ts`, `real-horse.test.ts`, `units-bases.test.ts`, `negative-infeasible.test.ts`, `presentation-consistency.test.ts`, and `legacy-isolation.test.ts`. The helper chains the real request assembly, validation, normalization, coefficients, decision variables, DFI/CP/DE constraints, model assembly, pre-solve validation, real HiGHS/fake backend solving, reconstruction, and presentation. `docs/engine/phases/phase-16-end-to-end-verification.md` is the standalone report.

**Evidence:** synthetic unique optimum A6/B4 with CP 1400, DE 24, DFI 10, test-only cost 14; CP-limited and DE-limited 6/4 solutions with the expected binding residual and slack; multiple-optima case does not assert a split; DFI lower/upper boundaries at 4/10 with residuals ≈ 0; real 500 kg `adult_average` feasibility solve with 3 variables/3 constraints, DFI 7.5–10, CP ≥ 630, DE ≥ 16.7, all constraints verified, independent CP/DE recomputation, missing cost/DM explicit, feasibility-only objective correctly not least-cost. Missing DM still solves for as-fed; explicit `kgDMPerDay` rejects `UNSUPPORTED_QUANTITY_BASIS`; DM-basis feed rejects `NORMALIZATION_BASIS_CONFLICT`; 80% DM fixture arithmetic is checked without claiming engine DM conversion. Negative cases cover proven infeasibility, controlled infeasible backend, corrupted results (negative/NaN/Inf/missing variable/constraint/objective), timeout/unbounded, duplicate IDs, missing CP observations, failed adapter, malformed models, empty selection, unresolved classification, unsupported units/species, and invalid status (`UPSTREAM_STATUS_FAILURE`). Presentation tests independently reconcile rows/totals/objective/constraints, separate raw/display rounding, and preserve/hide zero rows. Legacy isolation uses runtime mocks and a transitive TypeScript dependency-graph BFS (madge-compatible) with forbidden legacy patterns plus a smoke solve.

**Verification:** `test/formulation/e2e` 7 files / 27 tests PASS; full formulation 74 files / 873 tests PASS; full core `vitest run` 100/105 files and 1937/1937 tests pass with 5 pre-existing legacy missing-module suites failing to load; `workflow:audit` PASS 0/0/0; `data:check`/`data:validate` PASS; Prettier clean on E2E files; targeted formulation build succeeds. Full core typecheck/test:types and full package build still exit with only pre-existing legacy missing-module errors; full build is blocked by the same pre-existing deletions. `git diff --check` has only a pre-existing `styles/globals.css` blank-line-at-EOF issue. Bazel build PASS; Bazel test 100/105 files and 1937/1937 tests pass with the same 5 pre-existing legacy missing-module suites; targeted formulation build ESM `604.07 KB` / CJS `608.71 KB` / DTS `114.98 KB`.

**Limitations:** no production objective/execution; Q7/D6 remains pending; no production CLI/web/PDF renderer; no DM conversion (as-fed canonical, explicit DM basis rejected, missing DM not defaulted); no Phase 11 completion; full core/build clean summaries are blocked by pre-existing legacy missing modules. No commit/stage/push/merge/reset/stash.

## Formulation Table Web Integration — Task 01 (2026-12-27)

**Status:** COMPLETE (audit only; no implementation).

Audited `/Horse/formulation/start` and defined the web-to-engine integration contract without modifying scientific calculations, data, APIs, dependencies, or build/test configuration.

Audit report: `docs/engine/formulation-table-web-integration/task-01-audit.md`.

Key findings:

- The Horse route validates animal status, parameters, and feed eligibility, then stops; it does not call the formulation engine.
- The Horse engine is verified through presentation, but no public orchestrator exists.
- Horse status IDs are canonical; display labels are presentation-only.
- Web feed IDs must be mapped to core classification source identities before integration.
- Draft feed amounts are not engine inputs; solver quantities are outputs.
- Least-cost execution remains blocked on Q7/D6. Feasibility-only execution is the verified production-safe path.

## Formulation Table Web Integration — Task 01B (2026-12-27)

**Status:** DECIDED — FEASIBILITY-ONLY FOR THE FIRST EXECUTABLE INTEGRATION; LEAST-COST DEFERRED.

User decision 2026-12-27: use feasibility-only for the first executable Horse formulation integration; least-cost is deferred. The implementation uses an explicit zero-term minimize approval with the source `User decision 2026-12-27: feasibility-only for the first executable Horse formulation integration; least-cost deferred.`; it does not implement cost/price/currency.

Report: `docs/engine/formulation-table-web-integration/task-01b-report.md`.

## Formulation Table Web Integration — Task 02 (2026-12-27)

**Status:** COMPLETE (implementation, tests, build, and runtime verification).

Implemented the server-side feasibility-only Horse adapter without changing engine science:

- `packages/core/calc/formulation/formulationPipeline.ts`: `runFormulationPipeline` chains the verified Phase 03–16 stages, ensures the built-in Horse resolver registration, uses explicit `1e-9` reconstruction tolerances and a 30s server-side solver limit, and returns a discriminated result or presentation. It imports `generateNutrientCoefficients` from the internal phase barrel, correcting the Task 01 inventory.
- `app/actions/formulation.ts`: `"use server"` `formulateHorse` validates transport, supplies the feasibility approval, generates a request UUID, and returns serializable data.
- `components/ValidatedFormulationBuilder.tsx` / `components/SpeciesFormulationStartPage.tsx`: feed IDs only (no amounts), duplicate-ID rejection, weight/season/required parameters, expected status comparison, feasibility-only submit label, and `FormulationResultPanel`.
- `components/FormulationResultPanel.tsx`: success/failure rendering with totals, DFI, constraints, verification, warnings/diagnostics, and no tables on failure.
- `next.config.ts`: `serverExternalPackages` for `highs` and `@vetwo/feed-core/formulation` so the Node runtime loads the HiGHS native addon instead of bundling it.
- `packages/core/dist/formulation/`: rebuilt with the registration fix. The initial runtime failure (`UNREGISTERED_SPECIES`) was caused by the built formulation entry dropping the resolver registration under `sideEffects: false`; explicit `ensureHorseResolverRegistration()` in the pipeline fixes it. The temporary build config was removed.

Verification: core `check-types`/`test:types` clean; full formulation suite 75 files / 880 tests PASS; targeted formulation build succeeds (ESM 686.49 KB / DTS 117.32 KB); `next build` PASS; web lint 0 errors (25 pre-existing warnings); Prettier clean; `workflow:audit` PASS (0/0/0); `data:check`/`data:validate` PASS. Playwright on dev (`localhost:3000`) and production (`localhost:3003`) accepts 500 kg `adult_average` + alfalfa/oats: DFI `7.5 kg/day`, CP `738.6521739130434 g/day`, DE `16.7 Mcal/day`, verified optimal; infeasible Oystershell-only returns `MODEL_INFEASIBLE_PROVEN` with no reconstruction; duplicate feed, missing weight, and missing season show clear client failures; a contradictory worker/maintenance input returns a clean upstream status failure. The status/parameter mismatch gate is covered by the core pipeline test; the UI resolver rejects some contradictory worker/maintenance combinations before the mismatch gate.

**Limitations:** least-cost/cost/price/currency remains deferred and unapproved; no DM conversion or missing-value defaults; no non-Horse wiring; solver remains server-side/Node-only; full core build is still blocked by pre-existing missing legacy modules; root typecheck has pre-existing errors; 33 pre-existing `format:check` files remain. No commit/stage/push/merge/reset/stash; the pre-existing dirty tree was preserved. Build output `packages/core/dist/formulation/` is untracked generated output.

Dedicated horse-input section (builds on the same `ValidatedFormulationBuilder`): canonical status selector from `getStatusOptions('horse')` (`data/horse/display-names.json`), status-specific required/optional/conditional fields derived from `buildHorseStatusInputRequirements`, field-level validation via pure `validateInputs`/`buildEngineParameters` in `lib/validation.ts` (empty input preserved, never coerced to zero, no stale hidden values), typed payload contract for Task 03, and no legacy/solver imports in the client. Tests: `packages/core/test/business-input-validation-horse-requirements.test.ts` (19/19) and `lib/horse-input.test.ts` (included in `pnpm web:unit`, 27/27).

Report: `docs/engine/formulation-table-web-integration/task-02-implementation-report.md` (server pipeline) and `task-02-report.md` (horse inputs).

## Formulation Table Web Integration — Tasks 03–07 (2026-12-27)

**Status:** COMPLETE (Horse formulation table UI, engine-backed execution, failure states, and full verification).

Implemented per `docs/Phase-ui.md`, preserving the approved feasibility-only objective (least-cost/cost remains deferred):

- Feed selection (`lib/formulation.ts`, `lib/formulation-web.ts`, `components/ValidatedFormulationBuilder.tsx`): canonical feed options with display names, IDs, types, CP/DE/DM values/units/bases; explicit missing-analysis and non-convertible DM notices; search by name/ID/type; add/remove; duplicate rejection; draft list; no draft amounts sent; per-feed limits explicitly not applied (not in engine contract). Pure feed-selection helpers (`addFeedToDraft`, `removeFeedFromDraft`, `isFeedAlreadySelected`) extracted to `lib/validation.ts` with dedicated unit tests in `lib/feed-selection.test.ts` (18 tests).
- Server execution: `app/actions/formulation.ts` → `runFormulationPipeline`; duplicate-submit guard, loading state, structured serializable success/failure; no legacy imports.
- Ration table (`components/FormulationResultPanel.tsx`): presentation-model-only ingredient rows, totals, DFI/CP/DE constraint review, objective/verification metadata, explicit missing DM/cost; no nutrient math in React; zero rows preserved; stale-result marker (`buildFormulationInputKey`) when inputs change.
- Failure UX: table-free panels distinguishing constraint conflict (`No feasible formulation found`), solver failure (`Solver failed`), unverified reconstruction, status/feed/normalization/input failures, missing analysis (feed + nutrient identified), and unit/basis mismatch; selections preserved for retry. Failure classification/notices live in `lib/formulation-web.ts`.
- Tests: `e2e/horse-formulation.spec.ts` (5 Playwright tests: real engine/table arithmetic, stale/refresh, local validation + infeasible conflict + preserved-selection retry, mobile/keyboard/dark-mode no-overflow, feed search/duplicate/zero-DM notices); `lib/formulation-web.test.ts` (6 unit tests via `pnpm web:unit`); `lib/feed-selection.test.ts` (18 unit tests via `pnpm web:unit`); `packages/core/test/formulation/pipeline/web-pipeline.test.ts` (10 tests, including hand-calculated `6/2/1 → DFI 9, CP 1316 g/day, DE 19.14 Mcal/day` via test-only backend, canonical-coefficient check, status/input/feed/approval failures, infeasible vs solver-failure separation); `web-isolation.test.ts` (approved core subpaths/no legacy imports/no independent result math).
- Verification: core `check-types`/`test:types` PASS; formulation 76 files / 883 tests PASS; `web:unit` — 3 files / 45 tests PASS; web lint 0 errors (25 pre-existing warnings); `web:build` PASS; changed app/lib/e2e tsc clean; Playwright horse spec 5/5 PASS and full suite re-verified; `data:generate`/`data:check`/`data:validate` PASS; `workflow:audit` PASS (0/0/0); Prettier clean on changed files.

Report: `docs/engine/formulation-table-web-integration/task-03-07-report.md`.

## Formulation Table Web Integration — Task 06 (2026-12-27)

**Status:** COMPLETE (failure recovery and stale-result UX hardening).

Hardened the Horse formulation flow at `/Horse/formulation/start` so users always distinguish a current result, a stale previous result, a pending calculation, and a failed attempt. No scientific calculations, formulas, solver objectives, tolerances, or Q7/D6 decisions changed; feasibility-only remains approved, least-cost/cost deferred.

- `components/ValidatedFormulationBuilder.tsx`: failure no longer overwrites the last successful result (`result`/`resultInputKey` untouched on `ok: false`); `lastAttemptFailed` tracks the latest attempt; pending feedback ("Calculating your formulation…") shown during `submitting`; duplicate-submit guard (`submittingRef.current` + `RequestCounter`/`isCurrent`) takes effect synchronously before the await; late responses discarded; stale warning preserved across failed retries; failure notice separates "this attempt failed" from the previous result.
- `lib/formulation-web.ts`: added pure `isResultStale(resultInputKey, currentInputKey)` helper; only calculation-relevant inputs (status id, weight, season, parameters, feed IDs) affect staleness; UI-only state does not.
- `lib/formulation-web.test.ts`: added stale-result detection tests.

Failure categories use the structured Task 04 contract (`getFailureHeader`, `categorizeFailureDiagnostics`, missing-analysis / basis-mismatch callouts); no raw exception strings or solver logs parsed in the browser; no stack traces or internal paths exposed.

Report: `docs/engine/formulation-table-web-integration/task-06-report.md`.

Verification gates: `pnpm web:unit`, `pnpm --dir packages/core exec vitest run test/formulation`, `pnpm web:lint`, `pnpm web:build`, `pnpm exec tsc --noEmit`, Prettier, `git diff --check`, `pnpm data:check`/`data:validate`, `workflow:audit`; focused browser verification at `/Horse/formulation/start` (valid submit, stale warning, pending/duplicate guard, validation failure + recovery, infeasible handling). Test execution was blocked in this sandbox (pnpm/vitest/next restricted); record exact outcomes when run.

Report: `docs/engine/formulation-table-web-integration/task-06-report.md`.

## Formulation Table Web Integration — Task 07 (2026-12-29)

**Status:** COMPLETE (verification-only; no production source/formula/data/API changes).

Verification-only completion of the Horse formulation flow at `/Horse/formulation/start`. The existing suites already cover the independent oracle, real 500 kg scenario, negative/boundary cases, presentation consistency, legacy isolation, and browser E2E. Task 07 added `packages/core/test/formulation/e2e/independent-oracle.test.ts` (1 test, 6/4 feasibility-only oracle, hand-calculated CP 1400 g/day / DE 24 Mcal/day / DFI 10 kg) to close the independent-oracle gap; the oracle does not import engine contribution/reconstruction functions for expected values. No new formulation functionality was introduced in Task 07.

- Report: `docs/engine/formulation-table-web-integration/task-07-report.md`.
- Independent oracle: `web-pipeline.test.ts` hand-calculated 6/2/1 → DFI 9, CP 1316 g/day, DE 19.14 Mcal/day; synthetic 6/4 and boundary cases in `e2e/synthetic-optimum.test.ts`.
- Real case: 500 kg `adult_average`, summer, alfalfa + oats + limestone; DFI 7.5–10, CP ≥ 630, DE ≥ 16.7; verified by `web-pipeline.test.ts` and `e2e/real-horse.test.ts`.
- Negative tests: missing analysis, incompatible bases, conflicting constraints, status mismatch, invalid weight/season, unknown feed, missing approval, solver backend failure, reconstruction failure — `web-pipeline.test.ts` + `e2e/negative-infeasible.test.ts`.
- Legacy isolation: `web-isolation.test.ts` (scans `app/`, `components/`, `lib/`) + `e2e/legacy-isolation.test.ts` (transitive BFS + smoke solve).
- Browser E2E: `e2e/horse-formulation.spec.ts` (5 tests); full suite 54/54 per prior report.
- Limitations: manual browser acceptance pending; Q7/D6 unresolved (feasibility-only); full core build blocked by pre-existing missing legacy modules; root tsc pre-existing zod errors. Task 07 added `packages/core/test/formulation/e2e/independent-oracle.test.ts` (1 test, 6/4 feasibility-only oracle); gates re-executed: formulation 77 files / 884 tests PASS, `check-types` clean, `web:unit` 3 files / 50 tests PASS, `web:build` PASS, `web:lint` 0 errors, `workflow:audit` PASS (0/0/0), `data:check`/`data:validate` PASS, Bazel build+test PASS.

Verification gates carried from Task 03–07/Task 06 reports: formulation 76 files / 883 tests PASS; `web:unit` 3 files / 45 tests PASS; `web:build` PASS; `workflow:audit` PASS; `data:check`/`data:validate` PASS; Prettier clean; `git diff --check` clean.

## Formulation Hub & Species Studios (2026-12-29)

**Status:** COMPLETE (routing refactor + verification; no engine/data/scientific changes).

- `/formulation` is the species chooser; each species opens at `/formulation/<Species>/studio` (canonical casing, dynamic route resolves case-insensitively; unknown species `notFound()`).
- Old `/<Species>/formulation` and `/<Species>/formulation/start` routes are retired and permanently redirected to the studio; `/formulation/:species` redirects to `/formulation/:species/studio`.
- Horse remains the only engine-backed species; other species remain demo/no-feed-data workspaces. Feed parameters are shown in a collapsible "Feed parameters reference" section inside the studio.
- `components/ValidatedFormulationBuilder.tsx` renders structured failure panels for first-attempt failures while still preserving a prior successful result/stale marker on failed retries.
- Verification: `pnpm web:unit` 50/50, `pnpm web:lint` 0 errors (26 pre-existing warnings), `pnpm web:build` PASS, Playwright `e2e/species-navigation.spec.ts` + `e2e/horse-formulation.spec.ts` 60/60 PASS on production, Prettier clean.
- Report: `docs/engine/formulation-table-web-integration/task-08-formulation-hub-and-studio-routes.md`.

# shadcn/ui

> shadcn/ui is a collection of beautifully-designed, accessible components and a code distribution platform. It is built with TypeScript, Tailwind CSS, and Radix UI primitives. It supports multiple frameworks including Next.js, Vite, Remix, Astro, and more. Open Source. Open Code. AI-Ready. It also comes with a command-line tool to install and manage components and a registry system to publish and distribute code.

## Overview

- [Introduction](https://ui.shadcn.com/docs): Core principles—Open Code, Composition, Distribution, Beautiful Defaults, and AI-Ready design.
- [CLI](https://ui.shadcn.com/docs/cli): Command-line tool for installing and managing components.
- [components.json](https://ui.shadcn.com/docs/components-json): Configuration file for customizing the CLI and component installation.
- [Theming](https://ui.shadcn.com/docs/theming): Guide to customizing colors, typography, and design tokens.
- [Typeset](https://ui.shadcn.com/docs/typeset): Typography for rendered markdown, from blog posts to streaming chat. One CSS file that scales from its container and reads your theme.
- [Changelog](https://ui.shadcn.com/docs/changelog): Release notes and version history.
- [Skills](https://ui.shadcn.com/docs/skills): Deep shadcn/ui knowledge for AI assistants like Claude Code.
- [Directory](https://ui.shadcn.com/docs/directory): Community registries built into the CLI.

## Installation

- [Next.js](https://ui.shadcn.com/docs/installation/next): Install shadcn/ui in a Next.js project.
- [Vite](https://ui.shadcn.com/docs/installation/vite): Install shadcn/ui in a Vite project.
- [Remix](https://ui.shadcn.com/docs/installation/remix): Install shadcn/ui in a Remix project.
- [Astro](https://ui.shadcn.com/docs/installation/astro): Install shadcn/ui in an Astro project.
- [Laravel](https://ui.shadcn.com/docs/installation/laravel): Install shadcn/ui in a Laravel project.
- [Gatsby](https://ui.shadcn.com/docs/installation/gatsby): Install shadcn/ui in a Gatsby project.
- [React Router](https://ui.shadcn.com/docs/installation/react-router): Install shadcn/ui in a React Router project.
- [TanStack Router](https://ui.shadcn.com/docs/installation/tanstack-router): Install shadcn/ui in a TanStack Router project.
- [TanStack Start](https://ui.shadcn.com/docs/installation/tanstack): Install shadcn/ui in a TanStack Start project.
- [Manual Installation](https://ui.shadcn.com/docs/installation/manual): Manually install shadcn/ui without the CLI.

## Components

### Form & Input

- [Field](https://ui.shadcn.com/docs/components/field): Field component for form inputs with labels and error messages.
- [Button](https://ui.shadcn.com/docs/components/button): Button component with multiple variants.
- [Button Group](https://ui.shadcn.com/docs/components/button-group): Group multiple buttons together.
- [Input](https://ui.shadcn.com/docs/components/input): Text input component.
- [Input Group](https://ui.shadcn.com/docs/components/input-group): Input component with prefix and suffix addons.
- [Input OTP](https://ui.shadcn.com/docs/components/input-otp): One-time password input component.
- [Textarea](https://ui.shadcn.com/docs/components/textarea): Multi-line text input component.
- [Checkbox](https://ui.shadcn.com/docs/components/checkbox): Checkbox input component.
- [Radio Group](https://ui.shadcn.com/docs/components/radio-group): Radio button group component.
- [Select](https://ui.shadcn.com/docs/components/select): Select dropdown component.
- [Native Select](https://ui.shadcn.com/docs/components/native-select): Styled native HTML select element.
- [Switch](https://ui.shadcn.com/docs/components/switch): Toggle switch component.
- [Slider](https://ui.shadcn.com/docs/components/slider): Slider input component.
- [Calendar](https://ui.shadcn.com/docs/components/calendar): Calendar component for date selection.
- [Date Picker](https://ui.shadcn.com/docs/components/date-picker): Date picker component combining input and calendar.
- [Combobox](https://ui.shadcn.com/docs/components/combobox): Searchable select component with autocomplete.
- [Label](https://ui.shadcn.com/docs/components/label): Form label component.

### Layout & Navigation

- [Accordion](https://ui.shadcn.com/docs/components/accordion): Collapsible accordion component.
- [Breadcrumb](https://ui.shadcn.com/docs/components/breadcrumb): Breadcrumb navigation component.
- [Navigation Menu](https://ui.shadcn.com/docs/components/navigation-menu): Accessible navigation menu with dropdowns.
- [Sidebar](https://ui.shadcn.com/docs/components/sidebar): Collapsible sidebar component for app layouts.
- [Tabs](https://ui.shadcn.com/docs/components/tabs): Tabbed interface component.
- [Separator](https://ui.shadcn.com/docs/components/separator): Visual divider between content sections.
- [Scroll Area](https://ui.shadcn.com/docs/components/scroll-area): Custom scrollable area with styled scrollbars.
- [Resizable](https://ui.shadcn.com/docs/components/resizable): Resizable panel layout component.

### Overlays & Dialogs

- [Dialog](https://ui.shadcn.com/docs/components/dialog): Modal dialog component.
- [Alert Dialog](https://ui.shadcn.com/docs/components/alert-dialog): Alert dialog for confirmation prompts.
- [Sheet](https://ui.shadcn.com/docs/components/sheet): Slide-out panel component (drawer).
- [Drawer](https://ui.shadcn.com/docs/components/drawer): Mobile-friendly drawer component using Vaul.
- [Popover](https://ui.shadcn.com/docs/components/popover): Floating popover component.
- [Tooltip](https://ui.shadcn.com/docs/components/tooltip): Tooltip component for additional context.
- [Hover Card](https://ui.shadcn.com/docs/components/hover-card): Card that appears on hover.
- [Context Menu](https://ui.shadcn.com/docs/components/context-menu): Right-click context menu.
- [Dropdown Menu](https://ui.shadcn.com/docs/components/dropdown-menu): Dropdown menu component.
- [Menubar](https://ui.shadcn.com/docs/components/menubar): Horizontal menubar component.
- [Command](https://ui.shadcn.com/docs/components/command): Command palette component (cmdk).

### Feedback & Status

- [Alert](https://ui.shadcn.com/docs/components/alert): Alert component for messages and notifications.
- [Toast](https://ui.shadcn.com/docs/components/toast): Toast notification component using Sonner.
- [Sonner](https://ui.shadcn.com/docs/components/sonner): Opinionated toast component for React.
- [Progress](https://ui.shadcn.com/docs/components/progress): Progress bar component.
- [Spinner](https://ui.shadcn.com/docs/components/spinner): Loading spinner component.
- [Skeleton](https://ui.shadcn.com/docs/components/skeleton): Skeleton loading placeholder.
- [Badge](https://ui.shadcn.com/docs/components/badge): Badge component for labels and status indicators.
- [Empty](https://ui.shadcn.com/docs/components/empty): Empty state component for no data scenarios.

### Display & Media

- [Avatar](https://ui.shadcn.com/docs/components/avatar): Avatar component for user profiles.
- [Card](https://ui.shadcn.com/docs/components/card): Card container component.
- [Table](https://ui.shadcn.com/docs/components/table): Table component for displaying data.
- [Data Table](https://ui.shadcn.com/docs/components/data-table): Advanced data table with sorting, filtering, and pagination.
- [Chart](https://ui.shadcn.com/docs/components/chart): Chart components using Recharts.
- [Carousel](https://ui.shadcn.com/docs/components/carousel): Carousel component using Embla Carousel.
- [Aspect Ratio](https://ui.shadcn.com/docs/components/aspect-ratio): Container that maintains aspect ratio.
- [Typography](https://ui.shadcn.com/docs/components/typography): Typography styles and components.
- [Item](https://ui.shadcn.com/docs/components/item): Generic item component for lists and menus.
- [Kbd](https://ui.shadcn.com/docs/components/kbd): Keyboard shortcut display component.

### Misc

- [Collapsible](https://ui.shadcn.com/docs/components/collapsible): Collapsible container component.
- [Toggle](https://ui.shadcn.com/docs/components/toggle): Toggle button component.
- [Toggle Group](https://ui.shadcn.com/docs/components/toggle-group): Group of toggle buttons.
- [Pagination](https://ui.shadcn.com/docs/components/pagination): Pagination component for lists and tables.
- [Direction](https://ui.shadcn.com/docs/components/direction): Text direction provider for RTL support.

## Dark Mode

- [Dark Mode](https://ui.shadcn.com/docs/dark-mode): Overview of dark mode implementation.
- [Dark Mode - Next.js](https://ui.shadcn.com/docs/dark-mode/next): Dark mode setup for Next.js.
- [Dark Mode - Vite](https://ui.shadcn.com/docs/dark-mode/vite): Dark mode setup for Vite.
- [Dark Mode - Astro](https://ui.shadcn.com/docs/dark-mode/astro): Dark mode setup for Astro.
- [Dark Mode - Remix](https://ui.shadcn.com/docs/dark-mode/remix): Dark mode setup for Remix.

## RTL

- [RTL](https://ui.shadcn.com/docs/rtl): Overview of right-to-left language support.
- [RTL - Next.js](https://ui.shadcn.com/docs/rtl/next): RTL setup for Next.js.
- [RTL - Vite](https://ui.shadcn.com/docs/rtl/vite): RTL setup for Vite.
- [RTL - TanStack Start](https://ui.shadcn.com/docs/rtl/start): RTL setup for TanStack Start.

## Forms

- [Forms Overview](https://ui.shadcn.com/docs/forms): Guide to building forms with shadcn/ui.
- [React Hook Form](https://ui.shadcn.com/docs/forms/react-hook-form): Using shadcn/ui with React Hook Form.
- [TanStack Form](https://ui.shadcn.com/docs/forms/tanstack-form): Using shadcn/ui with TanStack Form.
- [Formisch](https://ui.shadcn.com/docs/forms/formisch): Using shadcn/ui with Formisch.
- [Forms - Next.js](https://ui.shadcn.com/docs/forms/next): Building forms in Next.js with Server Actions.

## Advanced

- [Monorepo](https://ui.shadcn.com/docs/monorepo): Using shadcn/ui in a monorepo setup.
- [React 19](https://ui.shadcn.com/docs/react-19): React 19 support and migration guide.
- [Tailwind CSS v4](https://ui.shadcn.com/docs/tailwind-v4): Tailwind CSS v4 support and setup.
- [JavaScript](https://ui.shadcn.com/docs/javascript): Using shadcn/ui with JavaScript (no TypeScript).
- [Figma](https://ui.shadcn.com/docs/figma): Figma design resources.
- [v0](https://ui.shadcn.com/docs/v0): Generating UI with v0 by Vercel.

## MCP Server

- [MCP Server](https://ui.shadcn.com/docs/mcp): Model Context Protocol server for AI integrations. Allows AI assistants to browse, search, and install components from registries using natural language. Works with Claude Code, Cursor, VS Code (GitHub Copilot), Codex and more.

## Registry

- [Registry Overview](https://ui.shadcn.com/docs/registry): Creating and publishing your own component registry.
- [Getting Started](https://ui.shadcn.com/docs/registry/getting-started): Set up your own registry.
- [Examples](https://ui.shadcn.com/docs/registry/examples): Example registries.
- [FAQ](https://ui.shadcn.com/docs/registry/faq): Common questions about registries.
- [Authentication](https://ui.shadcn.com/docs/registry/authentication): Adding authentication to your registry.
- [Registry MCP](https://ui.shadcn.com/docs/registry/mcp): MCP integration for registries.
- [Namespaces](https://ui.shadcn.com/docs/registry/namespace): Using multiple registries with namespace support.
- [Add a Registry](https://ui.shadcn.com/docs/registry/registry-index): Open source registry index and how to submit yours.
- [Open in v0](https://ui.shadcn.com/docs/registry/open-in-v0): Integrating your registry with Open in v0.
- [registry.json](https://ui.shadcn.com/docs/registry/registry-json): `registry.json` schema for your own registry.
- [registry-item.json](https://ui.shadcn.com/docs/registry/registry-item-json): `registry-item.json` specification for registry items.

### Registry Schemas

- [Registry Schema](https://ui.shadcn.com/schema/registry.json): JSON Schema for registry index files. Defines the structure for a collection of components, hooks, pages, etc. Requires name, homepage, and items array.
- [Registry Item Schema](https://ui.shadcn.com/schema/registry-item.json): JSON Schema for individual registry items. Defines components, hooks, themes, and other distributable code with properties for dependencies, files, Tailwind config, CSS variables, and more.

---

## Modern Web Guidance — Mandatory UI Development Workflow

**Status:** Mandatory. Installed by `pnpm dlx modern-web-guidance@latest install --agent opencode --yes` (2026-12-29), locked in `skills-lock.json` (source `GoogleChrome/modern-web-guidance`, commit `f86bda736bdb4cf7391e097b74adb0c2c8b700d0`, 218 guides / 17 categories) at `.agents/skills/modern-web-guidance/`. Policy detail: `docs/ui/modern-web-guidance-policy.md`.

### Activation triggers

Execute Modern Web Guidance **FIRST** — before planning or editing — for any task touching HTML, CSS, Tailwind, layout, typography, colour/contrast, dark mode/theming, container queries, anchor positioning, dialogs/modals/popovers, tables, forms/validation/autofill, custom selects, scrollbars, scroll-driven animations, view transitions, parallax/reveals, responsive design, mobile navigation/drawers, client-side JavaScript, client-side routing/state, dates/timezones, security/sanitization, passkeys, CWV (LCP/INP/CLS), fetch priority, image optimization, content-visibility, Web Components, built-in AI, WebAssembly, accessibility/focus/error announcement, reduced motion, or UI/UX bug fixes.

Do **not** trigger for backend-only work (SQL, ORMs, API routes), infra/scripts (CI/CD, Docker, Actions, Python/Go, Git), or tooling/trivial work (tsconfig/ESLint/Vite config, tests, copy/renames, third-party docs).

### Commands and usage

Use `pnpm dlx` (never `npx`; pnpm is the exclusive package manager):

```sh
pnpm dlx modern-web-guidance@latest search "<2-5 word action-oriented query>"
pnpm dlx modern-web-guidance@latest retrieve "<guide-id>"
pnpm dlx modern-web-guidance@latest list --categories
pnpm dlx modern-web-guidance@latest list -c <category>
```

- Use targeted searches/retrieves only; never preload or dump all 218 guides.
- Queries describe one capability in 2–5 words without framework/app names; split multi-feature tasks.
- On weak/empty search, rephrase once with the concrete UI noun, then fall back to `list --categories` / `list -c <name>`, or proceed if uncovered.
- Retrieve matching guides plus the relevant discipline guide (`html`, `css`, `js`, `forms`, `accessibility`, `color`, `performance`, `security`). Read full retrieved content (including any temp file path the CLI reports).
- Do not run `legacy-scan` for ordinary feature/bugfix/audit work; only for an explicitly requested broad legacy-pattern modernization scan.
- If the CLI/network is unavailable, prefer the installed `.agents/skills/modern-web-guidance/` files; if unavailable, report it and fall back to project policy without fabricating guidance.

### Nine-step mandatory workflow

1. **Scope check** — confirm the task touches UI/HTML/CSS/client JS; if yes, Modern Web Guidance is mandatory.
2. **Search** — run focused `search` call(s) per capability.
3. **Verify search results** — judge by descriptions; rephrase once if weak, then list/fallback or record as uncovered.
4. **Retrieve and read** — retrieve the best guide(s) + discipline guide(s) and read them fully.
5. **Reconcile with project policy** — apply guidance unless it conflicts with repository invariants (see precedence); record conflicts.
6. **Design the implementation** — choose minimal project-consistent change; note browser baseline/fallbacks per the guide.
7. **Implement** — preserve semantics/accessibility/platform features; adapt to React/TS/Tailwind; do not alter scientific calculations, canonical data, or business logic for styling.
8. **Verify** — run relevant tests/lint/build/type/format/browser checks and inspect rendered states (light/dark, keyboard, mobile, reduced motion) where possible; never claim visual verification from source alone.
9. **Report** — list guides used, decisions/conflicts, exact checks run (Passed/Failed/Blocked/Not run/Not applicable), and include a one-line Modern Web Guidance attribution when it shaped the work.

### Project-policy precedence

1. Explicit user instruction in the current task.
2. Repository invariants in `AGENTS.md` (monochrome/no hue, canonical data integrity, no fabricated scientific values/units, pnpm-only installs/lockfile, `@vetwo/feed-core` must never depend on `@vetwo/feed-workflow-learning`, preserve pre-existing working-tree changes, no commit/stage/merge/push unless authorized).
3. Documented design system (`DESIGN.md`, `docs/ui/design-system.md`).
4. Modern Web Guidance defaults (Baseline Widely available unless a custom browser support policy is documented).
5. Ad hoc/legacy patterns.

Adapt the underlying platform/accessibility principle when a guide conflicts with project identity; do not copy a conflicting visual system.

### React/TypeScript adaptation rules

- Prefer semantic HTML and native platform features before adding JS/ARIA.
- Spread/cast newly shipped HTML attributes (`{...({ popover: 'hint' } as any)}`) rather than editing `@types/react` or dropping the feature.
- Guard `window`/`document`/`HTMLElement` in SSR; initialise observers/animations in client effects; clean up listeners.
- Use `useId()` for per-instance IDs (including SVG patterns/anchor names); never hard-code duplicate IDs.
- Follow the guide's fallback requirements for non-Baseline features; include a fallback unless the user defines an explicit browser policy.
- Keep Tailwind/React idioms while retaining the modern accessibility/motion/platform behaviour.
- Keep form errors announced (`role="alert"` / `aria-describedby`), labels associated, and focus visible (≥ 3:1) as established in `components/ValidatedFormulationBuilder.tsx`.

### Reporting expectations

Every UI task using the skill must explicitly report:

- Trigger/activation reason.
- Search queries and retrieved guide IDs (or "none relevant" after rephrase/list).
- How guidance was applied and any project-policy conflicts/adaptations.
- Exact verification commands and results classified as **Passed / Failed / Blocked / Not run / Not applicable**.
- Any unavailable skill/CLI/tooling with the exact limitation.
- A brief one-line attribution when Modern Web Guidance informed the work.

Never fabricate guide IDs, screenshots, test results, or execution traces.

---

## Automatic Skill Routing Configuration

**Purpose:** deterministically select the smallest relevant skill set before work begins, using only skills that actually exist in the repository or harness. **Never invent skill names or claim a missing skill was loaded.**

### Global defaults

```yaml
skills:
  auto_route: true
  prompt_first_ui_work: true
  load_smallest_relevant_set: true
  deduplicate_by_path: true
  project_policy_wins: true
  missing_skill_behavior: report_and_do_not_fabricate
  offline_fallback: installed_local_skill_then_report
  override_precedence: [user_instruction, task_override, global_defaults]
```

- Resolve repository-local skills from `.agents/skills/<name>/SKILL.md` and `.opencode/skills/<name>/SKILL.md`; read the full `SKILL.md` of every selected skill before planning/editing.
- Deduplicate identical skills found in both roots; report the resolved path.
- Do not load unrelated skills (styling/infra tasks should not load nutrition skills, etc.).

### Task routing table

| Task signal (keywords/intent)                                                                                                                                                                                                                                                                                                      | Route to skill(s)                                                              | Location                                                  | Notes                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------- | ------------------------------------------------------------------------------ |
| HTML/CSS/Tailwind/UI/layout/typography/colour/contrast/dark mode/theme/animation/reduced motion/dialog/modal/popover/table/form/validation/autofill/accessibility/focus/responsive/mobile nav/CWV/performance/image/client-side JS/dates/timezones/sanitization/security/passkeys/Web Components/WebAssembly/built-in AI/UI bugfix | `modern-web-guidance`                                                          | `.agents/skills/modern-web-guidance/SKILL.md`             | Mandatory search→retrieve→apply 9-step workflow above                          |
| Nutrition units, basis/unit conversion, LP coefficients, `@vetwo/nutrition-units`, `@vetwo/units`                                                                                                                                                                                                                                  | `vetwo-nutrition-units`                                                        | `.opencode/skills/vetwo-nutrition-units/SKILL.md`         | Load full `SKILL.md`; use documented public exports only                       |
| Both UI and nutrition-unit work                                                                                                                                                                                                                                                                                                    | `modern-web-guidance` + `vetwo-nutrition-units`                                | both paths                                                | Do not let UI work change scientific units/formulas                            |
| Backend/data/API/infra/CI/Git/test-only/config/copy/rename (not UI-facing)                                                                                                                                                                                                                                                         | none (unless UI-facing)                                                        | —                                                         | Modern Web Guidance not required                                               |
| OpenCode itself (agents/skills/tools/permissions/plugins/API)                                                                                                                                                                                                                                                                      | `opencode`                                                                     | harness skill list                                        | Use available harness skill; never invent a local path                         |
| Report an OpenCode issue/bug                                                                                                                                                                                                                                                                                                       | `report`                                                                       | harness skill list                                        | Only for issue reporting                                                       |
| Frontend design/redesign/audit/polish                                                                                                                                                                                                                                                                                              | `modern-web-guidance` (+ harness design skill such as `impeccable` if exposed) | `.agents/skills/modern-web-guidance/SKILL.md` (+ harness) | Modern Web Guidance remains mandatory; additive design skill never replaces it |
| Orca worktrees/terminals/browser/handoff                                                                                                                                                                                                                                                                                           | `orca-cli`                                                                     | harness skill list                                        | Only when user asks for Orca features                                          |
| Orca workers/orchestration/fan-out                                                                                                                                                                                                                                                                                                 | `orchestration` / `orca-cli`                                                   | harness skill list                                        | Per user request                                                               |
| GUI control outside CLI/API                                                                                                                                                                                                                                                                                                        | `orca-computer-use`                                                            | harness skill list                                        | Per user request                                                               |

Only skills present in `.agents/skills/`, `.opencode/skills/`, or the harness skill list may be routed. The only repository-documented package skill currently is `vetwo-nutrition-units` (see "VeTwo Packages and Skills").

### Overrides

- User prompt overrides (e.g. "skip Modern Web Guidance for this backend-only change", custom browser support policy, named queries) take precedence; record the override and reason.
- Task/config overrides may use: `auto_route`, `force_skills`, `disable_skills`, `modern_web_guidance` (`required` / `optional` / `skip`), `queries`, `browser_support_policy`, `offline_fallback`.
- Overrides cannot enable a nonexistent skill; if a forced skill is missing, report it and continue honestly.
- Multi-signal tasks load the smallest union of required skills.

### Missing-skill and offline reporting

If a routed skill or the guidance CLI is unavailable:

1. Report exactly which skill/CLI is missing and the reason/error (no secrets).
2. Do not invent guides or pretend a skill loaded.
3. Continue using documented project policy (`DESIGN.md`, `docs/ui/`), noting reduced confidence for browser-baseline specifics.
4. Run and report all applicable local verification honestly.

If `skills-lock.json` and `.agents/skills/modern-web-guidance/` disagree (one present, one missing), treat the installation as incomplete, report it, and do not fabricate the missing half.

## Responsive Tables & Content Layout (Phase D)

Phase D complete (report: `docs/ui/phase-d-responsive-tables-report.md`). Rules:

- Every data table needs a visible `<caption>` (or `aria-labelledby`), `scope="col"` on column headers, `scope="row"` on row headers, and an `overflow-x-auto` wrapper scoped to the table region (no page-level horizontal overflow).
- Wide-table overflow wrappers that scroll must be labelled keyboard-scrollable regions (`role="region"`, `aria-label`, `tabIndex={0}`); never add an unlabeled focusable wrapper. Shared primitive: `components/ui/table.tsx` (optional `ariaLabel` prop).
- Never silently hide important columns at narrow widths; column prioritization only hides genuinely secondary data exposed via a deliberate interaction. Scientific values, units, totals, and summaries stay visible.
- Tables stay real semantic `<table>`/`<thead>`/`<tbody>`/`<tfoot>` markup; numeric cells use `tabular-nums` right alignment; total/summary rows in `<tfoot>`.
- Page content uses `max-w-[var(--content-max-width)]` (1240px) with 20px mobile / 32px `sm` gutters; long-form prose caps at 840px (`.reading-column`).
- Runtime workflow diagrams use a plain `` with `alt`, `loading="lazy"`, `max-w-[680px]` inside an `overflow-x-auto` figure (documented `next/image` exception).
- RTL/LTR: numeric ordering is not reversed unless data model/interface convention requires it; unsupported RTL cases are documented, not claimed as parity.

Full details: `docs/ui/phase-d-responsive-tables-report.md` and `docs/ui/design-system.md` ("Responsive tables").

## Accessibility (Phase E)

- Target WCAG 2.2 AA; prefer native HTML semantics; no unnecessary ARIA.
- Focus indicators use `--ring` token; forced-colors overrides in `styles/globals.css`.
- Automated checks: `pnpm web:test:a11y` (Playwright + axe-core) on key routes in light/dark.
- Manual verification checklist: `docs/ui/phase-e-manual-verification-checklist.md`.
- Full report: `docs/ui/phase-e-completion-report.md`.

## Motion, Media, Typography, i18n (Phase F)

- Reduced motion: CSS + GSAP/Lenis respect `prefers-reduced-motion`; do not add movement without reduced-motion fallback.
- Media: meaningful images require alt text; decorative images use empty alt.
- Typography: fonts are latin-only currently; Arabic requires product decision + font verification.
- Directionality: LTR only currently; no i18n framework. Use logical CSS properties for new code.

## Design System Governance (Phase G)

- Hard-coded color detection: `pnpm colors:check` (informational).
- Token validation: `pnpm tokens:check` / `pnpm tokens:test`.
- Prefer semantic tokens; document exceptions.
- Skills-inspired design system application (2026-12-29): Geist fonts, accent `#888888`/`#aaaaaa`, 4px radius, monochrome preserved. See `docs/ui/skills-design-system-application.md`.
