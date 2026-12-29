# Design Tokens — Historical Documentation

**Status:** HISTORICAL / SUPERSEDED (2026-12-29, Roadmap Phase A)

Every file in this directory documents the retired `@vetwo/design-tokens` workspace
package (`packages/design-tokens/`) and its earlier `primitives` / `themes` JSON
schema and `tokens:*` commands. That package is intentionally deleted in the working
tree and will not be restored.

**Current reference:** [`docs/ui/design-system.md`](../ui/design-system.md) and the
governance decision [`docs/ui/token-governance-decision.md`](../ui/token-governance-decision.md).

**Current runtime authority:** `tokens/Color.css` → `tokens/tokens.css` →
`styles/globals.css`. `tokens/design-tokens.json` is a declarative catalogue validated
against the runtime CSS by `pnpm tokens:check` (tests: `pnpm tokens:test`).

**Current contrast matrix:** run `pnpm tokens:check -- --matrix` (68 runtime
text/control/focus checks in light and dark).

| File                             | Historical content                      | Status                                                  |
| -------------------------------- | --------------------------------------- | ------------------------------------------------------- |
| `phase-01-architecture-audit.md` | Audit of the old token architecture     | Historical — superseded by `docs/ui/ui-audit-report.md` |
| `phase-02-primitives.md`         | Old primitive token schema              | Historical — superseded                                 |
| `phase-03-semantic-system.md`    | Old semantic theme schema               | Historical — superseded                                 |
| `package-extraction.md`          | Old workspace package extraction plan   | Historical — package retired                            |
| `contrast-report.md`             | Old JSON-schema contrast report         | Historical — see `pnpm tokens:check -- --matrix`        |
| `contrast-report.json`           | Machine-readable old JSON-schema report | Historical artifact (left unmodified)                   |

Do not treat paths, commands, token names (`color.text.primary`, etc.), or package
imports referenced inside these historical files as current implementation guidance.
