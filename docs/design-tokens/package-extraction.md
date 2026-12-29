# Design Token Package Extraction

> **HISTORICAL / SUPERSEDED (2026-12-29, Roadmap Phase A).** `@vetwo/design-tokens` /
> `packages/design-tokens/` has been formally retired (it is deleted in the working
> tree and is not restored). The current token flow and validator are documented in
> [`../ui/design-system.md`](../ui/design-system.md) and
> [`../ui/token-governance-decision.md`](../ui/token-governance-decision.md).

## Result

The canonical VeTwo token definition is now owned by the workspace package
`@vetwo/design-tokens` at `packages/design-tokens/`. The package version matches
the canonical token document (`1.2.0`). The JSON document remains the single
maintained token source.

## Public package surface

- `@vetwo/design-tokens` and
  `@vetwo/design-tokens/design-tokens.json` expose the canonical JSON.
- `@vetwo/design-tokens/css` exposes the existing semantic CSS custom
  properties.
- `@vetwo/design-tokens/colors.css` exposes the monochrome primitive CSS.
- `@vetwo/design-tokens/package.json` exposes the package manifest.

The root web app declares a workspace dependency and now imports JSON through
the package root. `styles/globals.css` imports the package CSS export. Existing
CSS custom-property names and visual mappings are retained.

## Validation workflow

The validator and dedicated test suite live under `packages/design-tokens/src/`
and read the package-owned JSON. Root commands remain available as workspace
aliases:

- `pnpm tokens:validate`
- `pnpm tokens:test`
- `pnpm --filter @vetwo/design-tokens check-types`
- `pnpm --filter @vetwo/design-tokens lint`

Contrast reports continue to be written under `docs/design-tokens/`.

## Scope and limitations

This extracts the existing canonical data and web CSS compatibility layer into
a workspace package. It does not add CSS generation, platform adapters, a new
theme, or application-wide token migration. `tokens.css` is still maintained
manually and must be generated from the JSON in a later design-token phase.
The package is workspace-consumable; no publish or release was performed.

## Verification

Status: **SUCCESS**.

- `pnpm tokens:validate` — PASS; 64 contrast checks passed and 8 remained
  advisory, with no contrast failures.
- `pnpm tokens:test` — PASS; all 11 tests passed.
- `pnpm --filter @vetwo/design-tokens build` — PASS; the static package build
  validates the canonical file and type-checks the validation code.
- `pnpm --filter @vetwo/design-tokens lint` — PASS; ESLint printed its
  `no-html-link-for-pages` configuration warning because this package has no
  Next.js pages directory.
- `pnpm --filter @vetwo/design-tokens format:check` — PASS.
- `pnpm --filter @vetwo/design-tokens pack --dry-run` — PASS; package contents
  included the JSON, both CSS files, manifest, and README. The generated local
  tarball was removed.
- `pnpm web:build` — PASS; Next compiled the app and resolved the package JSON
  and CSS exports. Next reports that it skips TypeScript validation, so the
  package type check above was run separately.

No CSS generation or package publication was attempted.
