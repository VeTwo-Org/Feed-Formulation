# `@vetwo/design-tokens`

The canonical VeTwo token document and current web CSS compatibility layer.
`design-tokens.json` is the only maintained token definition. The CSS files
remain hand-maintained compatibility outputs until the later token generation
phase.

## Workspace usage

```ts
import designTokens from "@vetwo/design-tokens";
```

```css
@import "@vetwo/design-tokens/css";
```

The JSON entry preserves the existing top-level legacy fields while exposing
primitive definitions and complete light/dark semantic themes. `./css` exports
the existing web custom properties, and `./colors.css` exposes its neutral
primitive stylesheet.

## Validation

From the repository root:

```sh
pnpm tokens:validate
pnpm tokens:test
pnpm --filter @vetwo/design-tokens build
```

The package is static JSON and CSS, so its build validates the canonical
document and type-checks the validator without emitting duplicate copies. Run
`pnpm tokens:test` separately for the dedicated tests. The validator checks
token references, theme contract, and contrast requirements, then writes
deterministic reports to
`docs/design-tokens/contrast-report.json` and `.md`.
