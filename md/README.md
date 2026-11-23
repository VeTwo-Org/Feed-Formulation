# Data documentation index

Everything about the feed data in this repo: sources, generation, outputs,
schemas, and tests.

| File                  | Covers                                                                                |
| --------------------- | ------------------------------------------------------------------------------------- |
| `data-source.md`      | The canonical `data/` source tree: layout, files, conventions                         |
| `feed-names.md`       | Feed identifier normalization (`Word_Word`) and the `_Horse` rule                     |
| `feed-catalog.md`     | Per-species feed catalogs, static only (`feedCatalog` export)                         |
| `generator.md`        | The unified generator: model → JSON + CSV + databases, CLI, build wiring              |
| `relational-model.md` | The 23-table relational projection: tables, keys, FKs, mapping rules                  |
| `database-outputs.md` | `generated/sql/` (PostgreSQL) and `generated/sqlite/` (SQLite): use, load, guarantees |
| `legacy-pipeline.md`  | The older `scripts/data` platform (organize / units / forensics / audits)             |
| `testing.md`          | Test inventory (80 suites / 293 tests), commands, live-DB requirements                |

## Ten-second overview

```text
data/                                   ← canonical source (read-only, human-edited JSON)
  ↓  scripts/data/cli-generate.ts (pnpm data:generate:all)
  ├─→ packages/feed-data-*/            ← JSON+TS packages (publishable, zero-dep)
  ├─→ generated/csv/                   ← CSV tables + manifest.json
  ├─→ generated/sql/                   ← PostgreSQL scripts (all.sql + per-species)
  └─→ generated/sqlite/                ← real SQLite databases (all.sqlite + per-species)
```

- One canonical model is loaded and validated once; all four targets read it.
- Targets never read each other (`JSON → SQL` style chains do not exist).
- All generated output is deterministic (byte-identical re-runs) and never
  modifies `data/` (proven by hash in tests).
- `pnpm build` regenerates everything first, then builds all packages.
- `pnpm data:test` runs the whole data test suite (currently 293/293 green).
- `pnpm data:generate:mock` exercises the same pipeline against isolated
  synthetic fixtures under `scripts/data/fixtures/mock-data/`.
