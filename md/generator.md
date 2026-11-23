# Unified generator (`scripts/data/generator/`)

Plain scripts (no `package.json`, no build, no dependencies — `tsx` runs
them directly). Single entrypoint: the root `package.json` scripts.

## Architecture

```text
data/
  ↓ loader (loader.ts + discover.ts, read-only)
  ↓ validation (validate.ts: meta, shapes, constraint refs, conflicts)
  ↓ canonical model (model.ts: DataModel — shared files + per-species datasets)
  ↓ shared merge (merge.ts)
  ├─→ JSON  (generate.ts + emit.ts → packages/feed-data-*/)
  ├─→ CSV   (targets/csv.ts → generated/csv/)
  └─→ relational projection (relational.ts — see relational-model.md)
          ├─→ PostgreSQL (targets/postgres.ts → generated/sql/)
          └─→ SQLite     (targets/sqlite.ts → generated/sqlite/)
```

`--format all` loads once, validates once, builds the model once and the
relational projection once, then emits all four targets. Single-format runs
follow the same path (JSON-only reuses the identical planner via
`planAllFromModel`). Nothing is ever parsed out of another target's output.

## Merge rules (`merge.ts`)

- `units` = shared global sections overlaid with the species' own tables.
  A key collision with _different_ values fails loudly.
- `feeds` = the species' own table when declared, else the embedded shared
  catalog (poultry keeps its explicit `{}`).
- `feedUnits` travels with non-empty effective feeds.
- `feedCatalog` = derived static `{species, feeds: [{id, name}]}`.
- Everything else passes through byte-semantically untouched.

## JSON target (`packages/feed-data-*/`)

One zero-dependency package per species (`@vetwo/feed-data-<species>`):
readonly TS exports + raw-JSON twins (including legacy aliases such as
`minerals.json`) + `manifest.json` with `embeddedShared` provenance.
Datasets flagged `jsonOnly` get a `.json` twin, a manifest entry and a
package subpath export but **no** `.ts` module (no dataset uses the flag
today; the mechanism is generic and covered by `gen-jsononly.test.ts`).
7 packages, 167 files. There is deliberately no
shared package.

## CSV target (`generated/csv/`)

25 tables + `manifest.json`. Typed table builders (`recordMap`,
`nestedMap`, `matrix`, `rowGroups`, `constraints`, `unitsTable`) with
RFC4180 serialization. Intentionally-empty sources produce no table
(a logged `skip`, not a headers-only stub).

## CLI reference (`scripts/data/cli-generate.ts`)

```bash
pnpm data:generate                      # JSON packages (default format)
pnpm data:generate:csv                  # CSV (+ manifest.json)
pnpm data:generate:postgres             # PostgreSQL scripts (+ manifest.json)
pnpm data:generate:sqlite               # SQLite databases (+ manifest.json)
pnpm data:generate:all                  # all four targets, one model load
pnpm data:generate:mock                 # mock fixtures -> generated/mock/**
pnpm exec tsx scripts/data/cli-generate.ts -- --species horse
pnpm exec tsx scripts/data/cli-generate.ts -- --format sqlite --species beef
pnpm exec tsx scripts/data/cli-generate.ts -- --validate-only
pnpm exec tsx scripts/data/cli-generate.ts -- --source <dir>
pnpm exec tsx scripts/data/cli-generate.ts -- --mock --format all
```

Notes:

- Parameterized runs go through `pnpm exec tsx … -- …` because pnpm
  forwards a `--` separator verbatim into the script's argv.
- `--species` is repeatable; `--validate-only` writes nothing
  (for DB formats it still builds and checks the relational projection).
- Outputs are confined: JSON under `packages/`, CSV/SQL/SQLite under
  `generated/<csv|sql|sqlite>/`; anything else is refused.
- `--mock` reads `scripts/data/fixtures/mock-data/` (unless `--source`
  overrides) and writes under `generated/mock/packages` and
  `generated/mock/<csv|sql|sqlite>`. Production and mock roots never
  cross — a mock run cannot write into `packages/` and a production run
  cannot write into `generated/mock/`. See `scripts/data/fixtures/README.md`.

## Root scripts and build wiring

| Script                   | Command                                                                     |
| ------------------------ | --------------------------------------------------------------------------- |
| `data:generate`          | `tsx scripts/data/cli-generate.ts` (JSON)                                   |
| `data:generate:csv`      | `… --format csv`                                                            |
| `data:generate:postgres` | `… --format postgres`                                                       |
| `data:generate:sqlite`   | `… --format sqlite`                                                         |
| `data:generate:all`      | `… --format all`                                                            |
| `data:generate:mock`     | `… --mock` (fixtures → `generated/mock/**`)                                 |
| `build:domain`           | `pnpm data:generate:all && nx run-many -t build --projects=tag:domain:feed` |

`build:domain` regenerates first, then Nx builds in dependency order
(`feed-data-*` before `feed-core`, which declares `workspace:*` deps on
the horse/sheep data). Generation is deterministic, so unchanged sources
are Nx-cache-friendly.

## Versioning and manifests

- `dataVersion`: per-species `meta.json` (shared: `SHARED_DATA_VERSION`).
- `generatorVersion`: constant in `generate.ts`, recorded in every manifest.
- `relationalSchemaVersion`: constant in `targets/postgres.ts` (`"2"`).
- Every output carries a manifest (`manifest.json` files + per-package
  manifests + the `meta` SQL table). No timestamps anywhere — manifests
  are part of the determinism guarantee (re-runs are byte-identical,
  SQLite bytes included).

## Adding a species

1. Add `data/<id>/` (`meta.json` + datasets) — see `data-source.md`.
2. One adapter entry in `species.ts`.
3. CSV specs in `targets/csv.ts`.
4. Dataset plans in `relational.ts` (unknown shapes fail loudly — that is
   the safety net working, not a bug).
5. `pnpm data:generate:all`, build the package, extend `gen-*.test.ts`.
