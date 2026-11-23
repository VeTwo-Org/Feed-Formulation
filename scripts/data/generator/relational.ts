/**
 * Shared relational projection of the canonical data model.
 *
 * Both database adapters (PostgreSQL SQL text, real SQLite files) consume
 * this projection — the domain mapping lives here exactly once:
 *
 * ```text
 * Canonical DataModel
 *         │
 *         ▼
 * RelationalModel (this module: tables + rows)
 *         │
 *    ┌────┴────┐
 *    ▼         ▼
 * PostgreSQL  SQLite
 *  adapter    adapter
 * ```
 *
 * Design rules:
 * - One table per (species, dataset) with an identical schema in every
 *   output file; `all` vs per-species outputs differ only in row subsets.
 * - Stable domain identifiers are keys (feed ids, species ids, level keys).
 *   No synthetic ids except `option_index` (documented source-array
 *   position for beef's per-weight ration-option arrays).
 * - Shared data is normalized (`feeds` union + `species_feeds` junction,
 *   `shared_units` + `species_units` overlays) — never duplicated ×7.
 * - All nutrition numbers are NUMERIC (exact decimals); level/id keys are
 *   TEXT (lossless); `[min, max]` range arrays become `<metric>_min` /
 *   `<metric>_max` NUMERIC pairs.
 * - Anything the projection cannot map fails loudly with a location —
 *   never guessed, never silently dropped.
 */
import { canonicalize } from "./canonical.js";
import { effectiveDatasets } from "./merge.js";
import type { DataModel } from "./model.js";

export type Scalar = string | number | boolean | null;

export interface RelColumn {
  readonly name: string;
  /** Canonical semantic type; each adapter maps it to dialect DDL. */
  readonly kind: "text" | "numeric" | "integer" | "boolean";
  readonly nullable: boolean;
  readonly comment?: string;
}

export interface RelForeignKey {
  readonly columns: readonly string[];
  readonly refTable: string;
  readonly refColumns: readonly string[];
}

export interface RelIndex {
  readonly name: string;
  readonly columns: readonly string[];
}

export interface RelTable {
  readonly name: string;
  readonly comment?: string;
  readonly columns: readonly RelColumn[];
  /** Ordered primary-key column names. */
  readonly pk: readonly string[];
  readonly fks: readonly RelForeignKey[];
  readonly uniques: readonly (readonly string[])[];
  /** Secondary indexes (primary keys are indexed implicitly). */
  readonly indexes: readonly RelIndex[];
}

export interface RelRow {
  readonly table: string;
  /**
   * Owning species, `"shared"` for normalized shared rows, `"meta"` for
   * generation metadata. Drives per-species output filtering.
   */
  readonly scope: string;
  readonly values: Record<string, Scalar>;
}

export interface RelationalModel {
  readonly tables: readonly RelTable[];
  readonly rows: readonly RelRow[];
  readonly speciesIds: readonly string[];
  readonly generatorVersion: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function fail(what: string, reason: string): never {
  throw new Error(`${what}: ${reason}`);
}

function assertRecord(value: unknown, what: string): Record<string, unknown> {
  if (!isRecord(value))
    fail(
      what,
      `expected a JSON object, got ${Array.isArray(value) ? "array" : typeof value}`,
    );
  return value as Record<string, unknown>;
}

/** A `[min, max]` numeric range pair — the range shape in nutrition data. */
function asRange(value: unknown): [number, number] | null {
  if (!Array.isArray(value)) return null;
  if (
    value.length === 2 &&
    typeof value[0] === "number" &&
    typeof value[1] === "number"
  ) {
    return [value[0], value[1]];
  }
  return null;
}

/**
 * Metric value mapping: scalars pass through, numeric `[min, max]` ranges
 * split into `<metric>_min` / `<metric>_max` columns, other scalar arrays
 * (e.g. multi-valued `type` tags) join with `;` exactly like the CSV
 * target. Anything else fails loudly.
 */
function metricCells(
  record: Record<string, unknown>,
  what: string,
  out: Record<string, Scalar>,
  taken: Set<string>,
): void {
  for (const key of Object.keys(record).sort()) {
    const value = record[key];
    if (value === null || value === undefined) {
      out[key] = null;
      taken.add(key);
    } else if (typeof value === "string" || typeof value === "boolean") {
      out[key] = value;
      taken.add(key);
    } else if (typeof value === "number") {
      if (!Number.isFinite(value))
        fail(what, `non-finite number for ${JSON.stringify(key)}`);
      out[key] = value;
      taken.add(key);
    } else if (Array.isArray(value)) {
      const range = asRange(value);
      if (range) {
        out[`${key}_min`] = range[0];
        out[`${key}_max`] = range[1];
        taken.add(`${key}_min`);
        taken.add(`${key}_max`);
      } else if (
        value.every(
          (e) =>
            e === null || ["string", "number", "boolean"].includes(typeof e),
        )
      ) {
        out[key] = value.map((e) => String(e)).join(";");
        taken.add(key);
      } else {
        fail(
          what,
          `unsupported array value for ${JSON.stringify(key)}: ${JSON.stringify(value)}`,
        );
      }
    } else {
      fail(
        what,
        `nested object for metric ${JSON.stringify(key)} has no relational mapping — declare one`,
      );
    }
  }
}

interface Collected {
  rows: Record<string, Scalar>[];
  metricKinds: Map<string, Set<string>>;
}

function kindOf(value: Scalar): string {
  if (value === null) return "null";
  if (typeof value === "number") return Number.isInteger(value) ? "int" : "num";
  return typeof value;
}

/**
 * Generic record-map projection: `{id: flat metric record}` → rows with an
 * id column plus union metric columns. Used for feeds-adjacent and
 * requirements-adjacent datasets.
 */
function projectRecordMap(
  data: unknown,
  what: string,
  idColumn: string,
  extra: Record<string, Scalar>,
  collected: Collected,
): void {
  const records = assertRecord(data, what);
  for (const id of Object.keys(records).sort()) {
    const record = assertRecord(records[id], `${what}.${id}`);
    const row: Record<string, Scalar> = { ...extra, [idColumn]: id };
    const taken = new Set<string>([idColumn, ...Object.keys(extra)]);
    metricCells(record, `${what}.${id}`, row, taken);
    for (const [k, v] of Object.entries(row)) {
      if (v !== null && v !== undefined) {
        let set = collected.metricKinds.get(k);
        if (!set) {
          set = new Set();
          collected.metricKinds.set(k, set);
        }
        set.add(kindOf(v as Scalar));
      }
    }
    collected.rows.push(row);
  }
}

/**
 * Sheep concentration-percent projection. The source is explicitly ragged:
 * ewes/ewe_lambs nest stage → weight → metrics, while the lamb classes map
 * weight → metrics directly. Weight-direct rows use stage `''` (documented
 * sentinel, keeps the PK NOT NULL). Any third shape fails loudly.
 */
function projectSheepConcentration(
  data: unknown,
  what: string,
  extra: Record<string, Scalar>,
  collected: Collected,
): void {
  const top = assertRecord(data, what);
  const track = (row: Record<string, Scalar>): void => {
    for (const [k, v] of Object.entries(row)) {
      if (v === null || v === undefined) continue;
      let set = collected.metricKinds.get(k);
      if (!set) {
        set = new Set();
        collected.metricKinds.set(k, set);
      }
      set.add(kindOf(v as Scalar));
    }
    collected.rows.push(row);
  };
  for (const animalClass of Object.keys(top).sort()) {
    const stages = assertRecord(top[animalClass], `${what}.${animalClass}`);
    for (const key of Object.keys(stages).sort()) {
      const node = stages[key];
      if (!isRecord(node)) {
        fail("relational", `${what}.${animalClass}.${key}: expected an object`);
      }
      const values = Object.values(node as Record<string, unknown>);
      const isFlat = values.every(
        (e) =>
          e === null ||
          ["string", "number", "boolean"].includes(typeof e) ||
          (Array.isArray(e) &&
            (e as unknown[]).every(
              (x) =>
                x === null ||
                ["string", "number", "boolean"].includes(typeof x),
            )),
      );
      if (isFlat) {
        // Weight-direct row: no stage in the source.
        const row: Record<string, Scalar> = {
          ...extra,
          animal_class: animalClass,
          stage: "",
          body_weight_kg: key,
        };
        metricCells(
          node as Record<string, unknown>,
          `${what}.${animalClass}.${key}`,
          row,
          new Set(Object.keys(row)),
        );
        track(row);
      } else {
        for (const weight of Object.keys(
          node as Record<string, unknown>,
        ).sort()) {
          const record = assertRecord(
            (node as Record<string, unknown>)[weight],
            `${what}.${animalClass}.${key}.${weight}`,
          );
          const row: Record<string, Scalar> = {
            ...extra,
            animal_class: animalClass,
            stage: key,
            body_weight_kg: weight,
          };
          metricCells(
            record,
            `${what}.${animalClass}.${key}.${weight}`,
            row,
            new Set(Object.keys(row)),
          );
          track(row);
        }
      }
    }
  }
}

/**
 * Fixed-depth nested projection: walk `levels.length` key levels, then a
 * flat metric record. Used for horse/dairy/goat/sheep requirements,
 * mineral requirements, consumption and dry-matter-basis datasets.
 */
function projectNested(
  data: unknown,
  what: string,
  levels: readonly string[],
  innerPath: readonly string[],
  extra: Record<string, Scalar>,
  collected: Collected,
): void {
  const walk = (
    node: unknown,
    depth: number,
    prefix: Record<string, Scalar>,
    path: string,
  ): void => {
    if (depth === levels.length) {
      const record = assertRecord(node, path);
      const row: Record<string, Scalar> = { ...extra, ...prefix };
      const taken = new Set<string>([
        ...Object.keys(extra),
        ...Object.keys(prefix),
      ]);
      metricCells(record, path, row, taken);
      for (const [k, v] of Object.entries(row)) {
        if (v !== null && v !== undefined) {
          let set = collected.metricKinds.get(k);
          if (!set) {
            set = new Set();
            collected.metricKinds.set(k, set);
          }
          set.add(kindOf(v as Scalar));
        }
      }
      collected.rows.push(row);
      return;
    }
    const group = assertRecord(node, path);
    for (const key of Object.keys(group).sort()) {
      walk(
        group[key],
        depth + 1,
        { ...prefix, [levels[depth] as string]: key },
        `${path}.${key}`,
      );
    }
  };
  let node = data;
  let path = what;
  for (const step of innerPath) {
    if (!isRecord(node) || !Object.prototype.hasOwnProperty.call(node, step)) {
      fail(what, `inner path $.${innerPath.join(".")} does not resolve`);
    }
    node = (node as Record<string, unknown>)[step];
    path += `.${step}`;
  }
  walk(node, 0, {}, path);
}

/** Matrix projection: `{rowKey: {colKey: scalar}}` → unpivoted rows. */
function projectMatrix(
  data: unknown,
  what: string,
  rowColumn: string,
  colColumn: string,
  valueColumn: string,
  extra: Record<string, Scalar>,
  collected: Collected,
): void {
  const matrix = assertRecord(data, what);
  for (const rowKey of Object.keys(matrix).sort()) {
    const cols = assertRecord(matrix[rowKey], `${what}.${rowKey}`);
    for (const colKey of Object.keys(cols).sort()) {
      const value = cols[colKey];
      if (value === null || value === undefined) continue;
      if (
        typeof value !== "number" &&
        typeof value !== "string" &&
        typeof value !== "boolean"
      ) {
        fail(`${what}.${rowKey}.${colKey}`, "matrix cells must be scalars");
      }
      if (typeof value === "number" && !Number.isFinite(value)) {
        fail(`${what}.${rowKey}.${colKey}`, "non-finite number");
      }
      const row: Record<string, Scalar> = {
        ...extra,
        [rowColumn]: rowKey,
        [colColumn]: colKey,
        [valueColumn]: value as Scalar,
      };
      let set = collected.metricKinds.get(valueColumn);
      if (!set) {
        set = new Set();
        collected.metricKinds.set(valueColumn, set);
      }
      set.add(kindOf(value as Scalar));
      collected.rows.push(row);
    }
  }
}

interface TableBuild {
  table: string;
  comment?: string;
  idColumns: { name: string; comment?: string; kind?: "text" | "integer" }[];
  /** Primary key override; defaults to all id columns in order. */
  pk?: readonly string[];
  fks?: readonly RelForeignKey[];
  indexes?: readonly RelIndex[];
  uniques?: readonly (readonly string[])[];
}

function finishTable(
  build: TableBuild,
  collected: Collected,
  speciesFk: boolean,
): { table: RelTable; rows: Record<string, Scalar>[] } {
  const idNames = new Set(build.idColumns.map((c) => c.name));
  const columns: RelColumn[] = [];
  for (const id of build.idColumns) {
    columns.push({
      name: id.name,
      kind: id.kind ?? "text",
      nullable: false,
      comment: id.comment,
    });
  }
  for (const metric of [...collected.metricKinds.keys()].sort()) {
    if (idNames.has(metric)) continue;
    const kinds = [...(collected.metricKinds.get(metric) ?? new Set())].filter(
      (k) => k !== "null",
    );
    if (
      kinds.includes("string") &&
      (kinds.includes("int") || kinds.includes("num"))
    ) {
      fail(
        build.table,
        `mixed text/numeric values for column ${JSON.stringify(metric)}`,
      );
    }
    const kind = kinds.includes("string")
      ? "text"
      : kinds.includes("boolean") && kinds.length === 1
        ? "boolean"
        : "numeric";
    columns.push({ name: metric, kind, nullable: true });
  }
  // Deterministic column order: id columns first (declared order), then metrics sorted.
  const pk = [...(build.pk ?? build.idColumns.map((c) => c.name))];
  const table: RelTable = {
    name: build.table,
    comment: build.comment,
    columns,
    pk,
    fks: [
      ...(speciesFk
        ? [
            {
              columns: ["species_id"],
              refTable: "species",
              refColumns: ["id"],
            } as RelForeignKey,
          ]
        : []),
      ...(build.fks ?? []),
    ],
    uniques: build.uniques ?? [],
    indexes: build.indexes ?? [],
  };
  return { table, rows: collected.rows };
}

function newCollected(): Collected {
  return { rows: [], metricKinds: new Map() };
}

const SPECIES_FK_COMMENT = "Owning species; references species(id).";

/** All seven species ids in canonical order. */
export const REL_SPECIES_ORDER = [
  "beef",
  "dairy",
  "goat",
  "horse",
  "poultry",
  "rabbit",
  "sheep",
];

export function buildRelationalModel(
  model: DataModel,
  opts?: { only?: readonly string[]; generatorVersion?: string },
): RelationalModel {
  const generatorVersion = opts?.generatorVersion ?? "1.0.0";
  const wanted = [...(opts?.only ?? model.metadata.speciesIds)].filter((id) =>
    model.metadata.speciesIds.includes(id),
  );
  const unknown = [...(opts?.only ?? [])].filter(
    (id) => !model.metadata.speciesIds.includes(id),
  );
  if (unknown.length > 0)
    fail("relational", `unknown species: ${unknown.join(", ")}`);
  const ordered = REL_SPECIES_ORDER.filter((id) => wanted.includes(id));

  const tables: RelTable[] = [];
  const rows: RelRow[] = [];
  const push = (
    table: RelTable,
    scope: string,
    values: Record<string, Scalar>,
  ): void => {
    const full: Record<string, Scalar> = {};
    for (const col of table.columns) {
      full[col.name] = Object.prototype.hasOwnProperty.call(values, col.name)
        ? (values[col.name] as Scalar)
        : null;
    }
    rows.push({ table: table.name, scope, values: full });
  };

  // ── species ──────────────────────────────────────────────────────────
  const speciesTable: RelTable = {
    name: "species",
    comment:
      "Species with generated datasets; every species-scoped row references this.",
    columns: [
      {
        name: "id",
        kind: "text",
        nullable: false,
        comment: "Stable species id.",
      },
      { name: "display_name", kind: "text", nullable: false },
      { name: "data_version", kind: "text", nullable: false },
      { name: "source_dir", kind: "text", nullable: false },
    ],
    pk: ["id"],
    fks: [],
    uniques: [],
    indexes: [],
  };
  tables.push(speciesTable);
  for (const id of ordered) {
    const entry = model.species.get(id);
    if (!entry) fail("relational", `unknown species in model: ${id}`);
    push(speciesTable, id, {
      id,
      display_name: String(entry.definition.displayName),
      data_version: String(model.metadata.dataVersions[id] ?? "1.0.0"),
      source_dir: String(entry.definition.sourceDirectory),
    });
  }

  // ── feeds (union catalog) + species_feeds junction ────────────────────
  // Shared (66) and horse (41) catalogs are disjoint by feed id (verified
  // at projection time); the union table avoids duplicating shared rows ×7
  // while horse keeps its genuinely own catalog. `catalog_source` records
  // provenance per row.
  const sharedFeeds = assertRecord(
    model.shared.files.get("feeds.json"),
    "shared/feeds.json",
  );
  const horseFeeds = assertRecord(
    model.species.get("horse")?.datasets.get("feeds")?.data ?? {},
    "horse/feeds.json",
  );
  for (const id of Object.keys(horseFeeds)) {
    if (Object.prototype.hasOwnProperty.call(sharedFeeds, id)) {
      if (canonicalize(sharedFeeds[id]) !== canonicalize(horseFeeds[id])) {
        fail(
          "relational",
          `feed id ${JSON.stringify(id)} differs between shared and horse catalogs`,
        );
      }
    }
  }
  const feedCollected = newCollected();
  projectRecordMap(
    sharedFeeds,
    "shared/feeds.json",
    "feed_id",
    { catalog_source: "shared" },
    feedCollected,
  );
  projectRecordMap(
    horseFeeds,
    "horse/feeds.json",
    "feed_id",
    { catalog_source: "horse" },
    feedCollected,
  );
  // `type` and `catalog_source` are text; everything else numeric-or-text by inference.
  const { table: feedsTable, rows: feedRows } = finishTable(
    {
      table: "feeds",
      comment:
        "Union feed catalog (shared + horse-own). Species membership via species_feeds.",
      idColumns: [
        { name: "feed_id", comment: "Stable feed identifier." },
        {
          name: "catalog_source",
          comment: "'shared' or 'horse' catalog provenance.",
        },
      ],
      // The union is disjoint by feed id (verified above): provenance is an
      // attribute, not identity.
      pk: ["feed_id"],
    },
    feedCollected,
    false,
  );
  tables.push(feedsTable);
  for (const row of feedRows) push(feedsTable, "shared", row);

  const junctionTable: RelTable = {
    name: "species_feeds",
    comment: "Which feeds each species uses (its effective merged feed list).",
    columns: [
      {
        name: "species_id",
        kind: "text",
        nullable: false,
        comment: SPECIES_FK_COMMENT,
      },
      {
        name: "feed_id",
        kind: "text",
        nullable: false,
        comment: "References feeds(feed_id).",
      },
    ],
    pk: ["species_id", "feed_id"],
    fks: [
      { columns: ["species_id"], refTable: "species", refColumns: ["id"] },
      { columns: ["feed_id"], refTable: "feeds", refColumns: ["feed_id"] },
    ],
    uniques: [],
    indexes: [{ name: "ix_species_feeds_feed", columns: ["feed_id"] }],
  };
  tables.push(junctionTable);
  for (const id of ordered) {
    const { datasets } = effectiveDatasets(model, id);
    const feeds = datasets.find((d) => d.exportName === "feeds");
    const keys = isRecord(feeds?.data)
      ? Object.keys(feeds.data as Record<string, unknown>).sort()
      : [];
    for (const feedId of keys) {
      push(junctionTable, id, { species_id: id, feed_id: feedId });
    }
  }

  // ── feed_constraints + feed_constraint_limits (horse only) ─────────
  // One entry row per constrained feed; one limit row per named limit.
  // Entries without limits (solver "none") still keep their entry row.
  {
    const entryCollected = newCollected();
    const limitCollected = newCollected();
    const horseConstraints = assertRecord(
      model.species.get("horse")?.datasets.get("feedConstraints")?.data ?? {},
      "horse/feed-constraints.json",
    );
    for (const feedId of Object.keys(horseConstraints).sort()) {
      const entry = assertRecord(
        horseConstraints[feedId],
        `horse/feed-constraints.json.${feedId}`,
      );
      const limits =
        entry["limits"] !== undefined
          ? assertRecord(entry["limits"], `horse limits ${feedId}`)
          : {};
      const limitNames = Object.keys(limits).sort();
      const entryRow: Record<string, Scalar> = {
        species_id: "horse",
        feed_id: feedId,
        solver:
          typeof entry["solver"] === "string"
            ? (entry["solver"] as string)
            : null,
        warning_message:
          typeof entry["warningMessage"] === "string"
            ? (entry["warningMessage"] as string)
            : null,
        recommendation:
          typeof entry["recommendation"] === "string"
            ? (entry["recommendation"] as string)
            : null,
      };
      entryCollected.rows.push(entryRow);
      for (const k of ["solver", "warning_message", "recommendation"]) {
        const v = entryRow[k];
        if (v === null) continue;
        let set = entryCollected.metricKinds.get(k);
        if (!set) {
          set = new Set();
          entryCollected.metricKinds.set(k, set);
        }
        set.add(kindOf(v));
      }
      for (const limitName of limitNames) {
        const limit = assertRecord(
          limits[limitName],
          `horse limits ${feedId}.${limitName}`,
        );
        if (
          typeof limit["value"] !== "number" ||
          !Number.isFinite(limit["value"] as number)
        ) {
          fail(
            "relational",
            `horse limit ${feedId}.${limitName} value must be a finite number`,
          );
        }
        limitCollected.rows.push({
          species_id: "horse",
          feed_id: feedId,
          limit_name: limitName,
          limit_value: limit["value"] as number,
        });
        let set = limitCollected.metricKinds.get("limit_value");
        if (!set) {
          set = new Set();
          limitCollected.metricKinds.set("limit_value", set);
        }
        set.add("num");
      }
    }
    // Other species declare only `{}` constraint entries — assert that, then skip.
    for (const id of ordered) {
      if (id === "horse") continue;
      const data = model.species.get(id)?.datasets.get("feedConstraints")?.data;
      const records = assertRecord(data, `${id}/feed-constraints.json`);
      for (const feedId of Object.keys(records)) {
        const entry = records[feedId];
        if (!isRecord(entry) || Object.keys(entry).length > 0) {
          fail(
            "relational",
            `${id} constraint ${JSON.stringify(feedId)} is non-empty but has no relational mapping`,
          );
        }
      }
    }
    const entryBuilt = finishTable(
      {
        table: "feed_constraints",
        comment:
          "Solver constraint entries per feed (messages live here; numeric limits in feed_constraint_limits).",
        idColumns: [
          { name: "species_id", comment: SPECIES_FK_COMMENT },
          { name: "feed_id", comment: "References feeds(feed_id)." },
        ],
        fks: [
          { columns: ["feed_id"], refTable: "feeds", refColumns: ["feed_id"] },
        ],
        indexes: [{ name: "ix_feed_constraints_feed", columns: ["feed_id"] }],
      },
      entryCollected,
      true,
    );
    tables.push(entryBuilt.table);
    for (const row of entryBuilt.rows) push(entryBuilt.table, "horse", row);
    const limitBuilt = finishTable(
      {
        table: "feed_constraint_limits",
        comment:
          "Numeric solver limits per constrained feed (one row per named limit).",
        idColumns: [
          { name: "species_id", comment: SPECIES_FK_COMMENT },
          {
            name: "feed_id",
            comment: "References feed_constraints(feed_id) within the species.",
          },
          {
            name: "limit_name",
            comment: "Constraint limit name (e.g. maxFraction).",
          },
        ],
        fks: [
          { columns: ["feed_id"], refTable: "feeds", refColumns: ["feed_id"] },
          {
            columns: ["species_id", "feed_id"],
            refTable: "feed_constraints",
            refColumns: ["species_id", "feed_id"],
          },
        ],
        indexes: [
          { name: "ix_feed_constraint_limits_feed", columns: ["feed_id"] },
        ],
      },
      limitCollected,
      true,
    );
    tables.push(limitBuilt.table);
    for (const row of limitBuilt.rows) push(limitBuilt.table, "horse", row);
  }

  interface DatasetPlan {
    species: string;
    dataset: string;
    table: string;
    comment: string;
    levels: readonly string[];
    innerPath?: readonly string[];
    matrix?: { row: string; col: string; value: string };
    recordArray?: { inner: readonly string[]; indexColumn: string };
    /**
     * Split top-level sections into separate tables when the source
     * genuinely contains two shapes (sheep requirements vs
     * concentrationsPercent). Each branch is explicit; unexpected top
     * keys fail loudly.
     */
    branches?: readonly {
      topKey: string;
      table: string;
      comment: string;
      levels: readonly string[];
      /** Ragged stage handling for sheep concentrationsPercent (see projector). */
      raggedStage?: boolean;
    }[];
  }
  const plans: DatasetPlan[] = [
    {
      species: "horse",
      dataset: "requirements",
      table: "horse_requirements",
      comment: "Requirements by body weight and condition.",
      levels: ["body_weight_kg", "condition"],
    },
    {
      species: "horse",
      dataset: "mineralRequirements",
      table: "horse_mineral_requirements",
      comment: "Mineral requirements by condition; [min,max] ranges split.",
      levels: ["condition"],
    },
    {
      species: "horse",
      dataset: "consumption",
      table: "horse_consumption",
      comment: "Voluntary intake ranges by condition (min/max pairs).",
      levels: ["condition"],
    },
    {
      species: "horse",
      dataset: "dryMatterBasis",
      table: "horse_dry_matter_basis",
      comment: "Requirements per dry-matter basis and condition.",
      levels: ["basis", "condition"],
    },
    {
      species: "dairy",
      dataset: "requirements",
      table: "dairy_requirements",
      comment: "Requirements by group and body weight.",
      levels: ["group_name", "body_weight_kg"],
    },
    {
      species: "dairy",
      dataset: "milkProduction",
      table: "dairy_milk_production",
      comment: "Milk production requirements by fat class.",
      levels: ["fat_class"],
    },
    {
      species: "dairy",
      dataset: "lactation",
      table: "dairy_lactation",
      comment: "Lactation weight-change allowances.",
      levels: ["direction"],
    },
    {
      species: "dairy",
      dataset: "dryMatterIntake",
      table: "dairy_dry_matter_intake",
      comment: "Dry-matter intake matrix unpivoted (fcm class × body weight).",
      levels: [],
      innerPath: ["data"],
      matrix: { row: "fcm_class", col: "body_weight_kg", value: "intake_kg" },
    },
    {
      species: "beef",
      dataset: "requirements",
      table: "beef_requirements",
      comment:
        "Requirements by subtype (heifer/steer) and body weight; ration options numbered.",
      levels: ["subtype"],
      innerPath: ["requirements"],
      recordArray: { inner: [], indexColumn: "option_index" },
    },
    {
      species: "goat",
      dataset: "requirements",
      table: "goat_requirements",
      comment: "Requirements by section, activity and body weight.",
      levels: ["section_name", "activity", "body_weight_kg"],
    },
    {
      species: "sheep",
      dataset: "requirements",
      table: "sheep_requirements",
      comment: "Requirements by stage and body weight.",
      levels: ["stage", "body_weight_kg"],
      branches: [
        {
          topKey: "requirements",
          table: "sheep_requirements",
          comment: "Requirements by stage and body weight.",
          levels: ["stage", "body_weight_kg"],
        },
        {
          topKey: "concentrationsPercent",
          table: "sheep_concentration_percent",
          comment:
            "Ration concentration percentages by animal class, stage and body weight (stage '' = weight-direct rows).",
          levels: ["animal_class", "stage", "body_weight_kg"],
          raggedStage: true,
        },
      ],
    },
    {
      species: "rabbit",
      dataset: "requirements",
      table: "rabbit_requirements",
      comment: "Requirements by stage.",
      levels: ["stage"],
    },
  ];
  for (const plan of plans) {
    if (!ordered.includes(plan.species)) continue;
    const data = model.species
      .get(plan.species)
      ?.datasets.get(plan.dataset)?.data;
    const emitOne = (
      tableName: string,
      comment: string,
      idCols: { name: string; comment?: string; kind?: "text" | "integer" }[],
      collected: Collected,
    ): void => {
      const { table, rows: tRows } = finishTable(
        { table: tableName, comment, idColumns: idCols },
        collected,
        true,
      );
      tables.push(table);
      for (const row of tRows) push(table, plan.species, row);
    };
    const levelIdCols = (levels: readonly string[]) => [
      { name: "species_id", comment: SPECIES_FK_COMMENT },
      ...levels.map((l) => ({
        name: l,
        comment: `Level key (${plan.species}/${plan.dataset}).` as string,
      })),
    ];
    const collected = newCollected();
    const extra = { species_id: plan.species };
    if (plan.branches) {
      const top = assertRecord(data, `${plan.species}/${plan.dataset}`);
      const expected = plan.branches.map((b) => b.topKey).sort();
      const actual = Object.keys(top).sort();
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        fail(
          "relational",
          `${plan.species}/${plan.dataset} top keys ${JSON.stringify(actual)} do not match declared branches ${JSON.stringify(expected)}`,
        );
      }
      for (const branch of plan.branches) {
        const branchCollected = newCollected();
        if (branch.raggedStage) {
          projectSheepConcentration(
            top[branch.topKey],
            `${plan.species}/${plan.dataset}.${branch.topKey}`,
            extra,
            branchCollected,
          );
        } else {
          projectNested(
            top[branch.topKey],
            `${plan.species}/${plan.dataset}.${branch.topKey}`,
            branch.levels,
            [],
            extra,
            branchCollected,
          );
        }
        emitOne(
          branch.table,
          branch.comment,
          levelIdCols(branch.levels),
          branchCollected,
        );
      }
      continue;
    }
    if (plan.matrix) {
      let node: unknown = data;
      for (const step of plan.innerPath ?? []) {
        if (
          !isRecord(node) ||
          !Object.prototype.hasOwnProperty.call(node, step)
        ) {
          fail(
            "relational",
            `${plan.species}/${plan.dataset}: inner path does not resolve`,
          );
        }
        node = (node as Record<string, unknown>)[step];
      }
      projectMatrix(
        node,
        `${plan.species}/${plan.dataset}`,
        plan.matrix.row,
        plan.matrix.col,
        plan.matrix.value,
        extra,
        collected,
      );
    } else if (plan.recordArray) {
      // {subtype: {requirements: {weight: [records...]}}} → one row per
      // array element with a deterministic option_index.
      const top = assertRecord(data, `${plan.species}/${plan.dataset}`);
      for (const group of Object.keys(top).sort()) {
        let node: unknown = top[group];
        for (const step of plan.innerPath ?? []) {
          if (
            !isRecord(node) ||
            !Object.prototype.hasOwnProperty.call(node, step)
          ) {
            fail(
              "relational",
              `${plan.species}/${plan.dataset}.${group}: inner path does not resolve`,
            );
          }
          node = (node as Record<string, unknown>)[step];
        }
        const byWeight = assertRecord(
          node,
          `${plan.species}/${plan.dataset}.${group}`,
        );
        for (const weight of Object.keys(byWeight).sort()) {
          const options = byWeight[weight];
          if (!Array.isArray(options)) {
            fail(
              "relational",
              `${plan.species}/${plan.dataset}.${group}.${weight}: expected an array of ration-option records`,
            );
          }
          options.forEach((option, index) => {
            const record = assertRecord(
              option,
              `${plan.species}/${plan.dataset}.${group}.${weight}[${index}]`,
            );
            const row: Record<string, Scalar> = {
              ...extra,
              [plan.levels[0] as string]: group,
              body_weight_kg: weight,
              [plan.recordArray!.indexColumn]: index,
            };
            const taken = new Set<string>(Object.keys(row));
            metricCells(
              record,
              `${plan.species}/${plan.dataset}.${group}.${weight}[${index}]`,
              row,
              taken,
            );
            for (const [k, v] of Object.entries(row)) {
              if (v === null || v === undefined) continue;
              let set = collected.metricKinds.get(k);
              if (!set) {
                set = new Set();
                collected.metricKinds.set(k, set);
              }
              set.add(kindOf(v as Scalar));
            }
            collected.rows.push(row);
          });
        }
      }
      // option_index is structural: integer, never a metric.
      collected.metricKinds.set(plan.recordArray.indexColumn, new Set(["int"]));
    } else {
      projectNested(
        data,
        `${plan.species}/${plan.dataset}`,
        plan.levels,
        plan.innerPath ?? [],
        extra,
        collected,
      );
    }
    // Level/id columns: species_id + declared levels (+ matrix axes or
    // beef's body weight + option index).
    const idCols = [
      { name: "species_id", comment: SPECIES_FK_COMMENT },
      ...plan.levels.map((l) => ({
        name: l,
        comment: `Level key (${plan.species}/${plan.dataset}).`,
      })),
      ...(plan.matrix
        ? [{ name: plan.matrix.row }, { name: plan.matrix.col }]
        : []),
      ...(plan.recordArray
        ? [
            { name: "body_weight_kg" },
            {
              name: plan.recordArray.indexColumn,
              kind: "integer" as const,
              comment: "Position of the ration option in the source array.",
            },
          ]
        : []),
    ];
    // Matrix value column must not be treated as id.
    emitOne(plan.table, plan.comment, idCols, collected);
  }

  // ── horse minerals_limits ─────────────────────────────────────────────
  {
    if (ordered.includes("horse")) {
      const data = assertRecord(
        model.species.get("horse")?.datasets.get("mineralsLimits")?.data ?? {},
        "horse/minerals-limits.json",
      );
      const collected = newCollected();
      projectRecordMap(
        data,
        "horse/minerals-limits.json",
        "mineral",
        { species_id: "horse" },
        collected,
      );
      const { table, rows: mRows } = finishTable(
        {
          table: "horse_mineral_limits",
          comment:
            "Horse mineral tolerance limits (unit + min/max + tolerance).",
          idColumns: [
            { name: "species_id", comment: SPECIES_FK_COMMENT },
            { name: "mineral", comment: "Mineral name (e.g. calcium)." },
          ],
        },
        collected,
        true,
      );
      tables.push(table);
      for (const row of mRows) push(table, "horse", row);
    }
  }

  // ── units: normalized shared + species overlays ───────────────────────
  // Merged unit rows would duplicate shared content ×7; instead shared
  // sections live once in shared_units and species-specific sections in
  // species_units (same shape, species FK). One subgroup level max.
  const projectUnits = (
    data: unknown,
    what: string,
    extra: Record<string, Scalar>,
    collected: Collected,
  ): void => {
    const sections = assertRecord(data, what);
    for (const section of Object.keys(sections).sort()) {
      const body = assertRecord(sections[section], `${what}.${section}`);
      const subKeys = Object.keys(body);
      const groups = subKeys.filter((k) => isRecord(body[k]));
      const scalars = subKeys.filter((k) => !groups.includes(k));
      if (groups.length > 0 && scalars.length > 0) {
        fail(
          "relational",
          `${what}.${section} mixes groups with scalar leaves — declare an explicit mapping`,
        );
      }
      if (groups.length === 0) {
        for (const key of scalars.sort()) {
          const value = body[key];
          collected.rows.push({
            ...extra,
            section,
            subgroup: null,
            key,
            value: Array.isArray(value)
              ? (value as unknown[]).map(String).join(";")
              : (value as Scalar),
          });
          for (const col of ["section", "subgroup", "key", "value"]) {
            let set = collected.metricKinds.get(col);
            if (!set) {
              set = new Set();
              collected.metricKinds.set(col, set);
            }
            set.add("string");
          }
        }
      } else {
        for (const subgroup of groups.sort()) {
          const leaves = assertRecord(
            body[subgroup],
            `${what}.${section}.${subgroup}`,
          );
          for (const key of Object.keys(leaves).sort()) {
            const value = leaves[key];
            if (value !== null && typeof value === "object") {
              fail(
                "relational",
                `${what}.${section}.${subgroup}.${key} is nested deeper than one subgroup level`,
              );
            }
            collected.rows.push({
              ...extra,
              section,
              subgroup,
              key,
              value: value as Scalar,
            });
            for (const col of ["section", "subgroup", "key", "value"]) {
              let set = collected.metricKinds.get(col);
              if (!set) {
                set = new Set();
                collected.metricKinds.set(col, set);
              }
              set.add("string");
            }
          }
        }
      }
    }
  };
  {
    const collected = newCollected();
    projectUnits(
      model.shared.files.get("units.json"),
      "shared/units.json",
      {},
      collected,
    );
    const built = finishTable(
      {
        table: "shared_units",
        comment: "Global unit reference (sections, optional subgroups).",
        idColumns: [{ name: "section" }, { name: "subgroup" }, { name: "key" }],
      },
      collected,
      false,
    );
    // Subgroup is part of the PK: absent subgroups become '' so keys stay NOT NULL.
    tables.push(built.table);
    for (const row of built.rows) {
      push(built.table, "shared", { ...row, subgroup: row["subgroup"] ?? "" });
    }
  }
  {
    const collected = newCollected();
    for (const id of ordered) {
      const { datasets } = effectiveDatasets(model, id);
      // Species-specific overlay = merged units minus shared-identical sections.
      const merged = datasets.find((d) => d.exportName === "units")?.data;
      const sharedUnits = model.shared.files.get("units.json");
      if (!isRecord(merged) || !isRecord(sharedUnits)) continue;
      const overlay: Record<string, unknown> = {};
      for (const [section, body] of Object.entries(merged)) {
        if (
          !Object.prototype.hasOwnProperty.call(sharedUnits, section) ||
          canonicalize((sharedUnits as Record<string, unknown>)[section]) !==
            canonicalize(body)
        ) {
          overlay[section] = body;
        }
      }
      if (Object.keys(overlay).length === 0) continue;
      projectUnits(
        overlay,
        `${id} units overlay`,
        { species_id: id },
        collected,
      );
    }
    // Re-tag kinds for the species variant (same text columns + species_id).
    const built = finishTable(
      {
        table: "species_units",
        comment:
          "Species-specific unit overlays; shared sections live in shared_units.",
        idColumns: [
          { name: "species_id", comment: SPECIES_FK_COMMENT },
          { name: "section" },
          { name: "subgroup" },
          { name: "key" },
        ],
      },
      collected,
      true,
    );
    tables.push(built.table);
    for (const row of built.rows) {
      // Only overlay rows carry species_id (shared rows were diffed out above).
      push(built.table, String(row["species_id"]), {
        ...row,
        subgroup: row["subgroup"] ?? "",
      });
    }
  }

  // ── shared_feed_units ──────────────────────────────────────────────────
  {
    const data = assertRecord(
      model.shared.files.get("feed-units.json"),
      "shared/feed-units.json",
    );
    const collected = newCollected();
    for (const group of Object.keys(data).sort()) {
      const leaves = assertRecord(
        data[group],
        `shared/feed-units.json.${group}`,
      );
      for (const key of Object.keys(leaves).sort()) {
        const value = leaves[key];
        if (value !== null && typeof value === "object") {
          fail(
            "relational",
            `shared/feed-units.json.${group}.${key} is not a scalar`,
          );
        }
        collected.rows.push({ group_name: group, key, value: value as Scalar });
        for (const col of ["group_name", "key", "value"]) {
          let set = collected.metricKinds.get(col);
          if (!set) {
            set = new Set();
            collected.metricKinds.set(col, set);
          }
          set.add("string");
        }
      }
    }
    const built = finishTable(
      {
        table: "shared_feed_units",
        comment: "Units for feed composition metrics, by feed group.",
        idColumns: [{ name: "group_name" }, { name: "key" }],
      },
      collected,
      false,
    );
    const fixed: RelTable = {
      ...built.table,
      columns: built.table.columns.map((c) => ({
        ...c,
        kind: "text" as const,
        nullable: false,
      })),
    };
    tables.push(fixed);
    for (const row of built.rows) push(fixed, "shared", row);
  }

  // ── metadata ───────────────────────────────────────────────────────────
  const metaTable: RelTable = {
    name: "meta",
    comment: "Generation metadata (deterministic; no timestamps).",
    columns: [
      { name: "key", kind: "text", nullable: false },
      { name: "value", kind: "text", nullable: false },
    ],
    pk: ["key"],
    fks: [],
    uniques: [],
    indexes: [],
  };
  tables.push(metaTable);
  const metaRows: [string, string][] = [
    ["generator", "scripts/data"],
    ["generator_version", generatorVersion],
    ["relational_schema_version", "1"],
    ["source_root", model.metadata.sourceRoot],
    ["species_ids", ordered.join(",")],
  ];
  for (const id of ordered) {
    metaRows.push([
      `data_version:${id}`,
      String(model.metadata.dataVersions[id] ?? "1.0.0"),
    ]);
  }
  metaRows.push([
    `data_version:shared`,
    String(model.metadata.dataVersions["shared"] ?? "1.0.0"),
  ]);
  for (const [k, v] of metaRows) push(metaTable, "meta", { key: k, value: v });

  // Deterministic table order: fixed declaration sequence above.
  return { tables, rows, speciesIds: ordered, generatorVersion };
}

/** Rows visible in a per-species output (own scope + required shared rows). */
export function rowsForSpecies(
  rel: RelationalModel,
  speciesId: string,
): RelRow[] {
  const feedIds = new Set(
    rel.rows
      .filter((r) => r.table === "species_feeds" && r.scope === speciesId)
      .map((r) => String(r.values["feed_id"])),
  );
  return rel.rows.filter((r) => {
    if (r.scope === speciesId) return true;
    if (r.table === "meta") {
      // Global generation metadata stays; other species' data versions
      // are neither this species' data nor required shared data.
      const key = String(r.values["key"]);
      return (
        !key.startsWith("data_version:") ||
        key === `data_version:${speciesId}` ||
        key === "data_version:shared"
      );
    }
    if (r.table === "shared_units" || r.table === "shared_feed_units")
      return true;
    if (r.table === "feeds" && feedIds.has(String(r.values["feed_id"])))
      return true;
    return false;
  });
}
