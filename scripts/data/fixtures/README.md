# Test fixtures

Synthetic source trees used by the generator test suite. They are **not**
canonical data and are never read by a production run.

## `mock-data/`

A complete, shape-conformant mock source root (mirrors `data/`): the shared
files plus every species and every registry-declared dataset. It exists so
the whole generation pipeline — discovery, loading, validation, model
build, merge, every target — can be exercised end to end without touching
real data.

- Every feed id follows the canonical `Word_Word` rule.

### Generating from it

```sh
pnpm data:generate:mock                                   # JSON -> generated/mock/packages
pnpm exec tsx scripts/data/cli-generate.ts --mock --format all
pnpm exec tsx scripts/data/cli-generate.ts --mock --validate-only
```

Mock output is fully isolated under `generated/mock/` and is gitignored.
Production (`--source data`, the default) writes under `packages/` and
`generated/`; the two never cross. Every mock species `meta.json` carries
`"mock": true`, and `validateSourceMode` enforces both directions:
production generation **rejects** any flagged source, and mock generation
**requires** every loaded source to be flagged — so synthetic data can
never slip into a production run and production data can never overwrite
a shipped package.
