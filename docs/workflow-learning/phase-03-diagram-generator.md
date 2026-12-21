# Phase W3 — Workflow Diagram Generation (SVG + PNG)

Stable workflow identifier: `W3-DGM`

## A. Executive Summary

Phase W3 implements the Workflow Diagram Generator for the VeTwo Feed Formulation project's Workflow Learning & Execution Trace System. It consumes canonical Workflow Definitions (W2) and produces SVG workflow diagrams, with optional PNG rendering via ImageMagick. The generator is a standalone script in `@vetwo/feed-core` that imports from the canonical workflow definition schema and validation engine without introducing new dependencies or modifying any scientific calculations, APIs, or implementation code.

The generator produces three diagrams:

| Diagram                          | Workflow ID             | Output SVG                                | Output PNG                                | Steps | Species   |
| -------------------------------- | ----------------------- | ----------------------------------------- | ----------------------------------------- | ----- | --------- |
| Animal Status Resolution         | `ANIMAL_STATUS`         | `docs/diagrams/ANIMAL_STATUS.svg`         | `docs/diagrams/ANIMAL_STATUS.png`         | 7     | horse     |
| Nutrient Requirements Resolution | `NUTRIENT_REQUIREMENTS` | `docs/diagrams/NUTRIENT_REQUIREMENTS.svg` | `docs/diagrams/NUTRIENT_REQUIREMENTS.png` | 3     | all seven |
| Horse Daily Feed Intake          | `HORSE_DFI`             | `docs/diagrams/HORSE_DFI.svg`             | `docs/diagrams/HORSE_DFI.png`             | 4     | horse     |

## B. Architecture Decisions

### Generator Location

The diagram generator lives in `packages/core/scripts/diagram-generator.ts` with a CLI runner in `packages/core/scripts/generate-diagrams.ts`. Scripts (not package source) were chosen because:

- The generator is a documentation tooling artifact, not part of the published `@vetwo/feed-core` package.
- Scripts use `tsx` to run TypeScript directly, matching existing script conventions (e.g. `animal-status-e2e-runner.ts`, `dependency-graph.ts`).
- No new package, tsup entry, or pnpm-workspace change was required.

### Import Strategy

The generator imports types and `validateWorkflow` from relative paths (`../calc/workflow`), matching the existing script convention of importing from `../calc/...` rather than from the built `@vetwo/feed-core` package. This allows `tsx` to transpile and run without requiring a prior `tsup` build.

### Layout Algorithm

A level-based layered layout is used:

1. Steps are grouped by their explicit `order` field (1-based, sequential, no gaps per W2 validation).
2. Each order level is assigned a Y position: `TITLE_HEIGHT + level_index × LEVEL_HEIGHT`.
3. Within each level, nodes are centered horizontally with `NODE_WIDTH` and `NODE_PADDING_X` spacing.
4. Steps with `failureTransitions` get an "error" node placed to the right (`SIDE_BRANCH_OFFSET`) at the same Y level.
5. Edges are drawn as vertical lines from source node bottom to target node top, labeled "success" or "failure".

### Output Formats

- **SVG**: Primary output, generated directly from the diagram model. Contains all step titles, descriptions, inputs, outputs, formulas, data provenance indicators, edges with arrowheads, and a provenance legend.
- **PNG**: Generated from SVG via ImageMagick `convert` with `-density 150 -background none -resize 200%`. PNG generation failure does not block SVG output; a warning is printed and generation continues.

### Node Styling

Node types map from `operationType`:

| operationType  | Node Type             | Fill Color | Stroke Color |
| -------------- | --------------------- | ---------- | ------------ |
| validation     | validation / decision | #fff9e6    | #ffaa00      |
| lookup         | lookup                | #e6ffe6    | #00aa00      |
| calculation    | calculation           | #fff0e6    | #ff6600      |
| orchestration  | processing / decision | #e6f3ff    | #0066cc      |
| transformation | processing            | #e6f3ff    | #0066cc      |
| error          | error                 | #ffe6e6    | #cc0000      |

Failure transitions are rendered as red edges; success transitions as dark gray edges.

### Provenance Visualization

Data provenance categories (`canonical`, `generated`, `runtime`, `derived`) are shown:

- As a category tag `[category]` in the bottom-right corner of each node that has data sources.
- In a "Data Provenance" legend at the bottom of the diagram with color-coded swatches.

## C. Canonical Definition Contract Consumed

The generator reads `WorkflowDefinition` objects (W2 schema, `packages/core/calc/workflow/schema.ts`):

- **Steps**: Each step becomes a node. Step `title` and `description` are rendered as wrapped text within the node box. Step `order` determines Y level.
- **Transitions**: `successTransitions` and `failureTransitions` become directed edges with labels.
- **Inputs/Outputs**: Step `inputs` and `outputs` are rendered as `IN:` / `OUT:` lines within the node.
- **Formulas**: Step `formulas` are rendered as `F:` lines with expression and conversion details.
- **Data Provenance**: Step `dataSources` determine provenance category tags and legend entries.
- **Entry/Exit Points**: Used for documentation metadata but not visually distinguished beyond normal node rendering.

### Diagram Model

```
DiagramModel {
  workflowId: string
  name: string
  description: string
  domain: string
  version: string
  status: string
  supportedSpecies: string[]
  nodes: DiagramNode[]
  edges: DiagramEdge[]
  formulas: Array<{ stepId: string; formula: FormulaMetadata }>
  provenanceCategories: Set<string>
  width: number
  height: number
}
```

## D. Generation Process

### Validation First

Each definition is validated via `validateWorkflow()` before diagram generation. Invalid definitions produce a validation result with errors but still generate SVG output (the generator does not block on validation failure). The CLI reports validation status per diagram.

### Model Building

`buildDiagramModel(definition)` constructs the diagram model:

1. Groups steps by `order` into levels.
2. Assigns Y positions per level.
3. Creates error nodes for steps with `failureTransitions`.
4. Assigns X positions per level (centered within default width).
5. Builds edges from success/failure transitions.
6. Collects formulas and provenance categories.
7. Computes diagram width/height with margins.

### SVG Rendering

`renderSVG(model)` produces the SVG document:

1. XML declaration and `<svg>` root with `width`, `height`, `viewBox`.
2. `<defs>` with arrowhead marker and CSS styles for node types, edges, labels, legend.
3. Title, subtitle, and workflow identity text.
4. Edges rendered first (behind nodes).
5. Nodes rendered with rect, step ID, title, description, inputs/outputs, formulas, provenance tag.
6. Provenance legend (when data sources exist).

### PNG Rendering

`renderPNG(svgContent, outputPath, scale)`:

1. Writes SVG to a temp file.
2. Calls `convert -density 150 -background none -resize {scale*100}% temp.svg output.png` via ImageMagick.
3. Cleans up the temp SVG file.

### CLI

`generate-diagrams.ts` iterates all three canonical definitions, calls `generateDiagram()` for each, and reports results including validation status and output paths.

## E. Generated Artifacts

| Artifact                      | Path                                      | Format | Size    |
| ----------------------------- | ----------------------------------------- | ------ | ------- |
| Animal Status diagram         | `docs/diagrams/ANIMAL_STATUS.svg`         | SVG    | ~11 KB  |
| Animal Status diagram         | `docs/diagrams/ANIMAL_STATUS.png`         | PNG    | ~2.7 MB |
| Nutrient Requirements diagram | `docs/diagrams/NUTRIENT_REQUIREMENTS.svg` | SVG    | ~6.8 KB |
| Nutrient Requirements diagram | `docs/diagrams/NUTRIENT_REQUIREMENTS.png` | PNG    | ~1.6 MB |
| Horse DFI diagram             | `docs/diagrams/HORSE_DFI.svg`             | SVG    | ~7.4 KB |
| Horse DFI diagram             | `docs/diagrams/HORSE_DFI.png`             | PNG    | ~1.8 MB |

All SVGs are deterministic: identical input definitions produce byte-identical SVG output.

## F. Testing

### Test File

| File                                           | Tests | Description                                                                                                                    |
| ---------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------ |
| `packages/core/test/diagram-generator.test.ts` | 95    | Diagram model building, SVG rendering, PNG rendering, `generateDiagram` integration, cross-definition consistency, determinism |

### Test Results

| Suite                     | Status | Tests |
| ------------------------- | ------ | ----- |
| diagram-generator.test.ts | Pass   | 95    |

### Test Coverage

- **Model building**: workflow identity preservation, node count (steps + error nodes), unique step IDs, ordering, Y position assignment, node type mapping, error node creation, edge creation, edge target validity, edge direction, formula collection, provenance category collection, dimensions.
- **SVG rendering**: valid SVG structure, width/height/viewBox, title, description, step titles, step descriptions, step IDs, error node titles, provenance legend, formula expressions, deterministic output, XML escaping.
- **PNG rendering**: PNG file generation from SVG content, file existence, non-zero size.
- **generateDiagram integration**: SVG + PNG generation, validation result, SVG-only mode, output directory creation, invalid definition handling.
- **Cross-definition**: all definitions validate, all SVGs deterministic, SVGs reference correct workflow IDs.

## G. Integration

### Package.json

Added `diagrams:generate` script to `packages/core/package.json`:

```json
"diagrams:generate": "pnpm exec tsx scripts/generate-diagrams.ts"
```

### Build System

No tsup entry point changes: the generator is a script, not package source. No Bazel BUILD.bazel changes: scripts and tests under `scripts/` and `test/` are not part of Bazel globs (`calc/**/*.ts` and `test/**/*.test.ts` are covered, but `scripts/*.ts` and new test files are excluded from package build). The new test file follows the existing `test/**/*.test.ts` vitest include pattern.

### Output Directory

Diagrams are written to `docs/diagrams/` at the repository root, alongside the existing manual `horse-dfi-workflow.svg` reference.

## H. Mathematical Transparency

No mathematical calculations are performed by the diagram generator. All formula expressions, conversions, and values are preserved verbatim from the W2 canonical definitions (data provenance: Derived, as they are transformations of W2 definitions into visual form). The generator performs only layout, text wrapping, and SVG serialization — no arithmetic, unit conversion, or dimensional analysis.

## H. Visual Review & Design Quality

Per governance Section 6 (Design Review and Acceptance Gates), the following visual review was performed:

### Representative outputs inspected

| Diagram               | SVG inspected                             | PNG inspected                             | Viewing check        |
| --------------------- | ----------------------------------------- | ----------------------------------------- | -------------------- |
| ANIMAL_STATUS         | `docs/diagrams/ANIMAL_STATUS.svg`         | `docs/diagrams/ANIMAL_STATUS.png`         | 800×1861 SVG, 2× PNG |
| NUTRIENT_REQUIREMENTS | `docs/diagrams/NUTRIENT_REQUIREMENTS.svg` | `docs/diagrams/NUTRIENT_REQUIREMENTS.png` | 800×610 SVG, 2× PNG  |
| HORSE_DFI             | `docs/diagrams/HORSE_DFI.svg`             | `docs/diagrams/HORSE_DFI.png`             | 800×750 SVG, 2× PNG  |

### Design issues identified and resolution

| Issue                                                                                                                                                                                 | Severity | Resolution                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Text overflow**: Step description text extended beyond node box boundaries (e.g. ANIMAL_STATUS-01 node box was y=40–110 but text reached y=185).                                    | High     | Replaced fixed `NODE_HEIGHT=70` with dynamic content-measured node height (`measureNodeContentHeight()`). Each node's height is now computed from its title, description, input/output, formula, and provenance line counts, with padding. Verified: all text lines now fall within node box bounds. |
| **Independent inline styling**: Colors, typography, and spacing were hardcoded directly in `renderSVG()`, violating the Unified Educational Design System (no per-generator styling). | Medium   | Extracted all design tokens into `packages/core/scripts/design-tokens.ts` (shared color palette, typography scale, spacing, node dimensions). `renderSVG()` now consumes `generateSvgStyleBlock()`, `nodeTypeToStyle()`, and `nodeTypeToCssClass()` from the shared module.                          |
| **Level height overflow**: Fixed vertical level spacing (`LEVEL_HEIGHT=140`) could collide with taller nodes.                                                                         | Medium   | Level height is now computed as the maximum node height in that level plus `NODE_PADDING_Y`, preventing vertical overlap between levels.                                                                                                                                                             |

### Review checklist

- **Overflow/clipping**: Verified all text lines fall within node box bounds for all 3 diagrams. No clipping detected.
- **Layout/alignment**: Nodes are centered within each level; edges are vertical center-to-bottom lines; error nodes branch to the right.
- **Typography/contrast**: Uses shared design tokens (dark text #000000 on light fills, muted #555555 for descriptions, color-coded input #0066cc / output #00aa00 labels).
- **Formula presentation**: Formula expressions and unit conversions rendered in monospace within nodes, traceable to W2 canonical definitions.
- **Cross-format consistency**: SVG and PNG generated from the same model; PNG is a 2× scaled render of the SVG via ImageMagick.
- **Determinism**: SVG output is byte-identical for identical input (verified by tests).

## I. Limitations

1. **No graphviz binary**: A custom SVG generator was built instead of using `dot` or `ts-graphviz` runtime rendering because `dot`, `graphviz`, `inkscape`, and `rsvg-convert` are not available in this environment. ImageMagick `convert` is available for PNG generation.
2. **Simple layout**: The level-based layered layout does not minimize edge crossings or optimize node placement. Complex workflows with many branches may produce suboptimal layouts.
3. **Text wrapping**: Simple character-width-based wrapping; no font metrics measurement. Node heights are now dynamically computed from content to prevent overflow, but very long unbroken words may still exceed box width in edge cases.
4. **PNG depends on ImageMagick**: If `convert` is unavailable, PNG generation fails gracefully with a warning; SVG output is unaffected.
5. **No Web/PDF output**: Deferred to W6 (Web-based workflow representations and PDF study guides).
6. **No runtime tracing**: Deferred to W5.

## J. Change Safety

- Scientific calculations unchanged: no formulas, values, or units modified.
- No fabricated data: all implementation references verified against repository.
- No generated files manually modified: all diagrams generated from canonical definitions.
- No tracing side effects introduced into domain calculations.
- No secrets or sensitive runtime data exposed.
- Existing APIs, features, data preserved: only additive new files and one package.json script addition.
- No commits, merges, or pushes performed.
- Pre-existing working-tree changes preserved.
