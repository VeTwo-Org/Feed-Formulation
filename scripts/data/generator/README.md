# data generator (plain script, not a package)

Build-time generator: `data/` → four targets off one canonical model.

```text
data/
    ↓  (read-only source)
canonical model (model.ts: load once, validate once)
    ↓
    ├─→ JSON  (generate.ts → packages/feed-data-<species>/)
    ├─→ CSV   (targets/csv.ts → generated/csv/)
    └─→ relational projection (relational.ts: tables + rows)
            ├─→ PostgreSQL (targets/postgres.ts → generated/sql/)
            └─→ SQLite     (targets/sqlite.ts → generated/sqlite/)
```

Targets never re-read sources or each other. `--format all` loads once,
validates once, builds the model once and the relational projection once.

Run it only through the root scripts (the repo root `package.json` is the
single entrypoint):

```bash
pnpm data:generate                      # all species, JSON packages
pnpm data:generate:csv                  # CSV tables (+ manifest.json)
pnpm data:generate:postgres             # PostgreSQL scripts (+ manifest.json)
pnpm data:generate:sqlite               # SQLite databases (+ manifest.json)
pnpm data:generate:all                  # all four targets from one model
pnpm data:generate:mock                 # synthetic fixtures -> generated/mock/**
# parameterized runs bypass the npm wrapper (pnpm forwards `--` verbatim):
pnpm exec tsx scripts/data/cli-generate.ts -- --species horse
pnpm exec tsx scripts/data/cli-generate.ts -- --format sqlite --species beef
pnpm exec tsx scripts/data/cli-generate.ts -- --validate-only
pnpm exec tsx scripts/data/cli-generate.ts -- --mock --format all
```

`pnpm build` runs `data:generate:all` first, then builds every package.

## Layout

- `model.ts` — canonical model: load once, validate once.
- `merge.ts` — shared merge: units overlay, feeds embedding, feedUnits
  rule, and static feed catalogs for the JSON/CSV/db targets.
- `generate.ts` — JSON target: plan + write species packages.
- `relational.ts` — shared relational projection (domain mapping, once).
- `targets/csv.ts` — CSV target: table specs + RFC4180 serializer.
- `targets/postgres.ts` — PostgreSQL adapter: DDL + batched INSERT text.
- `targets/sqlite.ts` — SQLite adapter: real `.sqlite` via `node:sqlite`.
- `species.ts` — thin per-species adapters (dataset declarations).
- `canonical.ts`, `loader.ts`, `discover.ts`, `validate.ts`, `emit.ts`,
  `types.ts` — engine internals.
- `../cli-generate.ts` — the CLI wrapper (lives one level up with the
  other `scripts/data` CLIs).
- `../gen-*.test.ts` — test suite (`node:test`, runs via `pnpm data:test`).

There is no `package.json` here on purpose: no build, no publish, no
dependencies. `tsx` runs the TypeScript directly (`node:sqlite` is
built-in; no driver to install).

## Rules

- Sources are read-only; JSON writes stay under `packages/`, CSV under
  `generated/csv/`, SQL under `generated/sql/`, SQLite under
  `generated/sqlite/`. Mock runs (`--mock`) are confined to
  `generated/mock/**`; production and mock roots are mutually exclusive.
- No shared package: shared tables merge into species packages and are
  recorded in `manifest.embeddedShared`.
- Mode-aware sources: every species `meta.json` may carry `"mock": true`;
  `validateSourceMode` rejects mock-flagged sources in production runs and
  requires the flag on every source in mock runs (`--mock`).
- Deterministic output: sorted keys/rows/columns, no timestamps.
- Anything the projection cannot map fails loudly with a location —
  never guessed, never silently dropped.

## Relational projection (`relational.ts`)

One table per (species, dataset) with an identical schema in `all` and
per-species outputs — only row subsets differ:

- `species`, `meta` — registry + deterministic generation metadata.
- `feeds` — union catalog (shared 66 + horse 41, disjoint by feed id,
  `catalog_source` records provenance) + `species_feeds` junction
  (species membership, real FKs). No ×7 duplication.
- `feed_constraints` + `feed_constraint_limits` — horse entries and their
  named numeric limits (one limit-less entry keeps its entry row).
- `*_requirements` etc. — level columns (TEXT, lossless keys) + NUMERIC
  metric columns; `[min,max]` ranges become `<metric>_min/_max`;
  beef ration-option arrays gain `option_index` (source-array position);
  dairy intake matrices are unpivoted; sheep's two requirement shapes
  become `sheep_requirements` + `sheep_concentration_percent`
  (weight-direct rows use stage `''`).
- `shared_units` + `species_units` overlays (section/subgroup/key/value),
  `shared_feed_units` — units are never dropped, only relocated.
- Every table has a PK from stable domain ids; FKs only where the source
  establishes the relationship; secondary indexes only on FK lookup
  columns (`species_feeds.feed_id`, `feed_constraints.feed_id`,
  `feed_constraint_limits.feed_id`).
- No `JSONB`: every structure proved relationally mappable, so there is
  nothing left that needs it. (If a future dataset resists tables, JSONB
  is the documented escape hatch — not the default.)

## PostgreSQL (`generated/sql/`)

- `all.sql` + `<species>.sql` (own rows + referenced shared feeds + full
  shared units/feed-units + global meta). Same schema everywhere.
- Realm schema `vetwo`, `NUMERIC` for all nutrition numbers, `COMMENT ON`
  for tables/columns, `DROP TABLE IF EXISTS` (reverse order) before
  `CREATE TABLE` — files are deterministic and re-runnable.
- Multi-row `INSERT` batches of 500 in PK order. String literals assume
  default `standard_conforming_strings = on`.
- Load with: `psql <db> -v ON_ERROR_STOP=1 -f generated/sql/all.sql`
  (any PostgreSQL ≥ 12 works; no extensions required).
- Live round-trip test (`gen-postgres-live.test.ts`) needs a reachable
  server with database-creation rights and skips explicitly without one:
  it creates a temp database, loads `all.sql`, verifies 24 tables, row
  counts, values, 21 foreign keys and FK enforcement, then drops it.
  To run it where a server exists: `PGHOST/PGPORT/PGUSER/PGDATABASE`
  env apply; e.g. `psql -f generated/sql/all.sql` manually.

## SQLite (`generated/sqlite/`)

- `all.sqlite` + `<species>.sqlite`: real database files (never SQL text
  renamed). Same relational content as PostgreSQL, adapted:
  no schema qualification, `TEXT`/`NUMERIC`/`INTEGER` affinities,
  no `COMMENT ON`.
- Written transactionally (`BEGIN IMMEDIATE … COMMIT`) with bound
  parameters into `<final>.tmp-<pid>`, then validated
  (`integrity_check`, `foreign_key_check`, row counts) and atomically
  renamed. Failures leave no partial file.
- `PRAGMA foreign_keys = ON` is set on the generation connection;
  enforcement is per-connection, so consumers must enable it too.
- Open with any SQLite ≥ 3.35 client or `node:sqlite`.
- Byte-for-byte stability is not guaranteed across SQLite versions, so
  reproducibility is tested logically (schema + ordered rows + indexes),
  not by file hash.

## Cross-format parity

`gen-crossformat.test.ts` asserts representative values (horse Corn_Grain
cp 9.1, dairy 400 kg cp 318, beef heifer/100 dm 2.1, iodine 0.1/0.6,
maxFraction 0.5) across JSON, CSV, PostgreSQL text and live SQLite
queries, plus `hash(data)` immutability across full generation.

## Adding a species

1. Add `data/<id>/` with `meta.json` (`id`, `name`, `dataVersion`)
   and its dataset files.
2. Add one adapter entry in `species.ts` declaring the datasets.
3. Add its table specs to `CSV_SPECS` in `targets/csv.ts`.
4. Add its dataset plans to `relational.ts` (new shapes fail loudly
   until mapped — that is the safety net working).
5. Run `pnpm data:generate:all`, build, extend `gen-*.test.ts`.
