# Task 06 — PDF & Educational Documents Extraction

**Repository:** Feed-Formulation
**Target package:** `@vetwo/feed-workflow-learning`
**Location:** `packages/workflow-learning/`
**Based on:** Task 05 SVG/diagrams/Web rendering extraction (`docs/migrations/educational-extraction/task-05-svg-diagrams-and-web-rendering-extraction.md`)

---

## 1. Summary

Extracted the PDF study-guide generator and the educational Markdown document generator into `@vetwo/feed-workflow-learning`. Both consume the canonical publishing model (`buildPublishingModel`) and canonical workflow/educational definitions from the package, never independently re-deriving facts. PDF generation uses embedded Noto Sans fonts (Unicode-safe) with deterministic `CreationDate`/`ModDate` pinned to the model `sourceHash`, producing byte-identical PDFs across repeated builds. No scientific calculations, formulas, values, units, domain logic, or public APIs were modified. Core's local script copies remain unchanged (change safety); Core consumers are not repointed.

**Verdict: SUCCESS**

---

## 2. PDF Generator Migration

Copied `packages/core/scripts/pdf-generator.ts` → `src/pdf/pdf-generator.ts`, adapted to import `buildPublishingModel`/types from `../publishing/publishing-model` and workflow/educational definitions from `../definitions`/`../educational`. New package PDF API (`src/pdf/index.ts`):

| Export                                                | Purpose                                                                        |
| ----------------------------------------------------- | ------------------------------------------------------------------------------ |
| `generatePdf(workflowId, level, outputDir, options?)` | Generate a single PDF study guide                                              |
| `generateAllPdfs` (removed)                           | Replaced by explicit per-workflow/level loops in callers                       |
| `PdfFonts`, `generatePdf` library API + CLI           | `tsx src/pdf/pdf-generator.ts <workflowId\|all> <level> <outputDir> [--trace]` |

Key behaviors preserved:

- US Letter, embedded Noto Sans (Regular/Bold/Italic/BoldItalic) via `@pdf-lib/fontkit` (base-14 Helvetica cannot encode Unicode → × – →).
- Fonts embedded per-document via a document-scoped cache (module-wide font cache is invalid because pdf-lib fonts are document-scoped).
- Two-pass accurate TOC; conditional Formulas/Trace sections (ANIMAL_STATUS and NUTRIENT_REQUIREMENTS are procedural → no Formulas section; no trace data → no Runtime Trace section).
- **Deterministic timestamps:** `CreationDate`/`ModDate` pinned to a `sourceHash`-derived date before `doc.save()`; font subsetting deterministic → byte-identical PDFs across repeated builds.
- `fontDir` configurable (default `/usr/share/fonts/truetype/noto`); `fileURLToPath` computed at module top level.
- `pdf-lib` and `@pdf-lib/fontkit` declared as `packages/workflow-learning` dependencies and external in `tsup.config.ts` (separate `pdf/index` entry).

Exports map addition: `"./pdf"` → `dist/pdf/index.{js,d.ts}`; `tsup.config.ts` gained a `pdf/index` entry.

Tests: `packages/workflow-learning/test/pdf-generator.test.ts` (model validation, PDF generation, font embedding, conditional sections, and byte-identical reproducibility across repeated builds).

---

## 3. Educational Documents Generator Migration

Copied `packages/core/scripts/educational-doc-generator.ts` → `src/educational-docs/educational-doc-generator.ts`, adapted to import canonical definitions (`../definitions`), educational metadata (`../educational`), and the validator (`../validation/validator`). New package API (`src/educational-docs/index.ts`):

| Export                                                      | Purpose                                                                       |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `generateEducationalDocument(workflowId, level, outputDir)` | Generate one overview/standard/deep-dive Markdown doc                         |
| `generateAllEducationalDocuments(outputDir)`                | Generate all workflows × levels                                               |
| `validateEducationalAgainstCanonical`                       | Cross-check educational step IDs/order/formulas against canonical definitions |
| `EducationalDocGenerator` (if exported)                     | Orchestrator                                                                  |

Key behaviors preserved:

- Three explanation levels (`overview` / `standard` / `deep-dive`); deep-dive adds input values, intermediate calculations, and provenance.
- Per-step `### Formula` sections with substitution/variables/intermediate-results tables (not a top-level "Formulas and Calculations" heading).
- `REPO_ROOT` resolved as 4 levels up from the module (so output paths are stable); `main()` guarded so it only runs on direct CLI invocation (not on import) — prevents side effects under Bazel/vitest.
- Output deterministic (byte-identical for identical input); integrity issues reported; completeness computed.

Exports map addition: `"./educational-docs"` → `dist/educational-docs/index.{js,d.ts}`; `tsup.config.ts` gained an `educational-docs/index` entry.

Tests: `packages/workflow-learning/test/educational-doc-generator.test.ts` (all three workflows/levels, completeness/integrity, required sections, formula content for HORSE_DFI, output paths).

---

## 4. Verification Summary

| Check                                                   | Result                                                                                                 |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `pnpm --dir packages/workflow-learning run test`        | 58 passed (5 files: index, workflow-extraction, svg-diagram, pdf-generator, educational-doc-generator) |
| `pnpm --dir packages/workflow-learning run build`       | ESM build OK (4 entries: index, svg, pdf, educational-docs)                                            |
| PDF byte-reproducibility                                | confirmed byte-identical across repeated builds                                                        |
| Educational doc integrity/completeness                  | `complete`, 0 integrity issues for all 3 workflows                                                     |
| ESM import of `./pdf` and `./educational-docs` subpaths | verified                                                                                               |

---

## 5. Remaining Limitations

1. **Core local script copies remain** (`packages/core/scripts/pdf-generator.ts`, `educational-doc-generator.ts`, `generate-diagrams.ts`). Per change safety they were not deleted/moved; Core cannot depend on the educational package. Removal deferred to Task 08.
2. **Core not repointed** — one-way dependency rule forbids Core → educational. Only the Web consumer (root) was repointed (Task 05).
3. **Pre-existing tsup dts sourcemap error** at `validator.ts:59:35` affects both Core and the new package (documented, out of scope); `.d.ts` generated manually via `tsc`.
4. **PDF tooling** requires `@pdf-lib/fontkit` + `pdf-lib` installed (root and package) and Noto Sans fonts present at the default `fontDir`; non-Linux CI must supply `fontDir`.
5. **Raw PDF bytes** are deterministic (pinned timestamps + subsetting); do not assert otherwise. Model `sourceHash` is the stable content fingerprint (level-independent).

---

## Readiness for Task 07

Task 06 is complete. The PDF and educational-document generators live in the new package with deterministic, verified output. Task 07 (Workflow Audit + Manifest Extraction) follows: migrate the canonical `workflow-audit.ts` validator and `workflow-manifest.json` freshness manifest into the new package, add `workflow:audit` / `workflow:audit:update` CLIs, and cover duplicate-ID/invalid-definition/freshness diagnostics.
