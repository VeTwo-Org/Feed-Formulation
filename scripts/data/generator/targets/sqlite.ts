/**
 * SQLite adapter: writes the shared relational projection into real,
 * portable SQLite database files (never SQL text with a `.sqlite`
 * extension).
 *
 * SQLite handling (explicitly NOT copied PostgreSQL DDL):
 * - No schema: tables live in `main` unqualified.
 * - Type mapping: text→TEXT, numeric→NUMERIC, integer→INTEGER,
 *   boolean→INTEGER (0/1). SQLite type affinity documented per column.
 * - `COMMENT ON` does not exist: table/column comments stay in the
 *   PostgreSQL scripts and the projection (docs), not in the .sqlite.
 * - `PRAGMA foreign_keys = ON` on the generation connection; enforcement
 *   is a per-connection setting — consumers must enable it too.
 * - Single `BEGIN IMMEDIATE … COMMIT` transaction; prepared statements
 *   with bound parameters (no literal escaping issues by construction).
 * - Failure safety: generate into `<final>.tmp-<pid>`, validate
 *   (integrity_check + foreign_key_check + row counts), then atomically
 *   rename. Failures unlink the temp file — no partial `.sqlite` output.
 */
import { renameSync, statSync, unlinkSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import type {
  RelationalModel,
  RelRow,
  RelTable,
  Scalar,
} from "../relational.js";
import { rowsForSpecies } from "../relational.js";

export interface SqliteResult {
  readonly scope: string;
  readonly fileName: string;
  readonly tables: number;
  readonly rows: number;
  readonly bytes: number;
}

function quoteIdent(name: string): string {
  return `"${name.replace(/"/g, '""')}"`;
}

function sqliteColumnType(
  kind: "text" | "numeric" | "integer" | "boolean",
): string {
  switch (kind) {
    case "text":
      return "TEXT";
    case "numeric":
      return "NUMERIC";
    case "integer":
      return "INTEGER";
    case "boolean":
      return "INTEGER";
  }
}

function toStored(
  kind: "text" | "numeric" | "integer" | "boolean",
  value: Scalar,
): number | string | null {
  if (value === null) return null;
  if (kind === "boolean") return value === true ? 1 : 0;
  if (typeof value === "boolean") return value ? 1 : 0;
  return value;
}

export function sqliteCreateTable(table: RelTable): string {
  const lines: string[] = [];
  for (const col of table.columns) {
    const nullable = table.pk.includes(col.name) ? false : col.nullable;
    lines.push(
      `  ${quoteIdent(col.name)} ${sqliteColumnType(col.kind)}${nullable ? "" : " NOT NULL"}`,
    );
  }
  lines.push(`  PRIMARY KEY (${table.pk.map(quoteIdent).join(", ")})`);
  for (const fk of table.fks) {
    lines.push(
      `  FOREIGN KEY (${fk.columns.map(quoteIdent).join(", ")}) REFERENCES ${quoteIdent(fk.refTable)} (${fk.refColumns.map(quoteIdent).join(", ")})`,
    );
  }
  for (const unique of table.uniques) {
    lines.push(`  UNIQUE (${unique.map(quoteIdent).join(", ")})`);
  }
  return `CREATE TABLE ${quoteIdent(table.name)} (\n${lines.join(",\n")}\n);`;
}

function sortRows(table: RelTable, rows: RelRow[]): RelRow[] {
  const key = (r: RelRow): string =>
    table.pk
      .map((c) => {
        const v = r.values[c];
        return typeof v === "number" ? `n:${v}` : `s:${String(v)}`;
      })
      .join("|");
  return [...rows].sort((a, b) =>
    key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0,
  );
}

export function writeSqliteFile(
  rel: RelationalModel,
  scope: string,
  outPath: string,
): SqliteResult {
  if (scope !== "all" && !rel.speciesIds.includes(scope)) {
    throw new Error(`sqlite: unknown species scope ${JSON.stringify(scope)}`);
  }
  const rows = scope === "all" ? [...rel.rows] : rowsForSpecies(rel, scope);
  const byTable = new Map<string, RelRow[]>();
  for (const row of rows) {
    let list = byTable.get(row.table);
    if (!list) {
      list = [];
      byTable.set(row.table, list);
    }
    list.push(row);
  }
  const tmpPath = `${outPath}.tmp-${process.pid}`;
  const db = new DatabaseSync(tmpPath);
  try {
    db.exec("PRAGMA foreign_keys = ON;");
    db.exec("BEGIN IMMEDIATE;");
    for (const table of rel.tables) {
      db.exec(sqliteCreateTable(table));
    }
    for (const table of rel.tables) {
      const tableRows = sortRows(table, byTable.get(table.name) ?? []);
      if (tableRows.length === 0) continue;
      const cols = table.columns.map((c) => c.name);
      const stmt = db.prepare(
        `INSERT INTO ${quoteIdent(table.name)} (${cols.map(quoteIdent).join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`,
      );
      for (const row of tableRows) {
        const kinds = new Map(table.columns.map((c) => [c.name, c.kind]));
        stmt.run(
          ...cols.map((c) =>
            toStored(kinds.get(c) ?? "text", row.values[c] ?? null),
          ),
        );
      }
    }
    for (const table of rel.tables) {
      for (const index of table.indexes) {
        db.exec(
          `CREATE INDEX IF NOT EXISTS ${quoteIdent(index.name)} ON ${quoteIdent(table.name)} (${index.columns.map(quoteIdent).join(", ")});`,
        );
      }
    }
    db.exec("COMMIT;");
    // Validate before publishing: integrity + FK enforcement + counts.
    const integrity = db.prepare("PRAGMA integrity_check;").all() as {
      integrity_check: string;
    }[];
    if (integrity.length !== 1 || integrity[0]?.integrity_check !== "ok") {
      throw new Error(
        `sqlite (${scope}): integrity_check failed: ${JSON.stringify(integrity)}`,
      );
    }
    const fkViolations = db
      .prepare("PRAGMA foreign_key_check;")
      .all() as unknown[];
    if (fkViolations.length > 0) {
      throw new Error(
        `sqlite (${scope}): ${fkViolations.length} foreign-key violations`,
      );
    }
    const counted = (
      db.prepare("SELECT COUNT(*) AS n FROM " + quoteIdent("meta")).get() as {
        n: number;
      }
    ).n;
    if (counted === 0) {
      throw new Error(`sqlite (${scope}): meta table empty after generation`);
    }
    db.close();
  } catch (err) {
    try {
      db.close();
    } catch {
      // Ignore close errors during failure cleanup.
    }
    try {
      unlinkSync(tmpPath);
    } catch {
      // Ignore missing temp file.
    }
    throw err;
  }
  renameSync(tmpPath, outPath);
  const bytes = statSync(outPath).size;
  return {
    scope,
    fileName: outPath.slice(outPath.lastIndexOf("/") + 1),
    tables: rel.tables.length,
    rows: rows.length,
    bytes,
  };
}
