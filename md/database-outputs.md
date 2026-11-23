# Database outputs

## PostgreSQL (`generated/sql/`)

8 scripts + `manifest.json`: `all.sql` (23 tables, 1577 rows) and one per
species (own rows + referenced shared feeds + full shared units/feed-units

- global meta; e.g. `horse.sql` 807 rows, `beef.sql` with heifer+steer and
  no horse feeds, `poultry.sql` schema-complete with no feed/requirement rows).

### File anatomy (deterministic order)

```text
header comments (generator, versions, load command — no timestamps)
CREATE SCHEMA IF NOT EXISTS "vetwo";
DROP TABLE IF EXISTS …      (reverse dependency order)
CREATE TABLE …              (inline PRIMARY KEY + FOREIGN KEYs)
COMMENT ON TABLE/COLUMN …   (domain clarity)
INSERT INTO … VALUES (...), …   (500-row batches, PK order)
CREATE INDEX IF NOT EXISTS …(FK lookup indexes only)
```

### Dialect notes (PostgreSQL only, no compromise)

- Realm schema `vetwo`, always qualified. `NUMERIC` for every nutrition
  number, `INTEGER` for `option_index`, `TEXT` otherwise.
- 22 foreign-key constraints; re-runnable files (drops precede creates).
- String literals assume default `standard_conforming_strings = on`
  (backslashes literal, only `'` doubled) — tested with quotes,
  apostrophes, unicode, newlines, backslashes, NULLs, booleans.
- No extensions required; any PostgreSQL ≥ 12 loads it.

### Loading

```bash
psql <db> -v ON_ERROR_STOP=1 -f generated/sql/all.sql
```

Per-species files are standalone (load one into an empty database), not
composable — each carries its own drops.

### Live round-trip test

`scripts/data/gen-postgres-live.test.ts` is a real integration test that
**skips explicitly without a server** (it does not fake results): it
creates a temp database, loads `all.sql`, verifies 23 tables, row counts
(107 feeds, 371 junctions), values (Corn_Grain cp 9.1, heifer/steer,
iodine 0.1/0.6), 22 foreign keys plus live FK-enforcement, then drops the
database. Our dev server is up but peer-auth blocks all roles, so it
skips here. To run it where a server exists, `PGHOST`/`PGPORT`/`PGUSER`/
`PGDATABASE` env apply; manual equivalent is the `psql -f` above.

## SQLite (`generated/sqlite/`)

8 real database files + `manifest.json`: `all.sqlite` (23 tables,
1577 rows) and one per species with the same scoping rules as the SQL
files. These are portable SQLite databases — never SQL text renamed.

### Generation guarantees

- Same relational content as PostgreSQL, adapted: no schema
  qualification, `TEXT`/`NUMERIC`/`INTEGER` affinities
  (booleans → 0/1), no `COMMENT ON`.
- One `BEGIN IMMEDIATE … COMMIT` transaction with bound parameters
  (no literal-escaping issues by construction).
- Written to `<final>.tmp-<pid>`, validated (`integrity_check`,
  `foreign_key_check`, row counts), then atomically renamed. Failures
  unlink the temp file — no partial `.sqlite` is ever presented.
- `PRAGMA foreign_keys = ON` is set on the generation connection, but
  enforcement is per-connection: **consumers must enable it too**.
- Binary byte-stability across SQLite versions is not promised;
  reproducibility is tested logically (schema + ordered rows + indexes),
  not by file hash.

### Opening and querying

Any SQLite ≥ 3.35 client, or from Node (built-in, no driver install):

```js
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('generated/sqlite/all.sqlite');
db.exec('PRAGMA foreign_keys = ON;');
db.prepare('SELECT cp FROM feeds WHERE feed_id = ?').get('Corn_Grain'); // 9.1
db.prepare('SELECT DISTINCT subtype FROM beef_requirements').all(); // heifer, steer
db.close();
```

## Cross-format parity

`gen-crossformat.test.ts` asserts the same representative facts across
JSON twins, CSV, PostgreSQL text and live SQLite queries
(Corn_Grain cp 9.1, Yellow_Corn 7.7/3350, dairy 400 kg cp 318,
beef heifer/100 dm 2.1, iodine 0.1/0.6, maxFraction 0.5) plus
`hash(data/)` immutability across full generation of every format.
