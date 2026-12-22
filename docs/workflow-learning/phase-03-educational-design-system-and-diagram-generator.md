# Phase W3 — Educational Design System & Professional Workflow Diagram Generator

Stable workflow identifier: `W3-DGM`

## A. Executive Summary

Phase W3 implements the first professional visual publishing layer of the VeTwo Feed Formulation Workflow Learning & Execution Trace System. It consists of two equally important deliverables:

1. **Educational Design System** — a shared, centralized visual language (typography, color, spacing, semantic components) consumed by all workflow-learning generators (SVG, PNG, Web, PDF).
2. **Workflow Diagram Generator** — converts canonical Workflow Definitions (W2) into high-quality SVG and PNG educational diagrams.

The generator consumes canonical workflow definitions from `@vetwo/feed-core` (`./workflow`) and produces professional educational diagrams for three verified workflows:

| Workflow ID             | Name                             | SVG                                       | PNG                                       | Steps |
| ----------------------- | -------------------------------- | ----------------------------------------- | ----------------------------------------- | ----- |
| `ANIMAL_STATUS`         | Animal Status Resolution         | `docs/diagrams/ANIMAL_STATUS.svg`         | `docs/diagrams/ANIMAL_STATUS.png`         | 7     |
| `NUTRIENT_REQUIREMENTS` | Nutrient Requirements Resolution | `docs/diagrams/NUTRIENT_REQUIREMENTS.svg` | `docs/diagrams/NUTRIENT_REQUIREMENTS.png` | 3     |
| `HORSE_DFI`             | Horse Daily Feed Intake          | `docs/diagrams/HORSE_DFI.svg`             | `docs/diagrams/HORSE_DFI.png`             | 4     |

Visual quality, educational readability, and technical correctness are equally mandatory acceptance criteria. Scientific calculations, domain logic, and public APIs are unchanged.

## B. Educational Design System

### B.1 Design Principles

- **Design-first**: Visual and educational quality is mandatory, equal to technical correctness.
- **Unified system**: One design system for all output formats (SVG, PNG, Web, PDF). No per-generator styling.
- **Editorial/scientific aesthetic**: Clean, calm, organized, academically credible. Whitespace and typography do the organizational work.
- **Semantic fidelity**: Visual meaning comes from the canonical workflow definition, not from appearance alone.
- **No fabrication**: Missing information is represented as incomplete; no values are invented to make a diagram look complete.

### B.2 Typography Tokens

| Token         | Size | Weight    | Usage                                      |
| ------------- | ---- | --------- | ------------------------------------------ |
| `fontDisplay` | 20px | bold      | Diagram title                              |
| `fontSection` | 14px | bold      | Section headings                           |
| `fontBody`    | 11px | regular   | Body text, descriptions                    |
| `fontCaption` | 9px  | regular   | Captions, step IDs, provenance tags        |
| `fontLabel`   | 10px | regular   | Edge labels, input/output labels           |
| `fontFormula` | 11px | monospace | Mathematical expressions, unit conversions |

Line heights: `1.5` for body, `1.4` for captions, `1.6` for formulas.

Font family: `sans-serif` (system), `monospace` for formulas. No external fonts introduced.

### B.3 Color Tokens

**Semantic node colors:**

| Component           | Fill      | Stroke    | Usage                      |
| ------------------- | --------- | --------- | -------------------------- |
| Input/Processing    | `#e6f3ff` | `#0066cc` | Data intake, orchestration |
| Lookup              | `#e6ffe6` | `#00aa00` | Data retrieval             |
| Calculation         | `#fff0e6` | `#ff6600` | Mathematical computation   |
| Validation/Decision | `#fff9e6` | `#ffaa00` | Validation, branching      |
| Output/Terminal     | `#e6ffe6` | `#00aa00` | Results, exit points       |
| Error               | `#ffe6e6` | `#cc0000` | Failure paths              |

**Text colors:**

| Token         | Value     | Usage                        |
| ------------- | --------- | ---------------------------- |
| `textMain`    | `#000000` | Primary text                 |
| `textMuted`   | `#555555` | Descriptions, secondary text |
| `textStepId`  | `#666666` | Step identifiers             |
| `textFormula` | `#333333` | Formula expressions          |
| `inputLabel`  | `#0066cc` | Input lines                  |
| `outputLabel` | `#00aa00` | Output lines                 |

**Provenance colors:**

| Category  | Color     | Usage                       |
| --------- | --------- | --------------------------- |
| Canonical | `#0066cc` | Authoritative source data   |
| Generated | `#00aa00` | Generated representations   |
| Runtime   | `#ffaa00` | Execution-time values       |
| Derived   | `#cc00cc` | Computed/transformed values |

**Edge colors:**

| Type    | Color     | Usage                   |
| ------- | --------- | ----------------------- |
| Success | `#333333` | Normal execution flow   |
| Failure | `#cc0000` | Error/conditional paths |

### B.4 Spacing & Layout Tokens

| Token               | Value   | Usage                                     |
| ------------------- | ------- | ----------------------------------------- |
| `margin`            | 60px    | Canvas/page margin                        |
| `nodeWidth`         | 220px   | Standard node box width                   |
| `nodeMinHeight`     | 70px    | Minimum node box height                   |
| `nodePaddingX`      | 60px    | Horizontal spacing between nodes          |
| `nodePaddingY`      | 80px    | Vertical spacing between levels           |
| `innerPaddingX`     | 8px     | Internal horizontal padding               |
| `innerPaddingY`     | 8px     | Internal vertical padding                 |
| `levelHeight`       | dynamic | Level height = max node height + paddingY |
| `sideBranchOffset`  | 260px   | Error node horizontal offset              |
| `titleHeight`       | 40px    | Header area height                        |
| `legendHeight`      | 100px   | Legend area height                        |
| `sectionGap`        | 4px     | Gap between content sections              |
| `titleLineGap`      | 2px     | Gap after title lines                     |
| `formulaLineHeight` | 16px    | Formula line spacing                      |

Corner radius: `6px` for nodes, `4px` for legend boxes. Border thickness: `2px` for nodes, `1px` for legend.

### B.5 Semantic Component Definitions

| Component              | Visual Treatment                              | Semantic Source                                                    |
| ---------------------- | --------------------------------------------- | ------------------------------------------------------------------ |
| Workflow start / input | Node with `IN:` lines                         | Step `inputs` where `source: "caller"`                             |
| Data retrieval         | Lookup node style                             | `operationType: "lookup"`                                          |
| Validation             | Validation/decision node style                | `operationType: "validation"`                                      |
| Processing             | Processing node style                         | `operationType: "processing"` or `"orchestration"`                 |
| Calculation            | Calculation node style with formula lines     | `operationType: "calculation"`                                     |
| Decision               | Decision node style with multiple transitions | `successTransitions.length > 1` or `failureTransitions.length > 0` |
| Branch                 | Edge labeled "success" / "failure"            | Step transition arrays                                             |
| Output                 | Output node style                             | Step `outputs`                                                     |
| Error                  | Error node style, red                         | Step `failureTransitions.length > 0`                               |
| Data source            | Provenance tag `[category]` bottom-right      | Step `dataSources`                                                 |
| Formula                | `F:` monospace line inside node               | Step `formulas`                                                    |
| Important note         | Description text inside node                  | Step `description`                                                 |
| Warning                | Not currently used (reserved)                 | N/A                                                                |
| Result summary         | Output lines inside node                      | Step `outputs`                                                     |

### B.6 Accessibility & Contrast

- Text contrast: ≥ 4.5:1 against background (verified visually for main text #000000 on light fills).
- Meaning is not communicated through color alone (step IDs, labels, and provenance tags accompany color coding).
- SVG `title`/`desc` elements not yet implemented (deferred limitation).
- Text remains selectable and scalable in SVG viewers.

### B.7 Extension Rules for Future Generators

1. All generators must consume tokens from `packages/core/scripts/design-tokens.ts`.
2. No independent color palettes, font sizes, or spacing values may be introduced.
3. New semantic components must be added to the design tokens, not hardcoded in generators.
4. Formula presentation must follow the structured educational format (Section C.4).
5. Provenance categories must use the centralized provenance color tokens.
6. SVG output must remain deterministic and valid.

## C. Diagram Generator Architecture

### C.1 Pipeline

```
Canonical Definition → Validation → Diagram Model → Layout → SVG → PNG
```

1. **Workflow definition adapter** — imports `WorkflowDefinition` from `../calc/workflow`.
2. **Diagram model builder** (`buildDiagramModel()`) — constructs `DiagramModel` with measured node heights, edges, formulas, provenance.
3. **Semantic component mapping** (`nodeTypeToCssClass()`, `nodeTypeToStyle()`) — maps operation types to design token styles.
4. **Layout engine** — level-based layered layout; dynamic level heights from max node height.
5. **Connector routing** — vertical center-to-bottom edges, labeled "success"/"failure".
6. **Typography & text measurement** — character-width-based wrapping; dynamic node height from content.
7. **SVG renderer** (`renderSVG()`) — produces deterministic SVG from design tokens.
8. **PNG renderer** (`renderPNG()`) — ImageMagick `convert` from SVG.
9. **Output validation** — `validateWorkflow()` before generation; validation status reported.

### C.2 Layout Strategy

- **Default direction**: Top-to-bottom (levels ordered by step `order`).
- **Levels**: Each step order is a vertical level; Y position accumulates max node height + padding.
- **Horizontal centering**: Nodes centered within each level.
- **Error nodes**: Branched to the right with `sideBranchOffset`.
- **Connectors**: Vertical lines from source bottom to target top; failure edges in red.

Known limitations: level-based layout does not minimize edge crossings for complex branching workflows.

### C.3 Node Composition

Each node displays information by importance:

1. Step ID (top-left, small, muted)
2. Step title (centered, bold)
3. Short educational description (centered, muted, smaller)
4. Inputs / Outputs (left-aligned, color-coded `IN:` / `OUT:`)
5. Formula / conversion details (monospace, when present)
6. Provenance tag (bottom-right, `[category]`)

Progressive disclosure: not all metadata fields are shown in every node; detailed explanations live in W4 documentation.

### C.4 Formula Presentation

Formulas inside nodes show:

1. Expression (`F: <expression>`)
2. Unit conversions (`<fromUnit> → <toUnit>: <operation>`)

Full educational formula treatment (purpose, symbols, substitution, intermediate values, final result) is deferred to W4 documentation generation, which will render from the same `FormulaMetadata` in W2 definitions.

### C.5 Data Provenance Visualization

- Each step with `dataSources` shows a provenance tag `[category]` (bottom-right of node).
- Legend at bottom of diagram lists all provenance categories with color swatches.
- Categories use centralized provenance color tokens.

## D. Generated Artifacts

| Artifact                      | Path                                      | Format         |
| ----------------------------- | ----------------------------------------- | -------------- |
| Animal Status diagram         | `docs/diagrams/ANIMAL_STATUS.svg`         | SVG            |
| Animal Status diagram         | `docs/diagrams/ANIMAL_STATUS.png`         | PNG (2× scale) |
| Nutrient Requirements diagram | `docs/diagrams/NUTRIENT_REQUIREMENTS.svg` | SVG            |
| Nutrient Requirements diagram | `docs/diagrams/NUTRIENT_REQUIREMENTS.png` | PNG (2× scale) |
| Horse DFI diagram             | `docs/diagrams/HORSE_DFI.svg`             | SVG            |
| Horse DFI diagram             | `docs/diagrams/HORSE_DFI.png`             | PNG (2× scale) |

Source files:

- `packages/core/scripts/design-tokens.ts` — shared design tokens
- `packages/core/scripts/diagram-generator.ts` — core generator
- `packages/core/scripts/generate-diagrams.ts` — CLI runner
- `packages/core/test/diagram-generator.test.ts` — 95 tests

## E. Commands

```bash
# Generate all workflow diagrams (SVG + PNG)
pnpm --dir packages/core diagrams:generate

# The script is:
#   pnpm exec tsx scripts/generate-diagrams.ts
```

Output is written to `docs/diagrams/` at the repository root.

## F. Testing

| Suite                       | Tests | Status |
| --------------------------- | ----- | ------ |
| `diagram-generator.test.ts` | 95    | Pass   |

Test coverage: model building, SVG rendering, PNG rendering, `generateDiagram` integration, cross-definition consistency, determinism, invalid definition handling.

All 955 core package tests pass. Typecheck passes. Prettier formatting passes.

## G. Visual QA Findings

### Visual inspection performed

All three generated SVGs were inspected as rendered text content:

1. **ANIMAL_STATUS.svg** (800×1861) — 7 nodes, vertical flow, canonical provenance tag present.
2. **NUTRIENT_REQUIREMENTS.svg** (800×610) — 3 nodes, compact, canonical provenance tag present.
3. **HORSE_DFI.svg** (800×750) — 4 nodes, vertical flow, formula expression shown, canonical + generated provenance tags present.

### Design issues identified and fixed

| Issue                                                                             | Severity | Resolution                                                                                                       |
| --------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------- |
| **Text overflow**: Description text extended beyond node box boundaries.          | High     | Dynamic node height computed from content via `measureNodeContentHeight()`. All text now fits within node boxes. |
| **Independent inline styling**: Colors/typography hardcoded in `renderSVG()`.     | Medium   | Extracted to `design-tokens.ts`; `renderSVG()` consumes shared tokens via `generateSvgStyleBlock()`.             |
| **Level overflow**: Fixed vertical level spacing could collide with taller nodes. | Medium   | Level height now = max node height in level + `NODE_PADDING_Y`.                                                  |

### Remaining limitations

1. **No graphviz binary**: Custom SVG generator used instead of `dot`/`ts-graphviz` runtime rendering (graphviz binaries unavailable).
2. **Simple layout**: Level-based layout does not minimize edge crossings for complex branching.
3. **Text wrapping**: Character-width-based approximation; no font metrics measurement.
4. **No Web/PDF output**: Deferred to W6.
5. **No runtime tracing**: Deferred to W5.
6. **No SVG `title`/`desc` accessibility elements**: Deferred limitation.
7. **Formula presentation**: In-node formulas show expression and conversions only; full educational treatment (symbols, substitution, intermediate values) deferred to W4.

## H. Change Safety

- Scientific calculations unchanged: no formulas, values, or units modified.
- No fabricated data: all implementation references verified against repository.
- No generated files manually modified: all diagrams generated from canonical definitions.
- No tracing side effects introduced into domain calculations.
- No secrets or sensitive runtime data exposed.
- Existing APIs, features, data preserved: only additive new files.
- No commits, merges, or pushes performed.
- Pre-existing working-tree changes preserved.

## I. Confirmation

- Canonical Workflow Definitions (W2) remain the single source of truth.
- No scientific data or domain logic was changed.
- Diagram model is derived entirely from W2 canonical definitions.
- No independent workflow definitions created for diagrams.
