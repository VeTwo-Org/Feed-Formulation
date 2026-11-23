# Testing the data system

## Commands

```bash
pnpm data:test    # entire data suite: node:test via tsx (80 suites, 293 tests)
pnpm check        # Nx: typecheck + tests for all workspace packages
pnpm build:domain # regenerate all data outputs, then build all packages
```

`pnpm data:test` = `tsx --test scripts/data/*.test.ts`: every `*.test.ts`
directly under `scripts/data/` runs, old and new suites together.

## Suite inventory (`scripts/data/`)

| File(s)                                                                                                                | What is covered                                                                                      |
| ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `gen-engine.test.ts`                                                                                                   | Discovery, loader, validation, shared-conflict policy, canonical serialization                       |
| `gen-feednames.test.ts`                                                                                                | Feed-id convention (`Word_Word`), cross-species sameness, reference closure, no silent merges        |
| `gen-feedcatalog.test.ts`                                                                                              | Per-species catalogs: completeness, independence, explicit nulls, SQL-join equivalence               |
| `gen-model.test.ts`                                                                                                    | Canonical model: shared+species loading, aggregation of validation errors, source immutability       |
| `gen-merge.test.ts`                                                                                                    | Units overlay, shared-catalog embedding, feedUnits rule, no-shared-package                           |
| `gen-csv.test.ts`                                                                                                      | Serializer/escaping, table schemas, real values, skips, determinism                                  |
| `gen-relational.test.ts`                                                                                               | Table inventory, PKs/FKs, NUMERIC discipline, counts, isolation, determinism                         |
| `gen-postgres.test.ts`                                                                                                 | Literal escaping, DDL order/keys/types, batching, scoping, manifest stability                        |
| `gen-postgres-live.test.ts`                                                                                            | Real server round-trip — **skips explicitly without a reachable server**                             |
| `gen-no-pricing.test.ts`                                                                                               | Pricing removal: no price artifacts/columns/APIs anywhere, scientific values and catalogs preserved  |
| `gen-jsononly.test.ts`                                                                                                 | Generic JSON-only publishing mode: `.json` twin without a `.ts` module or index export               |
| `gen-fixtures.test.ts`                                                                                                 | Mock fixtures build/validate, mock-meta marking, production↔mock isolation, invalid-source rejection |
| `gen-source-registry.test.ts`                                                                                          | Every `data/**/*.json` is registry-declared (and every declaration exists)                           |
| `gen-sqlite.test.ts`                                                                                                   | Real file creation, schema mirror, values, scoping, integrity, FK enforcement, logical determinism   |
| `gen-crossformat.test.ts`                                                                                              | JSON↔CSV↔PostgreSQL↔SQLite value parity + `hash(data/)` immutability                                 |
| `gen-species.test.ts`                                                                                                  | Per-species conservation, manifests, beef/poultry rules, merged units/feeds                          |
| `gen-generation.test.ts`                                                                                               | Plan/write determinism, output confinement, unknown ids, malformed JSON                              |
| `gen-consumer.test.ts`                                                                                                 | Clean-room use of built `dist` (skips gracefully if not built)                                       |
| `integration.test.ts`                                                                                                  | Generated JSON consumability + core ration formulation end-to-end                                    |
| `discover/validate/schema/sync/forensics/units-*/organize/requirements-audit/feed-constraints/duplicateKeys/*.test.ts` | Legacy platform logic against tmp fixtures                                                           |

Style is `node:test` + `node:assert/strict` throughout (no vitest in
scripts). Assertions carry location messages; loud-failure paths are
tested, not just happy paths.

## Guarantees the suite enforces

- **Determinism:** double-plan, double-render, double-generate (incl. full
  `packages/`+`generated/` tree hash) and SQLite logical-dump equality.
- **Source immutability:** `hash(data/)` before/after generating every format.
- **Isolation:** species scopes, beef heifer/steer, poultry emptiness,
  per-species SQL/SQLite row subsets.
- **Precision:** exact numerics (9.1, 0.1/0.6, 3350) across all four formats.
- **No-pricing regression:** no price artifacts may reappear in canonical
  data, generator modules, package APIs, CSV or database outputs.
- **Safety:** output confinement (`packages/`, `generated/<csv|sql|sqlite>`,
  and the isolated `generated/mock/**` roots), unknown-species/scope
  rejection, no-partial-artifact behavior (SQLite tmp+rename; SQL rendered
  fully before any write).
- **Mock isolation:** mock data validates only in mock mode and production
  data only in production mode; mock runs cannot write into `packages/`
  and production runs cannot write into `generated/mock/`.

## Live PostgreSQL requirement

Only `gen-postgres-live.test.ts` needs a server (reachable instance +
database-creation rights; `PGHOST`/`PGPORT`/`PGUSER`/`PGDATABASE` apply).
Everywhere else, PostgreSQL validity is covered structurally (statement
order, keys, types, escaping, batching) without a server. If the live
test skips, that is reported in its skip reason — never a silent pass.

## Adding tests

New datasets: extend the species matrix (`gen-species`), merge rules
(`gen-merge`), CSV specs (`gen-csv`), relational plans
(`gen-relational`), and the parity set (`gen-crossformat`). New output
targets must consume the canonical model (or the relational projection)
directly — a test asserting independence from other targets' output is
the way to lock that in.
