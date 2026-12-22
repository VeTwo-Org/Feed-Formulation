# Phase W6 — Professional Web and PDF Publishing

Stable workflow identifier: `W6-PUBLISHING`

## A. Executive Summary

Phase W6 implements the Professional Web and PDF Publishing layer. It introduces a single shared
**publishing model** consumed by both the Web renderer (`/learn/[workflowId]`) and a new
**PDF study-guide generator**, so the two formats never maintain independent copies of educational
facts. The PDF generator produces print-quality study guides (cover, accurate table of contents,
introduction, diagram, step-by-step explanation, formulas & calculations, data sources & provenance,
summary, glossary, references, and optional runtime trace) using embedded Unicode fonts and a
deterministic, verified rendering pipeline.

Delivered this phase:

- `packages/core/scripts/publishing-model.ts` — shared model builder + validator.
- `packages/core/scripts/pdf-generator.ts` — PDF study-guide generator (CLI + library API).
- `packages/core/test/pdf-generator.test.ts` — 16 tests (model + PDF).
- Web learning pages `/learn` and `/learn/[workflowId]` (level filter, full sections).
- 9 generated PDFs in `packages/core/docs/pdf/` (3 workflows × 3 levels).
- New deps at workspace root: `pdf-lib`, `@pdf-lib/fontkit`.

Permanent rules for W6 (non-negotiable):

1. **Single source of truth** — Web and PDF render from `buildPublishingModel()` only. No
   independently maintained educational facts in either renderer.
2. **Change safety** — No scientific calculations, formulas, values, units, domain logic, or public
   APIs were modified. Only rendering/presentation and the new publishing module were added.
3. **Deterministic content** — The publishing model exposes a `sourceHash` derived solely from
   canonical content (workflow definition + educational metadata + trace). Raw PDF bytes are not
   byte-identical across runs because pdf-lib/fontkit embed non-deterministic font-subset IDs;
   reproducibility is guaranteed at the model level, not by byte equality.
4. **Fonts must embed** — Standard PDF base-14 fonts (Helvetica) cannot encode Unicode (→, ×, –,
   em-dashes). The generator embeds Noto Sans (Regular/Bold/Italic/BoldItalic) via fontkit so all
   educational glyphs render.
5. **No fabricated data** — Formula substitutions and results come from the educational metadata /
   actual domain values, never invented. Synthetic examples are explicitly labeled.

## B. Publishing Model

### B.1 Location and API

**File:** `packages/core/scripts/publishing-model.ts`

**Types:**

- `FormulaPresentation` — formulaId, name, purpose, expression, symbols, inputValues, substitution,
  intermediateResults, finalResult, finalUnit, interpretation, precision, ranges, isSynthetic.
- `StepPresentation` — stepId, stepNumber, title, purpose, whyNecessary, learningObjective, inputs,
  inputOrigins, logicalExplanation, dataSource, formula, outputInterpretation, validationRules,
  failureConditions, commonMistakes, relationshipWithNextStep, completeness, operationType,
  successTransitions, failureTransitions.
- `WorkflowPresentation` — workflowId, title, domain, introduction, steps, glossary, references,
  summary, relatedWorkflows, learningObjectives, prerequisites.
- `TraceStepView` / `TracePresentation` — runtime trace views (when included).
- `PublishingModel` — workflow, explanationLevel, trace?, publishable, warnings, generatedAt,
  sourceHash.

**Functions:**

- `buildPublishingModel(options)` — builds a validated model from canonical definitions,
  educational metadata (via `getEducationalWorkflow`), diagrams, and optional trace.
- `validatePublishingModel(model)` — returns `{ valid, errors, warnings, missingFields }`;
  checks formula IDs against canonical declarations, symbol definitions, and provenance.
- `listPublishableWorkflows()` — returns the publishable `WorkflowId[]`.

**Caching:** definition and educational-workflow lookups are cached so repeated builds are cheap.

### B.2 Model guarantees

- Every step carries a stable `stepId`, `title`, `purpose`, `logicalExplanation`, and `inputs`.
- Formulas are present only where the workflow defines them (HORSE_DFI has
  `HORSE_DFI-FORMULA-01`; ANIMAL_STATUS and NUTRIENT_REQUIREMENTS are procedural and have none —
  the PDF TOC correctly omits the formulas section for those).
- `validatePublishingModel` flags formulas not declared in the canonical definition, and symbols
  that are undefined for an input value.

## C. PDF Generator

### C.1 Location and API

**File:** `packages/core/scripts/pdf-generator.ts`

**Library API:**

```ts
import { generatePdf } from './pdf-generator';
await generatePdf({
  workflowId: 'HORSE_DFI',
  level: 'deep-dive', // overview | standard | deep-dive (default overview)
  outputPath: 'docs/pdf/HORSE_DFI-deep-dive.pdf',
  includeTrace: false, // include a runtime-trace page when trace data exists
});
```

**CLI:**

```
tsx scripts/pdf-generator.ts <workflowId|all> [level] [outputDir] [--trace]
pnpm --dir packages/core pdf:generate <workflowId> <level> <outputDir>
pnpm --dir packages/core pdf:generate:all <level> <outputDir>
```

`all` expands to every publishable workflow at the given level. `--trace` appends `-trace` to the
filename and includes the runtime-trace page when the model carries trace data.

### C.2 Page structure (per document)

| Page          | Section                   | Notes                                                                                                                                                   |
| ------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1             | Cover                     | Title, domain, series, intro, metadata (workflowId, level, steps, generator)                                                                            |
| 2             | Contents                  | Accurate page numbers, omits Formulas when none exist, omits Trace unless present                                                                       |
| 3             | Introduction              | Intro paragraph, learning objectives, prerequisites                                                                                                     |
| 4             | Workflow Diagram          | SVG-rendered diagram image                                                                                                                              |
| 5+            | Step-by-Step Explanation  | One block per step (colored by operationType), inputs listed                                                                                            |
| (conditional) | Formulas & Calculations   | Per formula: purpose, general formula, multi-line substitution, symbols table, input-values table, intermediate results, result, ranges, interpretation |
| (conditional) | Data Sources & Provenance | Per step with a data source: source name/path, lookup key, category                                                                                     |
|               | Summary                   | Workflow summary paragraph                                                                                                                              |
|               | Glossary                  | Term/definition pairs                                                                                                                                   |
|               | References                | Implementation/definition file references                                                                                                               |
| (conditional) | Runtime Trace             | Trace id, execution id, status, per-step statuses (when `includeTrace` and trace present)                                                               |
| final         | Publication Information   | Provenance, level, source, diagram system, web/PDF shared-source note                                                                                   |

Page numbers are computed by a two-pass render (a scratch document measures each section's start
page, then the real document is built with an accurate TOC). The TOC omits "Formulas & Calculations"
for procedural workflows and omits "Runtime Trace" when no trace data exists.

### C.3 Typography and Unicode

- **Fonts:** Noto Sans (Regular/Bold/Italic/BoldItalic) embedded from
  `/usr/share/fonts/truetype/noto/` via `@pdf-lib/fontkit`, subsetted. Base-14 Helvetica was
  rejected because it cannot encode `→`, `×`, `–`, and em-dashes.
- **Page:** US Letter (612×792), 54pt margin, 504pt content width.
- **Text helpers:** `wrapText` (greedy wrap), `truncateToWidth` (ellipsis for table columns),
  `drawParagraph` (wrapped block), `drawHeading`.

### C.4 Formula rendering (fix applied)

The first implementation drew `purpose`/`substitution`/`interpretation` as single unwrapped
`drawText` calls, causing overlap when substitution spanned two lines (e.g. DFI low/high). The
renderer was rewritten to:

- Wrap every free-text field with `wrapText`.
- Split `substitution` on `\n` and wrap each line (DFI low/high render on separate lines).
- Render **Symbols**, **Input values**, and **Intermediate results** as aligned tables with
  column truncation via `truncateToWidth`.
- Account for all of the above in `estimateFormulaHeight` so page breaks are correct.

Verified output (HORSE_DFI deep-dive, Formulas & Calculations page):

```
General formula: DFI = (consumption / 100) × weight
DFI_low = (1.5 / 100) × 400 = 6 kg/day
DFI_high = (2.0 / 100) × 400 = 8 kg/day
Symbols: DFI | Daily feed intake | kg/day; consumption | ... | %; weight | ... | kg
Input values: consumption | 1.5–2 (example, % of body weight) | [Example from canonical ...]
Intermediate results: Convert low end | 1.5% | 0.015 | = 0.015 fraction; ...
Result: 6–8 kg/day
Range: 1.5–2% consumption / 6–8 kg/day DFI (example)
Interpretation: A 400 kg horse with adult_average status eats between 6 and 8 kg of feed per day...
```

### C.5 Bug fixes during this phase

1. `require.main === module` is invalid in ES modules — replaced with an
   `import.meta.url === path.resolve(process.argv[1])` direct-run guard so the module is
   import-safe for tests.
2. `getFonts` cached a single module-wide font promise; fonts are document-scoped in pdf-lib.
   Replaced with a `WeakMap<PDFDocument, Promise<PdfFonts>>` so the scratch (pagination) document
   and the real document each embed their own fonts. The earlier bug produced
   "font resource is not a dictionary / Unknown font tag" extraction errors.
3. Hardcoded TOC page numbers were wrong (and listed Formulas for workflows that have none).
   Replaced with a two-pass page computation and conditional entries.
4. Formula page overlap (multi-line substitution) and table-column clipping — fixed via wrapping,
   newline splitting, and truncation (see C.4).
5. `@pdf-lib/fontkit` was missing — installed at the workspace root.

## D. Web Renderer (W6 delivery)

Routes:

- `/learn` — learning hub listing the three workflows with step counts.
- `/learn/[workflowId]` — dynamic detail page: header/warnings, section nav, introduction
  (objectives/prerequisites), diagram, steps (colored by operationType), formulas (symbol tables,
  substitutions, intermediate results), data sources (provenance categories), summary + related
  workflows, glossary, references, runtime trace, footer. Level filter via `searchParams.level`
  (`overview` | `standard` | `deep-dive`).

Both pages consume `buildPublishingModel()`; they do not duplicate educational facts.

**Next.js 16 async-API fix:** the detail page accessed `params`/`searchParams` synchronously. Next.js
16 passes them as Promises, so the route returned 404 (the page's `notFound()` fired on the
undefined id). Fixed by awaiting both (`const { workflowId } = await params` /
`const { level: levelParam } = await searchParams`) and casting the slug to the branded
`WorkflowId`. All `/learn`, `/learn/[workflowId]` routes now return 200. The page also has two
pre-existing branded-type/non-null errors at the formula/data-source filters; these were fixed with
type predicates (`s is StepPresentation & { formula: FormulaPresentation }`) so the page is type-clean.
Remaining root `tsc` errors are all in stale `bazel-Feed-Formulation/bazel-out/...` generated
artifacts (pre-existing, not source).

## E. Tests

`packages/core/test/pdf-generator.test.ts` (16 tests, all passing):

- Publishing model: lists all 3 workflows; builds valid models at every level; formula presence
  matches expectation (only HORSE_DFI has formulas); deep-dive includes introductions/steps.
- PDF generation: valid PDF for every workflow × level (≥8 pages); HORSE_DFI deep-dive includes
  the formulas section; ANIMAL_STATUS has no formulas; default generation is valid and does not
  write outside the output dir; model-level determinism via `sourceHash`.

Full core suite: **1021 tests passing across 26 files** (includes the 16 new tests), and
`pnpm --dir packages/core run check-types` is clean.

## F. Generated artifacts

`packages/core/docs/pdf/` — 9 PDFs (3 workflows × 3 levels), each 11–12 pages:

| Workflow              | overview | standard | deep-dive |
| --------------------- | -------- | -------- | --------- |
| ANIMAL_STATUS         | 12p      | 12p      | 12p       |
| NUTRIENT_REQUIREMENTS | 11p      | 11p      | 11p       |
| HORSE_DFI             | 12p      | 12p      | 12p       |

Web build succeeds: 13 static routes + `/learn/[workflowId]` dynamic.

## G. Design and quality review

- **Visual:** Verified via `pdftotext`/page inspection — no text overlap after the C.4 fix; TOC
  page numbers match actual pagination; formulas page renders full symbol/input/intermediate tables;
  input-value sources truncate cleanly with ellipsis.
- **Unicode:** `→`, `×`, `–`, em-dashes render via embedded Noto Sans (base-14 would have dropped
  them).
- **Consistency:** Web and PDF both consume the publishing model; formula presence, step content,
  and provenance categories match across formats.
- **Known limitation (documented, not a defect):** raw PDF bytes are not byte-identical between
  runs because font-subset IDs are generated per-embed by pdf-lib/fontkit. Content reproducibility
  is enforced through the model `sourceHash`. If byte-level reproducibility is ever required, embed
  fonts without subsetting (larger files) or pin a fontkit subset-hash policy.

## H. Repository updates

- `packages/core/package.json`: added `pdf:generate` and `pdf:generate:all` scripts; workspace root
  gained `pdf-lib` and `@pdf-lib/fontkit` dependencies.
- `AGENTS.md`: W6 status and the PDF generator/publishing-model entries recorded.
- `ROADMAP.md`: W6 marked in progress/complete per its actual status.

## I. Phase status

**W6 — COMPLETE (implementation, tests, generation, and web build verified).**

Remaining optional follow-ups (not blocking): generate overview/standard PDFs into a stable docs
location if desired; add a Playwright assertion that `/learn/[workflowId]` renders the formula
section for HORSE_DFI and omits it for ANIMAL_STATUS; consider byte-reproducible PDF embedding
(see G).
