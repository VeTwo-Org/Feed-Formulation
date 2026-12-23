# @vetwo/feed-workflow-learning

Educational workflow learning system for feed formulation.

This package is the standalone extraction target for the educational workflow
system (workflow definitions, educational metadata, runtime traces, publishing
models, diagram/SVG/PDF generation, and validation). It depends on
`@vetwo/feed-core` only; the Core never depends on this package.

## Status

Task 02 (Standalone Package Foundation) complete — package foundation created.
The educational implementation remains in `@vetwo/feed-core` and will be
migrated here in subsequent tasks (Task 03+).

## Installation

This is a pnpm workspace package. Install from the repo root:

```bash
pnpm install
```

## Usage

```ts
import { getPackageInfo } from "@vetwo/feed-workflow-learning";

console.log(getPackageInfo());
```
