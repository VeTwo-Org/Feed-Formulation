# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Veterinary students are the primary audience. They use the site while studying feed formulation to understand how each species' nutritional priorities differ and how a formulation workflow moves from animal inputs to a defensible ration. The site is also useful as a quick reference for instructors and practitioners who need species-level formulation notes.

## Product Purpose

Feed Formulation is a species-specific reference and learning surface for veterinary feed formulation. It covers horse, dairy, beef, sheep, goat, layer poultry, broiler poultry, and rabbit, and connects species priorities to transparent workflow explanations, formulas, data provenance, and runtime trace evidence. Success means a student can find a species, understand what drives its ration design, and follow a formulation workflow without guessing how the numbers were produced.

## Positioning

Unlike a static feed table or a black-box calculator, the site pairs field-guide species references with educational workflow guides generated from the repository's canonical workflow definitions. Every workflow page shares one publishing model with the PDF study guides, so formulas, data sources, provenance, and trace examples stay consistent across formats.

## Operating Context

- Students move between a landing page, eight species reference pages, a learning hub, and individual workflow pages.
- Workflow pages offer three explanation levels: overview, standard, and deep-dive.
- The repository owns the canonical feed data packages, workflow definitions, educational metadata, diagrams, and PDF outputs.
- The site runs as a Next.js app at the project root and is developed alongside the `packages/core` formulation libraries.

## Capabilities and Constraints

- Species pages currently provide editorial reference content: category, scientific name, description, key facts, formulation focus, and feed types. They are not yet an interactive ration builder.
- The learning hub links to three publishable workflows: Animal Status Resolution, Nutrient Requirements Resolution, and Horse Daily Feed Intake.
- Workflow pages are generated from the shared publishing model and must not invent formulas, data sources, or runtime traces.
- The site supports light and dark themes, responsive layouts, and keyboard-accessible navigation.
- No fabricated testimonials, commercial claims, customer logos, or scientific values may be added for visual effect.

## Evidence on Hand

- Species reference content in `lib/species.ts`.
- Canonical workflow definitions, publishing models, and educational metadata in `packages/core/calc/workflow/`.
- Generated diagrams in `public/docs/diagrams/` and `docs/diagrams/`.
- Feed data packages under `packages/feed-data-*`.
- Workflow learning documentation under `docs/workflow-learning/` and `docs/educational/`.
- No customer case studies, pricing, or commercial proof assets exist in the repository.

## Product Principles

1. Make species differences legible before offering detail.
2. Keep every formula, data source, and trace answerable to its canonical origin.
3. Teach in layers: orientation first, then procedure, then implementation evidence.
4. Treat clarity as scientific rigor, not decoration.
5. Never imply live calculation or clinical advice that the current surface does not provide.

## Accessibility & Inclusion

- Maintain WCAG AA contrast for body and secondary text in both light and dark themes.
- Keep all controls keyboard reachable with visible focus states.
- Respect `prefers-reduced-motion`.
- Use semantic headings, landmarks, tables, and lists so screen-reader users can follow the same reading order as sighted readers.
