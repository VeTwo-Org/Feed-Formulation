# Phase W7 — Completeness & Freshness Validation (Progress Report)

Status: **Tasks 2 and 3 complete; Tasks 1, 4, 5, 6, 7 and final gates in progress.**

This phase adds a structured completeness/freshness validator over the canonical
workflow definitions and their generated artifacts (diagrams, educational docs, PDFs),
plus a freshness manifest keyed by the publishing model's stable `sourceHash`.
It builds on the completed W5 Runtime Tracing and W6 Web/PDF Publishing layers.

---

## 1. Scope and objectives

- Detect missing, stale, or inconsistent workflow definitions and generated artifacts.
- Classify findings as `ERROR` / `WARNING` / `INFO` with stable diagnostic codes.
- Track freshness via a manifest keyed by the publishing model's level-independent `sourceHash`.
- Keep the canonical W2 definitions as the single source of truth; do not duplicate workflow logic.
- Enforce change safety: no scientific calculations, formulas, values, units, domain logic, or public APIs modified.

---

## 2. Validator implementation

**File:** `packages/core/scripts/workflow-audit.ts`

Exports:

- `auditWorkflows(options: { updateManifest?: boolean; manifestPath?: string }): AuditResult`
- `auditCrossDefinition(definitions)`
- `auditFreshness(manifest, currentHashes)`
- `computeCurrentHashes()`
- `getCanonicalDefinitions()`
- Types: `AuditResult`, `AuditDiagnostic`, `AuditOptions`, `Severity`

`AuditResult` carries `valid` (true when zero ERRORs) plus `errors`, `warnings`,
`infos` and a `summary`. Diagnostics use stable codes:

| Code                                                                       | Severity | Meaning                                                                    |
| -------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------- |
| `WORKFLOW_INVALID` / `PUBLISHING_MODEL_INVALID`                            | ERROR    | Definition or model fails validation                                       |
| `DUPLICATE_WORKFLOW_ID` / `DUPLICATE_STEP_ID`                              | ERROR    | Cross-definition ID collision                                              |
| `IMPLEMENTATION_FILE_MISSING`                                              | ERROR    | Referenced implementation file does not exist                              |
| `PROVENANCE_INCOMPLETE` / `PROVENANCE_MISSING_DESCRIPTION`                 | ERROR    | Data source metadata incomplete                                            |
| `DIAGRAM_MISSING`                                                          | ERROR    | Required SVG/PNG diagram absent                                            |
| `IMPLEMENTATION_EXPORT_NOT_FOUND`                                          | WARNING  | Export not found by heuristic scan                                         |
| `EDUCATIONAL_DOC_MISSING` / `PDF_MISSING` / `EDUCATIONAL_METADATA_MISSING` | WARNING  | Generated artifact/metadata absent                                         |
| `EDUCATIONAL_STEP_COVERAGE_MISSING`                                        | WARNING  | Canonical step absent from educational metadata (cross-format consistency) |
| `FRESHNESS_MANIFEST_MISSING`                                               | INFO     | No manifest to compare against                                             |
| `FRESHNESS_NOT_RECORDED`                                                   | WARNING  | Workflow has no manifest entry                                             |
| `FRESHNESS_STALE`                                                          | WARNING  | Manifest `sourceHash` differs from current                                 |
| `IMPLEMENTATION_NOT_VERIFIED`                                              | INFO     | Implementation exists but not marked verified                              |

The audit reuses the canonical definitions directly (no competing schema), the
existing `validateWorkflow`, and `buildPublishingModel`/`validatePublishingModel`
from `publishing-model.ts` (the single source of truth for web/PDF), so diagrams,
educational docs, and PDFs are checked against the same model the renderers use.

---

## 3. Freshness manifest

**File:** `docs/workflow-learning/workflow-manifest.json`

```json
{
  "version": 1,
  "entries": [
    { "workflowId": "ANIMAL_STATUS", "sourceHash": "v1:1d3d7a4e", "updatedAt": "..." },
    { "workflowId": "HORSE_DFI", "sourceHash": "v1:d694229", "updatedAt": "..." },
    { "workflowId": "NUTRIENT_REQUIREMENTS", "sourceHash": "v1:76b9c051", "updatedAt": "..." }
  ]
}
```

`sourceHash` is level-independent (rendering choice only), so one entry per workflow
suffices. The manifest is regenerated via `workflow:audit:update`.

---

## 4. CLI and scripts

`packages/core/package.json`:

- `workflow:audit` → `tsx scripts/workflow-audit.ts` (exit non-zero on any ERROR)
- `workflow:audit:update` → `tsx scripts/workflow-audit.ts --update-manifest`

Example clean run:

```
=== Workflow Completeness & Freshness Audit ===
Workflows audited: 3
ERRORs: 0  WARNINGs: 0  INFOs: 0
Status: PASS
```

---

## 5. Tests

**File:** `packages/core/test/workflow-audit.test.ts` (10 tests, all passing)

- `auditCrossDefinition`: clean canonical set; duplicate step ID detection; duplicate workflow ID detection.
- `auditEducationalCoverage`: full step coverage for canonical definitions; flags a step absent from educational metadata.
- `auditFreshness`: missing manifest (INFO), unrecorded (WARNING), stale hash (WARNING), current (none).
- `auditWorkflows` integration: clean pass with a current manifest; stale manifest yields `FRESHNESS_STALE`; manifest write-then-reaudit is clean.

Tests use a temporary manifest path (`manifestPath` option) so they do not mutate the
committed manifest, and exercise the real disk-based artifact checks via the integration case.

---

## 6. W6.5 PDF reproducibility — confirmed

`CreationDate`/`ModDate` are pinned to a `sourceHash`-derived deterministic date in
`packages/core/scripts/pdf-generator.ts` before `doc.save()`. With the default
(compressed) save and `subset: true` font embedding, repeated builds of the same
workflow/level are byte-identical (verified 3× for HORSE_DFI deep-dive and by the
full suite across all 9 docs). No `useObjectStreams` workaround is required.
`pdf-generator.test.ts` (`pdf reproducibility > builds byte-identical PDFs…`) passes.

---

## 7. Root TypeScript / Bazel scope

Root `tsconfig.json` excludes `bazel-Feed-Formulation`, `bazel-bin`, `bazel-out`,
`bazel-testlogs`, and `packages`. Root `tsc --noEmit` reports **0 bazel errors**;
the only remaining root errors are 12 pre-existing zod type issues in `scripts/data/`
(outside W7 scope, per W6.5). The stale `bazel-Feed-Formulation` mirror is excluded
from both root tsconfig and the core vitest `include` (`test/**/*.test.ts`,
`calc/**/*.test.ts` relative to `packages/core`).

---

## 8. Change safety

- No scientific calculations, formulas, values, units, domain logic, or public APIs modified.
- Validator reads canonical definitions and the publishing model; it does not reimplement workflow logic.
- Manifest is generated output, not hand-edited canonical data.
- Tests use temp manifests; the committed manifest is generated by `workflow:audit:update`.

---

## 9. Remaining W7 tasks

- **Task 1 — Architecture integration verification: COMPLETE.** Web detail page
  (`app/learn/[workflowId]/page.tsx`) and the PDF generator both derive content from
  `buildPublishingModel` (single source of truth); the diagram generator consumes the
  canonical definitions via the `../calc/workflow` barrel. The audit validates all
  three against canonical definitions and confirms every diagram/educational doc/PDF
  exists and the manifest is fresh (clean PASS, 0/0/0).
- **Task 4** — Universal onboarding doc + script.
- **Task 5 — Cross-format consistency tests: SUBSTANTIALLY COMPLETE.** The audit now
  checks cross-format consistency at the content level: three-way step order/ID
  agreement across canonical definition ↔ publishing model ↔ educational metadata
  (`auditCrossFormatContent`, `CROSS_FORMAT_STEP_ORDER_MISMATCH` / `EDUCATIONAL_STEP_ORDER_MISMATCH`),
  plus educational step coverage (`EDUCATIONAL_STEP_COVERAGE_MISSING`), publishing-model
  validity vs definitions, artifact presence per workflow/level, and freshness.
  A dedicated PDF-text ↔ web rendered-content equality test (actual PDF text extraction)
  remains as the final content-level gap.
- **Task 6** — Design/accessibility audit.
- **Task 7** — Coverage matrix.
- Final validation gates + handoff verdict.
