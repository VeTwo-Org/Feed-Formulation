import { createHash } from "node:crypto";
import type { DataModel } from "../model.js";

/**
 * CSV output target: renders explicit, schema-stable tables from the
 * canonical model. Never reads sources, never re-validates — the model
 * arrives loaded and validated.
 */

// ---------------------------------------------------------------------------
// Scalar conversion + RFC4180 serialization (no naive joins anywhere).
// ---------------------------------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isScalar(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  );
}

/** Null/missing → empty; booleans → true/false; numbers plain; arrays of scalars joined. */
export function cellValue(value: unknown, path: string): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    for (const item of value) {
      if (!isScalar(item) || item === null || item === undefined) {
        throw new Error(
          `CSV cannot represent non-scalar array item at ${path} — declare an explicit table mapping instead`,
        );
      }
    }
    return value
      .filter((item) => item !== null && item !== undefined)
      .map((item) => String(item))
      .join(";");
  }
  throw new Error(
    `CSV cannot represent nested object at ${path} — declare an explicit table mapping instead`,
  );
}

export function escapeCell(cell: string): string {
  if (/[",\n\r]/.test(cell)) {
    return `"${cell.replace(/"/g, '""')}"`;
  }
  return cell;
}

export function serializeCsv(
  header: readonly string[],
  rows: readonly (readonly string[])[],
): string {
  const lines = [header.map(escapeCell).join(",")];
  for (const row of rows) {
    if (row.length !== header.length) {
      throw new Error(
        `CSV row has ${row.length} cells but header has ${header.length}`,
      );
    }
    lines.push(row.map(escapeCell).join(","));
  }
  return lines.join("\n") + "\n";
}

// ---------------------------------------------------------------------------
// Table specs: explicit per-dataset mappings. No generic flattening.
// ---------------------------------------------------------------------------

export type TableKind =
  | "recordMap"
  | "nestedMap"
  | "rowGroups"
  | "matrix"
  | "constraints"
  | "unitsTable";

export interface TableSpec {
  /** Output file name, e.g. `requirements.csv`. */
  readonly table: string;
  /** Model dataset export this table reads, e.g. `requirements`. */
  readonly dataset: string;
  /** Path within the dataset value; [] = whole value. */
  readonly subpath: readonly string[];
  readonly kind: "recordMap" | "nestedMap" | "rowGroups" | "matrix";
  /** Level column names, one per nesting depth (nestedMap / rowGroups). */
  readonly levels: readonly string[];
  /**
   * nestedMap only: accept records shallower than `levels` (trailing level
   * cells stay empty). Opt-in per table — ragged source structure must be
   * a conscious decision, documented at the call site.
   */
  readonly ragged?: boolean;
  /** First column name for recordMap (the id column). */
  readonly idColumn?: string;
  /** rowGroups only: key holding the row arrays (e.g. `requirements`). */
  readonly innerPath?: readonly string[];
  /** rowGroups only: column holding the group name (e.g. `subtype`). */
  readonly groupColumn?: string;
}

export interface ConstraintsSpec {
  readonly table: string;
  readonly subpath: readonly string[];
}

export interface UnitsSpec {
  readonly table: string;
  /** Model dataset export holding the table, e.g. `units`. */
  readonly dataset: string;
  readonly subpath: readonly string[];
}

export interface SpeciesCsvSpec {
  readonly tables: readonly TableSpec[];
  readonly constraints?: ConstraintsSpec;
  /** Units tables (source file implicit: units dataset, then feed-units). */
  readonly units: readonly UnitsSpec[];
}

function nestedMapLevels(levels: readonly string[]): readonly string[] {
  return levels;
}

const recordMap = (
  table: string,
  dataset: string,
  subpath: readonly string[],
  idColumn: string,
): TableSpec => ({
  table,
  dataset,
  subpath,
  kind: "recordMap",
  levels: [],
  idColumn,
});

const nestedMap = (
  table: string,
  dataset: string,
  subpath: readonly string[],
  levels: readonly string[],
  ragged = false,
): TableSpec => ({
  table,
  dataset,
  subpath,
  kind: "nestedMap",
  levels: nestedMapLevels(levels),
  ragged,
});

const rowGroups = (
  table: string,
  dataset: string,
  subpath: readonly string[],
  groupColumn: string,
  innerPath: readonly string[],
  levels: readonly string[],
): TableSpec => ({
  table,
  dataset,
  subpath,
  kind: "rowGroups",
  levels,
  groupColumn,
  innerPath,
});

const matrix = (
  table: string,
  dataset: string,
  subpath: readonly string[],
  idColumn: string,
): TableSpec => ({
  table,
  dataset,
  subpath,
  kind: "matrix",
  levels: [],
  idColumn,
});

const unitsTable = (
  table: string,
  dataset: string,
  subpath: readonly string[],
): UnitsSpec => ({
  table,
  dataset,
  subpath,
});

/**
 * Explicit table registry: every dataset maps to declared tables.
 * A dataset present in the model but absent here fails loudly — new data
 * requires a conscious table decision, never a guess.
 */
export const CSV_SPECS: Record<string, SpeciesCsvSpec> = {
  horse: {
    tables: [
      recordMap("feeds.csv", "feeds", [], "feed_id"),
      nestedMap(
        "requirements.csv",
        "requirements",
        [],
        ["bodyWeightKg", "condition"],
      ),
      nestedMap(
        "mineral-requirements.csv",
        "mineralRequirements",
        [],
        ["condition"],
      ),
      recordMap("minerals-limits.csv", "mineralsLimits", [], "mineral"),
      nestedMap("consumption.csv", "consumption", [], ["condition"]),
      nestedMap(
        "dry-matter-basis.csv",
        "dryMatterBasis",
        [],
        ["basis", "condition"],
      ),
    ],
    constraints: { table: "feed-constraints.csv", subpath: [] },
    units: [{ table: "units.csv", dataset: "units", subpath: [] }],
  },
  dairy: {
    tables: [
      nestedMap("requirements.csv", "requirements", [], ["group", "weightKg"]),
      nestedMap("milk-production.csv", "milkProduction", [], ["fatPercentage"]),
      nestedMap("lactation.csv", "lactation", [], ["trend"]),
      matrix("dry-matter-intake.csv", "dryMatterIntake", ["data"], "fcmYield"),
    ],
    constraints: { table: "feed-constraints.csv", subpath: [] },
    units: [{ table: "units.csv", dataset: "units", subpath: [] }],
  },
  beef: {
    tables: [
      rowGroups(
        "requirements.csv",
        "requirements",
        [],
        "subtype",
        ["requirements"],
        ["bodyWeightKg"],
      ),
    ],
    constraints: { table: "feed-constraints.csv", subpath: [] },
    units: [{ table: "units.csv", dataset: "units", subpath: [] }],
  },
  goat: {
    tables: [
      nestedMap(
        "requirements.csv",
        "requirements",
        ["goat_requirements"],
        ["category", "weight"],
      ),
      nestedMap(
        "additional-requirements.csv",
        "requirements",
        ["additional_requirements"],
        ["category", "subcategory"],
      ),
    ],
    constraints: { table: "feed-constraints.csv", subpath: [] },
    units: [],
  },
  sheep: {
    tables: [
      nestedMap(
        "requirements.csv",
        "requirements",
        ["requirements"],
        ["category", "weight"],
      ),
      nestedMap(
        "concentrations.csv",
        "requirements",
        ["concentrationsPercent"],
        ["group", "category", "weight"],
        true,
      ),
    ],
    constraints: { table: "feed-constraints.csv", subpath: [] },
    units: [{ table: "units.csv", dataset: "units", subpath: [] }],
  },
  rabbit: {
    tables: [nestedMap("requirements.csv", "requirements", [], ["category"])],
    constraints: { table: "feed-constraints.csv", subpath: [] },
    units: [{ table: "units.csv", dataset: "units", subpath: [] }],
  },
  poultry: {
    tables: [],
    constraints: { table: "feed-constraints.csv", subpath: [] },
    units: [],
  },
  shared: {
    tables: [recordMap("feeds.csv", "feeds", [], "feed_id")],
    constraints: undefined,
    units: [
      { table: "units.csv", dataset: "units", subpath: [] },
      { table: "feed-units.csv", dataset: "feedUnits", subpath: [] },
    ],
  },
};

export interface CsvArtifact {
  /** Path relative to the csv output root, e.g. `horse/feeds.csv`. */
  readonly relPath: string;
  readonly content: string;
  readonly rows: number;
  readonly columns: readonly string[];
}

export interface SkippedTable {
  readonly species: string;
  readonly table: string;
  readonly reason: string;
}

export interface CsvManifestSpecies {
  readonly tables: readonly {
    file: string;
    rows: number;
    columns: readonly string[];
  }[];
  readonly sourceFiles: readonly string[];
}

export interface CsvManifest {
  readonly generator: string;
  readonly generatorVersion: string;
  readonly sourceRoot: string;
  readonly species: Readonly<Record<string, CsvManifestSpecies>>;
  readonly files: readonly { path: string; sha256: string }[];
  readonly overallSha256: string;
}

function resolveSubpath(
  value: unknown,
  subpath: readonly string[],
  what: string,
): unknown {
  let node = value;
  for (const key of subpath) {
    if (!isRecord(node) || !Object.prototype.hasOwnProperty.call(node, key)) {
      throw new Error(
        `${what}: subpath $.${subpath.join(".")} does not resolve`,
      );
    }
    node = (node as Record<string, unknown>)[key];
  }
  return node;
}

function sha256Hex(content: string): string {
  return createHash("sha256").update(content, "utf-8").digest("hex");
}

function compareRows(a: readonly string[], b: readonly string[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    if (a[i]! < b[i]!) return -1;
    if (a[i]! > b[i]!) return 1;
  }
  return a.length - b.length;
}

/** A built CSV table: header plus data rows (id columns first). */
export interface BuiltTable {
  readonly header: string[];
  readonly rows: string[][];
}

/** recordMap: {id: flat scalar record} → id column + union metric columns. */
export function buildRecordMap(
  value: unknown,
  idColumn: string,
  what: string,
): BuiltTable {
  if (!isRecord(value)) {
    throw new Error(`${what}: recordMap expects a JSON object`);
  }
  const ids = Object.keys(value).sort();
  const metricSet = new Set<string>();
  const entries: [string, Record<string, unknown>][] = [];
  for (const id of ids) {
    const record = (value as Record<string, unknown>)[id];
    if (!isRecord(record)) {
      throw new Error(
        `${what}: record ${JSON.stringify(id)} must be a flat object`,
      );
    }
    entries.push([id, record]);
    for (const key of Object.keys(record)) metricSet.add(key);
  }
  const metrics = [...metricSet].sort();
  const header = [idColumn, ...metrics];
  const rows = entries.map(([id, record]) => [
    id,
    ...metrics.map((m) =>
      cellValue(
        Object.prototype.hasOwnProperty.call(record, m) ? record[m] : undefined,
        `${what}.${id}.${m}`,
      ),
    ),
  ]);
  rows.sort(compareRows);
  return { header, rows };
}

/** nestedMap: exactly levels.length nesting depths, then a flat scalar record. */
export function buildNestedMap(
  value: unknown,
  levels: readonly string[],
  what: string,
  opts?: { ragged?: boolean },
): BuiltTable {
  const metricSet = new Set<string>();
  type Pending = { keys: string[]; record: Record<string, unknown> };
  const pending: Pending[] = [];
  const isFlatRecord = (node: unknown): node is Record<string, unknown> => {
    if (node === null || typeof node !== "object" || Array.isArray(node))
      return false;
    return Object.values(node).every(
      (v) =>
        v === null ||
        typeof v === "string" ||
        typeof v === "number" ||
        typeof v === "boolean" ||
        (Array.isArray(v) &&
          v.every(
            (i) =>
              i === null ||
              typeof i === "string" ||
              typeof i === "number" ||
              typeof i === "boolean",
          )),
    );
  };
  const walk = (
    node: unknown,
    depth: number,
    keys: string[],
    path: string,
  ): void => {
    if (depth === levels.length) {
      if (!isRecord(node)) {
        throw new Error(
          `${what}: leaf at ${path} must be a flat metric object`,
        );
      }
      for (const key of Object.keys(node)) metricSet.add(key);
      pending.push({ keys, record: node });
      return;
    }
    if (opts?.ragged && isFlatRecord(node)) {
      for (const key of Object.keys(node)) metricSet.add(key);
      pending.push({
        keys: [...keys, ...Array<string>(levels.length - depth).fill("")],
        record: node as Record<string, unknown>,
      });
      return;
    }
    if (!isRecord(node)) {
      throw new Error(
        `${what}: expected nesting level ${JSON.stringify(levels[depth])} at ${path}`,
      );
    }
    for (const key of Object.keys(node).sort()) {
      walk(
        (node as Record<string, unknown>)[key],
        depth + 1,
        [...keys, key],
        `${path}.${key}`,
      );
    }
  };
  walk(value, 0, [], "$");
  const metrics = [...metricSet].sort();
  const header = [...levels, ...metrics];
  const rows = pending.map(({ keys, record }) => [
    ...keys,
    ...metrics.map((m) =>
      cellValue(
        Object.prototype.hasOwnProperty.call(record, m) ? record[m] : undefined,
        `${what}.${keys.join(".")}.${m}`,
      ),
    ),
  ]);
  rows.sort(compareRows);
  return { header, rows };
}

/**
 * rowGroups: {group: {<innerPath...>: {key: [row, ...]}}} — groups stay
 * separate rows (beef heifer/steer are never flattened together).
 */
export function buildRowGroups(
  value: unknown,
  groupColumn: string,
  innerPath: readonly string[],
  levels: readonly string[],
  what: string,
): BuiltTable {
  if (!isRecord(value)) {
    throw new Error(`${what}: rowGroups expects a JSON object`);
  }
  const fieldSet = new Set<string>();
  interface Collected {
    keys: string[];
    record: Record<string, unknown>;
  }
  const collected: Collected[] = [];
  // Levels beyond the group column map positionally onto the key path that
  // remains after the fixed inner path (e.g. ["bodyWeightKg"] onto the bw
  // key for beef). Arity mismatch fails loudly.
  for (const group of Object.keys(value).sort()) {
    let node: unknown = (value as Record<string, unknown>)[group];
    const trail = [group];
    for (const key of innerPath) {
      if (!isRecord(node) || !Object.prototype.hasOwnProperty.call(node, key)) {
        throw new Error(
          `${what}: group ${JSON.stringify(group)} lacks inner path ${innerPath.join(".")}`,
        );
      }
      node = (node as Record<string, unknown>)[key];
      trail.push(key);
    }
    if (!isRecord(node)) {
      throw new Error(
        `${what}: expected keyed row arrays at ${trail.join(".")}`,
      );
    }
    for (const key of Object.keys(node).sort()) {
      const rows = (node as Record<string, unknown>)[key];
      if (!Array.isArray(rows)) {
        throw new Error(
          `${what}: expected an array of rows at ${[...trail, key].join(".")}`,
        );
      }
      for (const row of rows) {
        if (!isRecord(row)) {
          throw new Error(
            `${what}: row entries must be objects at ${[...trail, key].join(".")}`,
          );
        }
        for (const f of Object.keys(row)) fieldSet.add(f);
        collected.push({ keys: [group, key], record: row });
      }
    }
  }
  if (levels.length !== 1) {
    throw new Error(
      `${what}: rowGroups currently supports exactly one post-inner level, got ${levels.length}`,
    );
  }
  const fields = [...fieldSet].sort();
  const header = [groupColumn, ...levels, ...fields];
  const rows = collected.map(({ keys, record }) => [
    ...keys,
    ...fields.map((f) =>
      cellValue(
        Object.prototype.hasOwnProperty.call(record, f) ? record[f] : undefined,
        `${what}.${keys.join(".")}.${f}`,
      ),
    ),
  ]);
  rows.sort(compareRows);
  return { header, rows };
}

/** Feed constraints: scalar fields plus `limits.*` flattened as `limit_*`. */
export function buildConstraints(value: unknown, what: string): BuiltTable {
  if (!isRecord(value)) {
    throw new Error(`${what}: constraints table expects a JSON object`);
  }
  const limitSet = new Set<string>();
  const scalarSet = new Set<string>();
  for (const entry of Object.values(value)) {
    if (!isRecord(entry)) {
      throw new Error(`${what}: constraint entries must be objects`);
    }
    for (const [key, v] of Object.entries(entry)) {
      if (key === "limits") {
        if (!isRecord(v)) {
          throw new Error(`${what}: \`limits\` must be an object`);
        }
        for (const lk of Object.keys(v)) limitSet.add(lk);
      } else {
        scalarSet.add(key);
      }
    }
  }
  const scalars = [...scalarSet].sort();
  const limits = [...limitSet].sort();
  const header = ["feed_id", ...scalars, ...limits.map((l) => `limit_${l}`)];
  const rows: string[][] = [];
  for (const id of Object.keys(value).sort()) {
    const entry = (value as Record<string, unknown>)[id] as Record<
      string,
      unknown
    >;
    const limitsObj = isRecord(entry["limits"])
      ? (entry["limits"] as Record<string, unknown>)
      : {};
    if (entry["limits"] !== undefined && !isRecord(entry["limits"])) {
      throw new Error(
        `${what}: \`limits\` must be an object for ${JSON.stringify(id)}`,
      );
    }
    const unwrap = (v: unknown, path: string): unknown => {
      if (isRecord(v) && Object.keys(v).length === 1 && "value" in v)
        return v["value"];
      if (isRecord(v) || Array.isArray(v)) {
        throw new Error(
          `${what}: unsupported nested constraint value at ${path} — declare an explicit mapping`,
        );
      }
      return v;
    };
    rows.push([
      id,
      ...scalars.map((s) =>
        cellValue(
          Object.prototype.hasOwnProperty.call(entry, s) ? entry[s] : undefined,
          `${what}.${id}.${s}`,
        ),
      ),
      ...limits.map((l) =>
        cellValue(
          Object.prototype.hasOwnProperty.call(limitsObj, l)
            ? unwrap(limitsObj[l], `${what}.${id}.limits.${l}`)
            : undefined,
          `${what}.${id}.limits.${l}`,
        ),
      ),
    ]);
  }
  return { header, rows };
}

/**
 * Units tables: (section, [subgroup,] key, value); sections nest at most
 * one extra level (e.g. beef heifer/steer). Deeper nesting fails loudly.
 */
export function buildUnitsTable(value: unknown, what: string): BuiltTable {
  if (!isRecord(value)) {
    throw new Error(`${what}: units table expects a JSON object`);
  }
  const rows: string[][] = [];
  for (const section of Object.keys(value).sort()) {
    const sectionValue = (value as Record<string, unknown>)[section];
    if (!isRecord(sectionValue)) {
      throw new Error(
        `${what}: units section ${JSON.stringify(section)} must be an object`,
      );
    }
    const subKeys = Object.keys(sectionValue);
    // Only plain objects count as sub-groups; arrays are leaf values and
    // are joined by the cell converter.
    const groups = subKeys.filter((k) => {
      const v = (sectionValue as Record<string, unknown>)[k];
      return v !== null && typeof v === "object" && !Array.isArray(v);
    });
    if (groups.length === 0) {
      for (const key of subKeys.sort()) {
        rows.push([
          section,
          "",
          key,
          cellValue(
            (sectionValue as Record<string, unknown>)[key],
            `${what}.${section}.${key}`,
          ),
        ]);
      }
      continue;
    }
    const scalars = subKeys.filter((k) => !groups.includes(k));
    if (scalars.length > 0) {
      throw new Error(
        `${what}: units section ${JSON.stringify(section)} mixes groups with scalar leaves (${scalars.join(", ")}) — declare an explicit mapping`,
      );
    }
    for (const group of groups.sort()) {
      const groupValue = (sectionValue as Record<string, unknown>)[
        group
      ] as Record<string, unknown>;
      for (const key of Object.keys(groupValue).sort()) {
        rows.push([
          section,
          group,
          key,
          cellValue(groupValue[key], `${what}.${section}.${group}.${key}`),
        ]);
      }
    }
  }
  rows.sort(compareRows);
  return { header: ["section", "subgroup", "key", "value"], rows };
}

/**
 * Matrix: {rowId: {colId: scalar}} — a 2-D scalar grid (e.g. dairy
 * dry-matter-intake). Columns are the union of inner keys, sorted.
 */
export function buildMatrix(
  value: unknown,
  rowIdColumn: string,
  what: string,
): BuiltTable {
  if (!isRecord(value)) {
    throw new Error(`${what}: matrix table expects a JSON object`);
  }
  const colSet = new Set<string>();
  for (const [rowId, row] of Object.entries(value)) {
    if (!isRecord(row)) {
      throw new Error(
        `${what}: matrix row ${JSON.stringify(rowId)} must be an object of scalars`,
      );
    }
    for (const col of Object.keys(row)) colSet.add(col);
  }
  const cols = [...colSet].sort();
  const header = [rowIdColumn, ...cols];
  const rows = Object.keys(value)
    .sort()
    .map((rowId) => {
      const row = (value as Record<string, unknown>)[rowId] as Record<
        string,
        unknown
      >;
      return [
        rowId,
        ...cols.map((c) =>
          cellValue(
            Object.prototype.hasOwnProperty.call(row, c) ? row[c] : undefined,
            `${what}.${rowId}.${c}`,
          ),
        ),
      ];
    });
  rows.sort(compareRows);
  return { header, rows };
}

function rowHasData(
  header: readonly string[],
  row: readonly string[],
  idColumns: number,
): boolean {
  return row.slice(idColumns).some((cell) => cell !== "");
}

/**
 * Generates every declared CSV table from the canonical model.
 * Tables with zero data rows are skipped (never meaningless-empty).
 */
export function generateCsvArtifacts(
  model: DataModel,
  opts?: { only?: readonly string[]; generatorVersion?: string },
): {
  artifacts: CsvArtifact[];
  manifest: CsvManifest;
  skipped: SkippedTable[];
} {
  const wanted = new Set(
    opts?.only ?? [...model.metadata.speciesIds, "shared"],
  );
  const artifacts: CsvArtifact[] = [];
  const skipped: SkippedTable[] = [];
  const perSpecies: Record<
    string,
    {
      tables: { file: string; rows: number; columns: string[] }[];
      sourceFiles: string[];
    }
  > = {};

  const ordered = [...model.metadata.speciesIds];
  if ([...wanted].includes("shared")) ordered.push("shared");
  for (const id of [...new Set(ordered)].sort()) {
    if (!wanted.has(id)) continue;
    const spec = CSV_SPECS[id];
    if (!spec) {
      throw new Error(
        `no CSV table spec for ${JSON.stringify(id)} — declare tables explicitly, never guess`,
      );
    }
    const isShared = id === "shared";
    const scope = isShared ? "shared" : id;
    perSpecies[id] = { tables: [], sourceFiles: [] };

    const datasetValue = (exportName: string): unknown => {
      if (isShared) {
        const files = model.shared.files as Map<string, unknown>;
        const byExport: Record<string, string> = {
          units: "units.json",
          feedUnits: "feed-units.json",
          feeds: "feeds.json",
        };
        const file = byExport[exportName];
        if (!file || !files.has(file)) {
          throw new Error(
            `shared dataset ${JSON.stringify(exportName)} missing from model`,
          );
        }
        return files.get(file);
      }
      const entry = model.species.get(id);
      const found = entry?.datasets.get(exportName);
      if (!found) {
        throw new Error(
          `CSV spec references missing dataset ${JSON.stringify(exportName)} for ${JSON.stringify(id)}`,
        );
      }
      return found.data;
    };
    const sourceFileOf = (exportName: string): string => {
      if (isShared) {
        if (exportName === "units") return "shared/units.json";
        if (exportName === "feedUnits") return "shared/feed-units.json";
        return "shared/feeds.json";
      }
      const entry = model.species.get(id);
      const found = entry?.datasets.get(exportName);
      if (!found) {
        throw new Error(
          `CSV spec references missing dataset ${JSON.stringify(exportName)} for ${JSON.stringify(id)}`,
        );
      }
      return `${scope}/${found.definition.file}`;
    };

    const emit = (
      table: string,
      header: readonly string[],
      rows: readonly (readonly string[])[],
      idColumns: number,
      sourceFiles: readonly string[],
    ): void => {
      const meaningful = rows.filter((r) => rowHasData(header, r, idColumns));
      if (meaningful.length === 0) {
        skipped.push({
          species: id,
          table,
          reason:
            "no data rows — skipped instead of emitting a meaningless empty table",
        });
        return;
      }
      const content = serializeCsv(header, meaningful);
      artifacts.push({
        relPath: `${scope}/${table}`,
        content,
        rows: meaningful.length,
        columns: [...header],
      });
      perSpecies[id]!.tables.push({
        file: table,
        rows: meaningful.length,
        columns: [...header],
      });
      for (const f of sourceFiles) {
        if (!perSpecies[id]!.sourceFiles.includes(f))
          perSpecies[id]!.sourceFiles.push(f);
      }
    };

    const datasetFileOf = (exportName: string): string => {
      if (isShared) {
        if (exportName === "units") return "shared/units.json";
        if (exportName === "feedUnits") return "shared/feed-units.json";
        return "shared/feeds.json";
      }
      const entry = model.species.get(id);
      const found = entry?.datasets.get(exportName);
      if (!found) {
        throw new Error(
          `CSV spec references missing dataset ${JSON.stringify(exportName)} for ${JSON.stringify(id)}`,
        );
      }
      return `${scope}/${found.definition.file}`;
    };

    for (const t of spec.tables) {
      const value = resolveSubpath(
        datasetValue(t.dataset),
        t.subpath,
        `${id}/${t.table}`,
      );
      let built: BuiltTable;
      if (t.kind === "recordMap") {
        built = buildRecordMap(value, t.idColumn ?? "id", `${id}/${t.table}`);
      } else if (t.kind === "matrix") {
        built = buildMatrix(value, t.idColumn ?? "id", `${id}/${t.table}`);
      } else if (t.kind === "nestedMap") {
        built = buildNestedMap(value, t.levels, `${id}/${t.table}`, {
          ragged: t.ragged ?? false,
        });
      } else {
        built = buildRowGroups(
          value,
          t.groupColumn ?? "group",
          t.innerPath ?? [],
          t.levels,
          `${id}/${t.table}`,
        );
      }
      emit(t.table, built.header, built.rows, t.levels.length + 1, [
        datasetFileOf(t.dataset),
      ]);
    }
    if (spec.constraints) {
      const entry = isShared
        ? undefined
        : model.species.get(id)?.datasets.get("feedConstraints");
      const value = isShared ? undefined : entry?.data;
      if (value !== undefined) {
        const built = buildConstraints(
          value,
          `${id}/${spec.constraints.table}`,
        );
        emit(spec.constraints.table, built.header, built.rows, 1, [
          `${scope}/feed-constraints.json`,
        ]);
      }
    }
    for (const u of spec.units) {
      const value = resolveSubpath(
        datasetValue(u.dataset),
        u.subpath,
        `${id}/${u.table}`,
      );
      const built = buildUnitsTable(value, `${id}/${u.table}`);
      emit(u.table, built.header, built.rows, 2, [datasetFileOf(u.dataset)]);
    }
  }

  artifacts.sort((a, b) => (a.relPath < b.relPath ? -1 : 1));
  const files = artifacts.map((a) => ({
    path: a.relPath,
    sha256: sha256Hex(a.content),
  }));
  const overall = createHash("sha256");
  for (const f of files) {
    overall.update(f.path);
    overall.update("\n");
    overall.update(f.sha256);
    overall.update("\n");
  }
  const species: Record<string, CsvManifestSpecies> = {};
  for (const [id, entry] of Object.entries(perSpecies)) {
    species[id] = {
      tables: entry.tables,
      sourceFiles: [...entry.sourceFiles].sort(),
    };
  }
  // Species with zero tables are still recorded (explicit absence, not loss).
  for (const id of ordered) {
    if (!wanted.has(id)) continue;
    if (!species[id]) species[id] = { tables: [], sourceFiles: [] };
  }
  const manifest: CsvManifest = {
    generator: "scripts/data",
    generatorVersion: opts?.generatorVersion ?? "1.0.0",
    sourceRoot: model.metadata.sourceRoot,
    species,
    files,
    overallSha256: overall.digest("hex"),
  };
  return { artifacts, manifest, skipped };
}
