# Task 05 — SVG, Diagrams & Web Rendering Extraction

**Repository:** Feed-Formulation
**Target package:** `@vetwo/feed-workflow-learning`
**Location:** `packages/workflow-learning/`
**Based on:** Task 04 runtime trace & Core integration (`docs/migrations/educational-extraction/task-04-runtime-trace-and-core-integration.md`)

---

## 1. Summary

Extracted the SVG diagram generator, shared design system, and the Web rendering consumer into `@vetwo/feed-workflow-learning`. The SVG diagram generator (`generateDiagram`, `generateAllDiagrams`, `renderSVG`, `renderPNG`) and the design tokens (`DESIGN_TOKENS`) now live in the new package (`src/svg/`), and the `/learn/[workflowId]` Web page now consumes the canonical publishing model from the package instead of Core's local relative-path copy. No scientific calculations, formulas, values, units, domain logic, or public APIs were modified. Core's local script copies remain unchanged (change safety); Core consumers are not repointed (one-way dependency rule).

**Verdict: SUCCESS**

---

## 2. SVG Diagram Generator Migration

Copied `packages/core/scripts/design-tokens.ts` → `src/svg/design-tokens.ts` and
`packages/core/scripts/diagram-generator.ts` → `src/svg/diagram-generator.ts`, adapted to import the canonical workflow definitions and educational metadata from the package (`../definitions`, `../educational`) instead of Core.

New package SVG API (`src/svg/index.ts`):

| Export                                                                                    | Purpose                                                     |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `generateDiagram(workflowId, level?, options?)`                                           | Render a single workflow diagram to SVG (+ optional PNG)    |
| `generateAllDiagrams(options?)`                                                           | Render all three workflows; returns `{ results, allValid }` |
| `renderSVG`, `renderPNG`, `buildDiagramModel`, `validateWorkflow`                         | Lower-level primitives                                      |
| `generateAllDiagrams` / `generateDiagram` re-export from package root via `./svg` subpath | Consumers import `@vetwo/feed-workflow-learning/svg`        |

Key behaviors preserved:

- SVG is primary; PNG is generated via ImageMagick `convert` and is **non-fatal** (PNG failure emits a warning; SVG still produced).
- Deterministic SVG output (byte-identical for identical input).
- Validation via `validateWorkflow()` before rendering; invalid definitions still produce SVG with validation status reported.
- Shared design tokens consumed (no independent palettes/font sizes/spacing).

Exports map addition: `"./svg"` → `dist/svg/index.{js,d.ts}`; `tsup.config.ts` gained a `svg/index` entry (pdf-lib/fontkit still external).

Tests: `packages/workflow-learning/test/svg-diagram.test.ts` (single-workflow SVG/PNG, `generateAllDiagrams` SVG-only path, determinism, output paths).

---

## 3. Web Rendering Consumer Repoint

`app/learn/[workflowId]/page.tsx` previously imported the publishing model and `WorkflowId` type from Core via relative paths:

```
../../../packages/core/calc/workflow/schema
../../../packages/core/scripts/publishing-model
```

These were repointed to the canonical package:

```ts
import type {
  FormulaPresentation,
  PublishingModel,
  StepPresentation,
  WorkflowId,
} from '@vetwo/feed-workflow-learning';
import { buildPublishingModel, listPublishableWorkflows } from '@vetwo/feed-workflow-learning';
```

The new package exports all four types and both functions from its main entry with the **same signature** as Core (`buildPublishingModel({ workflowId, level })`, `listPublishableWorkflows(): WorkflowId[]`).

Root `package.json` gained `"@vetwo/feed-workflow-learning": "workspace:*"` and `pnpm install` linked it. `app/learn/page.tsx` already had no Core imports (no change needed).

### Equivalence verification (behavior preservation)

A comparison script built the publishing model for all 3 workflows × 3 levels via Core and via the new package and diffed the parsed JSON:

- `listPublishableWorkflows()` — identical (`["ANIMAL_STATUS","HORSE_DFI","NUTRIENT_REQUIREMENTS"]`).
- All 9 models — structurally identical; the **only** differing field is `generatedAt` (a timestamp from the two separate build calls, milliseconds apart). All content, steps, formulas, and `sourceHash` are identical.

So the repoint is behavior-preserving for Web rendering.

### Build verification

- `pnpm exec eslint "app/learn/[workflowId]/page.tsx"` — 0 errors (1 pre-existing `<img>` warning, unrelated).
- `pnpm exec tsc --noEmit` — no `app/learn` type errors (the new package's `dist/index.d.ts` resolves).
- `pnpm web:build` (`next build`) — **EXIT:0**; `/learn/[workflowId]` builds (dynamic, server-rendered on demand); all routes prerendered/optimized.

---

## 4. Verification Summary

| Check                                             | Result                               |
| ------------------------------------------------- | ------------------------------------ |
| `pnpm --dir packages/workflow-learning run test`  | 58 passed (5 files)                  |
| `pnpm --dir packages/workflow-learning run build` | ESM build OK (4 entries)             |
| Model equivalence Core vs new (9 models)          | identical except `generatedAt`       |
| `eslint` on repointed page                        | 0 errors                             |
| `tsc --noEmit` `app/learn`                        | no errors                            |
| `pnpm web:build`                                  | EXIT:0, `/learn/[workflowId]` builds |

---

## 5. Remaining Limitations

1. **Core local script copies remain** (`packages/core/scripts/diagram-generator.ts`, `design-tokens.ts`, `generate-diagrams.ts`). Per change safety they were not deleted/moved; Core cannot depend on the educational package, so Core consumers keep their local copies. Removal is deferred to Task 08.
2. **Core not repointed** — the one-way dependency rule forbids Core → educational. Web (root) is the only consumer repointed.
3. **Pre-existing tsup dts sourcemap error** at `validator.ts:59:35` affects both Core and the new package (documented, out of scope); `.d.ts` generated manually via `tsc`.
4. **PNG generation** depends on ImageMagick `convert` being available; failure is non-fatal by design (SVG-only fallback).

---

## Readiness for Task 06

Task 05 is complete. The SVG diagram generator and design system live in the new package, and the Web page consumes the canonical publishing model with verified equivalence and a clean production build. Task 06 (PDF & Educational Documents Extraction) follows, migrating `packages/core/scripts/pdf-generator.ts` and `educational-doc-generator.ts` to the new package with deterministic PDF timestamps and educational document generation.
