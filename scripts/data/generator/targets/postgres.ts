/**
 * PostgreSQL adapter: renders the shared relational projection as
 * deterministic, executable PostgreSQL SQL (DDL + data).
 *
 * Dialect notes (PostgreSQL only — no multi-dialect compromise):
 * - `NUMERIC` for every nutrition number (exact decimals, no float drift).
 * - Realm schema `vetwo`; tables always schema-qualified.
 * - `DROP TABLE IF EXISTS` (reverse dependency order) before `CREATE TABLE`
 *   so files are re-runnable.
 * - Multi-row `INSERT` batches (500 rows) in PK order.
 * - `COMMENT ON` for tables/columns (domain clarity).
 * - String literals assume default `standard_conforming_strings = on`
 *   (backslashes literal; only `'` is doubled).
 */
import { createHash } from "node:crypto";
import type {
  RelationalModel,
  RelRow,
  RelTable,
  Scalar,
} from "../relational.js";
import { rowsForSpecies } from "../relational.js";

export const PG_SCHEMA = "vetwo";
export const PG_INSERT_BATCH = 500;
export const RELATIONAL_SCHEMA_VERSION = "2";

export interface PostgresArtifact {
  /** Path relative to the sql output root, e.g. `horse.sql`. */
  readonly relPath: string;
  readonly content: string;
  readonly tables: number;
  readonly rows: number;
}

export interface PostgresManifest {
  readonly generator: string;
  readonly generatorVersion: string;
  readonly relationalSchemaVersion: string;
  readonly dialect: "postgresql";
  readonly scope: string;
  readonly files: readonly {
    path: string;
    sha256: string;
    tables: number;
    rows: number;
  }[];
  readonly overallSha256: string;
}

function quoteIdent(name: string): string {
  return `"${name.replace(/"/g, '""')}"`;
}

function qualified(table: string): string {
  return `${quoteIdent(PG_SCHEMA)}.${quoteIdent(table)}`;
}

/** Deterministic PostgreSQL literal; only `'` is escaped (see module note). */
export function pgLiteral(value: Scalar, what: string): string {
  if (value === null) return "NULL";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new Error(`${what}: non-finite number cannot be a SQL literal`);
    }
    return String(value);
  }
  return `'${value.replace(/'/g, "''")}'`;
}

function pgColumnType(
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
      return "BOOLEAN";
  }
}

function createTable(table: RelTable): string {
  const lines: string[] = [];
  for (const col of table.columns) {
    const nullable = table.pk.includes(col.name) ? false : col.nullable;
    lines.push(
      `  ${quoteIdent(col.name)} ${pgColumnType(col.kind)}${nullable ? "" : " NOT NULL"}`,
    );
  }
  lines.push(`  PRIMARY KEY (${table.pk.map(quoteIdent).join(", ")})`);
  for (const fk of table.fks) {
    lines.push(
      `  FOREIGN KEY (${fk.columns.map(quoteIdent).join(", ")}) REFERENCES ${qualified(fk.refTable)} (${fk.refColumns.map(quoteIdent).join(", ")})`,
    );
  }
  for (const unique of table.uniques) {
    lines.push(`  UNIQUE (${unique.map(quoteIdent).join(", ")})`);
  }
  return `CREATE TABLE ${qualified(table.name)} (\n${lines.join(",\n")}\n);`;
}

function commentOn(table: RelTable): string[] {
  const out: string[] = [];
  if (table.comment) {
    out.push(
      `COMMENT ON TABLE ${qualified(table.name)} IS ${pgLiteral(table.comment, `${table.name} comment`)};`,
    );
  }
  for (const col of table.columns) {
    if (col.comment) {
      out.push(
        `COMMENT ON COLUMN ${qualified(table.name)}.${quoteIdent(col.name)} IS ${pgLiteral(col.comment, `${table.name}.${col.name} comment`)};`,
      );
    }
  }
  return out;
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

function insertBatches(table: RelTable, rows: RelRow[]): string[] {
  if (rows.length === 0) return [];
  const cols = table.columns.map((c) => c.name);
  const header = `INSERT INTO ${qualified(table.name)} (${cols.map(quoteIdent).join(", ")}) VALUES`;
  const out: string[] = [];
  for (let i = 0; i < rows.length; i += PG_INSERT_BATCH) {
    const chunk = rows.slice(i, i + PG_INSERT_BATCH);
    const tuples = chunk.map(
      (r) =>
        `  (${cols.map((c) => pgLiteral(r.values[c] ?? null, `${table.name}.${c}`)).join(", ")})`,
    );
    out.push(`${header}\n${tuples.join(",\n")};`);
  }
  return out;
}

function sha256Hex(content: string): string {
  return createHash("sha256").update(content, "utf-8").digest("hex");
}

function renderScope(
  rel: RelationalModel,
  scope: string,
  rows: RelRow[],
  generatorVersion: string,
): string {
  const byTable = new Map<string, RelRow[]>();
  for (const row of rows) {
    let list = byTable.get(row.table);
    if (!list) {
      list = [];
      byTable.set(row.table, list);
    }
    list.push(row);
  }
  const parts: string[] = [];
  parts.push(`-- VeTwo feed data (${scope}): PostgreSQL load script.`);
  parts.push(
    `-- Generated by scripts/data (pnpm data:generate) — do not edit by hand.`,
  );
  parts.push(
    `-- Generator version ${generatorVersion}; relational schema v${RELATIONAL_SCHEMA_VERSION}.`,
  );
  parts.push(
    `-- Load with: psql <db> -v ON_ERROR_STOP=1 -f ${scope === "all" ? "all" : scope}.sql`,
  );
  parts.push(`-- Re-runnable: drops precede creates; no timestamps anywhere.`);
  parts.push(`CREATE SCHEMA IF NOT EXISTS ${quoteIdent(PG_SCHEMA)};`);
  // Drops first, reverse dependency order.
  for (const table of [...rel.tables].reverse()) {
    parts.push(`DROP TABLE IF EXISTS ${qualified(table.name)};`);
  }
  for (const table of rel.tables) {
    parts.push(createTable(table));
  }
  for (const table of rel.tables) {
    parts.push(...commentOn(table));
  }
  for (const table of rel.tables) {
    parts.push(
      ...insertBatches(table, sortRows(table, byTable.get(table.name) ?? [])),
    );
  }
  for (const table of rel.tables) {
    for (const index of table.indexes) {
      parts.push(
        `CREATE INDEX IF NOT EXISTS ${quoteIdent(index.name)} ON ${qualified(table.name)} (${index.columns.map(quoteIdent).join(", ")});`,
      );
    }
  }
  return `${parts.join("\n")}\n`;
}

export function generatePostgresSql(
  rel: RelationalModel,
  opts?: { only?: readonly string[]; generatorVersion?: string },
): { artifacts: PostgresArtifact[]; manifest: PostgresManifest } {
  const generatorVersion = opts?.generatorVersion ?? rel.generatorVersion;
  const wanted = opts?.only ?? rel.speciesIds;
  const unknown = wanted.filter((id) => !rel.speciesIds.includes(id));
  if (unknown.length > 0) {
    throw new Error(`postgres: unknown species: ${unknown.join(", ")}`);
  }
  const artifacts: PostgresArtifact[] = [];
  const scopes =
    opts?.only !== undefined ? [...wanted] : ["all", ...rel.speciesIds];
  for (const scope of scopes) {
    const rows = scope === "all" ? [...rel.rows] : rowsForSpecies(rel, scope);
    const content = renderScope(rel, scope, rows, generatorVersion);
    artifacts.push({
      relPath: `${scope === "all" ? "all" : scope}.sql`,
      content,
      tables: rel.tables.length,
      rows: rows.length,
    });
  }
  const files = artifacts.map((a) => ({
    path: a.relPath,
    sha256: sha256Hex(a.content),
    tables: a.tables,
    rows: a.rows,
  }));
  const overall = createHash("sha256");
  for (const a of artifacts) {
    overall.update(a.relPath);
    overall.update("\n");
    overall.update(a.content);
    overall.update("\n");
  }
  const manifest: PostgresManifest = {
    generator: "scripts/data",
    generatorVersion,
    relationalSchemaVersion: RELATIONAL_SCHEMA_VERSION,
    dialect: "postgresql",
    scope: opts?.only !== undefined ? wanted.join(",") : "all",
    files,
    overallSha256: overall.digest("hex"),
  };
  return { artifacts, manifest };
}
