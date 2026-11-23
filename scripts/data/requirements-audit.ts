import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

export interface AuditIssue {
  species: string;
  file: string;
  path: string;
  reason: string;
}

export class RequirementsAuditError extends Error {
  readonly issues: AuditIssue[];
  constructor(issues: AuditIssue[]) {
    super(
      `requirements audit failed with ${issues.length} issue(s):\n` +
        issues
          .map(
            (i) =>
              `  - [${i.species}] ${i.file}${i.path ? ` at ${i.path}` : ""}: ${i.reason}`,
          )
          .join("\n"),
    );
    this.name = "RequirementsAuditError";
    this.issues = issues;
  }
}

export interface SpeciesExpectation {
  species: string;
  /** Requirement-domain files that must exist under the species dir. */
  files: string[];
  /** Subset that may be created as an explicit {} placeholder if missing. */
  placeholderAllowed: string[];
}

/**
 * Explicit ownership map. No heuristics: a requirement dataset belongs to
 * exactly the species listed here. Unknown species directories fail the
 * audit instead of being guessed.
 */
export const EXPECTATIONS: SpeciesExpectation[] = [
  {
    species: "horse",
    files: ["requirements.json", "mineral-requirements.json"],
    placeholderAllowed: [],
  },
  {
    species: "dairy",
    files: [
      "requirements.json",
      "milk-production.json",
      "lactation.json",
      "dry-matter-intake.json",
    ],
    placeholderAllowed: [],
  },
  { species: "beef", files: ["requirements.json"], placeholderAllowed: [] },
  { species: "goat", files: ["requirements.json"], placeholderAllowed: [] },
  { species: "sheep", files: ["requirements.json"], placeholderAllowed: [] },
  { species: "rabbit", files: ["requirements.json"], placeholderAllowed: [] },
  {
    species: "poultry",
    files: ["requirements.json"],
    placeholderAllowed: ["requirements.json"],
  },
];

const EXPECTED_SPECIES = EXPECTATIONS.map((e) => e.species).sort();

/** Object-valued unit-registry keys (case-insensitive). Scalars are record fields, not registries. */
function isUnitRegistryKey(key: string): boolean {
  const lower = key.toLowerCase();
  return (
    lower === "unit" ||
    lower === "units" ||
    lower === "unites" ||
    lower === "requirementsunits" ||
    lower === "mineralunits" ||
    lower.endsWith("_unit") ||
    lower.endsWith("_units")
  );
}

export interface AuditResult {
  species: string[];
  filesChecked: string[];
  leavesConserved: number;
  created: string[];
  mapEntriesAdded: number;
}

async function readJson(abs: string): Promise<unknown> {
  return JSON.parse(await readFile(abs, "utf-8"));
}

/** Multiset of key records + scalar leaf values. Catches renames, edits, adds, drops. */
export function collectLeaves(
  node: unknown,
  base: string,
  out: string[],
): void {
  if (node !== null && typeof node === "object") {
    if (Array.isArray(node)) {
      node.forEach((v, i) => collectLeaves(v, `${base}[${i}]`, out));
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      out.push(`${base}.${k}`);
      collectLeaves(v, `${base}.${k}`, out);
    }
    return;
  }
  out.push(`${base}=${JSON.stringify(node) ?? "null"}`);
}

function walkIssues(
  node: unknown,
  base: string,
  onKey: (path: string, key: string, value: unknown) => void,
): void {
  if (node === null || typeof node !== "object") return;
  if (Array.isArray(node)) {
    node.forEach((v, i) => walkIssues(v, `${base}[${i}]`, onKey));
    return;
  }
  for (const [k, v] of Object.entries(node)) {
    const path = base === "$" ? `$.${k}` : `${base}.${k}`;
    onKey(path, k, v);
    walkIssues(v, path, onKey);
  }
}

/**
 * Audits requirements ownership inside `previewDir` (preview-local only;
 * never resolves `data/`). Creates explicitly-allowed empty placeholders,
 * records provenance, and proves leaf-level conservation. Throws
 * RequirementsAuditError on any violation — never guesses.
 */
export async function auditRequirements(
  previewDir: string,
): Promise<AuditResult> {
  const root = resolve(previewDir);
  const issues: AuditIssue[] = [];
  const created: string[] = [];
  const fail = (species: string, file: string, path: string, reason: string) =>
    issues.push({ species, file, path, reason });

  // 1. Species presence: exactly the expected set, each with meta.json.
  let dirNames: string[];
  try {
    dirNames = (await readdir(root, { withFileTypes: true }))
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();
  } catch (err) {
    throw new RequirementsAuditError([
      {
        species: "(preview)",
        file: ".",
        path: "",
        reason: `cannot read preview dir: ${(err as Error).message}`,
      },
    ]);
  }
  const speciesDirs = dirNames.filter((d) => d !== "shared");
  for (const s of EXPECTED_SPECIES) {
    if (!speciesDirs.includes(s)) {
      fail(
        s,
        `${s}/`,
        "",
        `species directory missing (expected one of: ${EXPECTED_SPECIES.join(", ")})`,
      );
      continue;
    }
    try {
      await readFile(join(root, s, "meta.json"), "utf-8");
    } catch {
      fail(s, `${s}/meta.json`, "", "species meta.json missing");
    }
  }
  for (const s of speciesDirs) {
    if (!EXPECTED_SPECIES.includes(s)) {
      fail(
        s,
        `${s}/`,
        "",
        "unexpected species directory — ownership ambiguous, refusing to guess",
      );
    }
  }

  // 2. Snapshot leaves before any change (conservation baseline).
  const before: string[] = [];
  const parsed = new Map<string, unknown>();
  for (const exp of EXPECTATIONS) {
    for (const file of exp.files) {
      const rel = `${exp.species}/${file}`;
      try {
        const value = await readJson(join(root, rel));
        parsed.set(rel, value);
        collectLeaves(value, "$", before);
      } catch {
        // Missing/unparseable handled below; nothing to snapshot.
      }
    }
  }

  // 3. Ensure expected files (placeholders only where explicitly allowed).
  for (const exp of EXPECTATIONS) {
    for (const file of exp.files) {
      const rel = `${exp.species}/${file}`;
      if (parsed.has(rel)) continue;
      if (exp.placeholderAllowed.includes(file)) {
        await writeFile(join(root, rel), "{}\n");
        parsed.set(rel, {});
        created.push(rel);
        continue;
      }
      try {
        await readFile(join(root, rel), "utf-8");
        fail(exp.species, rel, "", "file unreadable or invalid JSON");
      } catch {
        fail(
          exp.species,
          rel,
          "",
          "expected requirement file missing and placeholders not allowed",
        );
      }
    }
  }

  // 4. No shared requirements file may exist.
  try {
    await readFile(join(root, "shared", "requirements.json"), "utf-8");
    fail(
      "(shared)",
      "shared/requirements.json",
      "",
      "generic shared requirements file is not supported by forensic evidence",
    );
  } catch {
    // Absent — correct.
  }

  // 5. Per-file structural checks.
  for (const [rel, value] of parsed) {
    const species = rel.split("/")[0]!;
    walkIssues(value, "$", (path, key, v) => {
      if (
        isUnitRegistryKey(key) &&
        v !== null &&
        typeof v === "object" &&
        Object.keys(v).length > 0
      ) {
        fail(
          species,
          rel,
          path,
          `unit registry object \`${key}\` belongs in ${species}/${species}-unit.json, not in requirements data`,
        );
      }
      if (key === "tolerancePercent") {
        fail(
          species,
          rel,
          path,
          "mineral safety-limit marker inside nutritional requirements — limits belong in minerals-limits.json",
        );
      }
    });
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      for (const k of Object.keys(value)) {
        if (EXPECTED_SPECIES.includes(k) && k !== species) {
          fail(
            species,
            rel,
            `$.${k}`,
            `top-level key belongs to species \`${k}\` — cross-species contamination`,
          );
        }
      }
    }
  }

  // 6. Beef keeps heifer + steer, each with requirements.
  const beef = parsed.get("beef/requirements.json");
  if (
    beef !== undefined &&
    (beef === null || typeof beef !== "object" || Array.isArray(beef))
  ) {
    fail(
      "beef",
      "beef/requirements.json",
      "$",
      "requirements must be a JSON object",
    );
  } else if (beef !== undefined) {
    const keys = Object.keys(beef as Record<string, unknown>).sort();
    if (JSON.stringify(keys) !== JSON.stringify(["heifer", "steer"])) {
      fail(
        "beef",
        "beef/requirements.json",
        "$",
        `must preserve exactly heifer + steer, found: ${keys.join(", ") || "(empty)"}`,
      );
    } else {
      for (const group of ["heifer", "steer"] as const) {
        const g = (beef as Record<string, unknown>)[group];
        if (
          g === null ||
          typeof g !== "object" ||
          Array.isArray(g) ||
          !("requirements" in g)
        ) {
          fail(
            "beef",
            "beef/requirements.json",
            `$.${group}`,
            "group must contain a requirements table",
          );
        }
      }
    }
  }

  // 7. Horse trio separation.
  const horseReq = parsed.get("horse/requirements.json");
  if (
    horseReq !== undefined &&
    horseReq !== null &&
    typeof horseReq === "object" &&
    !Array.isArray(horseReq)
  ) {
    for (const k of [
      "minerals",
      "minerals-limits",
      "mineral-requirements",
      "tolerancePercent",
    ]) {
      if (k in horseReq) {
        fail(
          "horse",
          "horse/requirements.json",
          `$.${k}`,
          "mineral domain mixed into nutritional requirements",
        );
      }
    }
  }
  const horseMinReq = parsed.get("horse/mineral-requirements.json");
  if (horseMinReq !== undefined) {
    let hasTol = false;
    walkIssues(horseMinReq, "$", (_path, key) => {
      if (key === "tolerancePercent") hasTol = true;
    });
    if (hasTol)
      fail(
        "horse",
        "horse/mineral-requirements.json",
        "$",
        "safety-limit marker inside mineral requirements",
      );
  }
  try {
    const limits = (await readJson(
      join(root, "horse", "minerals-limits.json"),
    )) as Record<string, unknown>;
    for (const mineral of ["calcium", "phosphorus"]) {
      if (!(mineral in limits)) {
        fail(
          "horse",
          "horse/minerals-limits.json",
          `$`,
          `expected mineral record \`${mineral}\` missing`,
        );
      }
    }
  } catch {
    fail(
      "horse",
      "horse/minerals-limits.json",
      "",
      "mineral safety-limit file missing or unreadable",
    );
  }

  if (issues.length > 0) throw new RequirementsAuditError(issues);

  // 8. Conservation: leaves before == leaves after (placeholders add none).
  const after: string[] = [];
  for (const exp of EXPECTATIONS) {
    for (const file of exp.files) {
      const rel = `${exp.species}/${file}`;
      try {
        collectLeaves(await readJson(join(root, rel)), "$", after);
      } catch (err) {
        throw new RequirementsAuditError([
          ...issues,
          {
            species: exp.species,
            file: rel,
            path: "",
            reason: `unreadable after audit: ${(err as Error).message}`,
          },
        ]);
      }
    }
  }
  const count = (xs: string[]) => {
    const m = new Map<string, number>();
    for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1);
    return m;
  };
  const beforeCount = count(before);
  const afterCount = count(after);
  const sameKeys =
    beforeCount.size === afterCount.size &&
    [...beforeCount.keys()].every(
      (k) => beforeCount.get(k) === afterCount.get(k),
    );
  if (!sameKeys) {
    const missing = [...beforeCount.keys()].filter(
      (k) => (afterCount.get(k) ?? 0) < (beforeCount.get(k) ?? 0),
    );
    const added = [...afterCount.keys()].filter(
      (k) => (afterCount.get(k) ?? 0) > (beforeCount.get(k) ?? 0),
    );
    throw new RequirementsAuditError([
      ...issues,
      {
        species: "(preview)",
        file: ".",
        path: "",
        reason: `leaf conservation failed — missing: ${missing.slice(0, 5).join("; ") || "none"}; added: ${added.slice(0, 5).join("; ") || "none"}`,
      },
    ]);
  }

  // 9. Provenance: append audit + placeholder entries (deduped → idempotent).
  const mapAbs = join(root, "transformation-map.json");
  let map: { transformations: unknown[]; [k: string]: unknown };
  try {
    map = JSON.parse(await readFile(mapAbs, "utf-8"));
  } catch {
    map = {
      version: 1,
      scope: "data/",
      generatedBy: "data:organize",
      transformations: [],
      review: [],
    };
  }
  if (!Array.isArray(map.transformations)) map.transformations = [];
  const list = map.transformations as {
    type: string;
    sourceFile: string;
    sourcePath: string;
    destFile: string;
    destPath: string;
    detail: string;
  }[];
  let mapEntriesAdded = 0;
  const filesChecked = EXPECTATIONS.flatMap((e) =>
    e.files.map((f) => `${e.species}/${f}`),
  ).sort();
  const auditDetail =
    `requirements ownership audit passed: ${EXPECTED_SPECIES.length} species, ` +
    `${filesChecked.length} files, ${after.length} leaves conserved ` +
    `(${filesChecked.join(", ")})`;
  if (!list.some((t) => t.type === "audit" && t.detail === auditDetail)) {
    list.push({
      sourceFile: "(verification)",
      sourcePath: "",
      destFile: "(verification)",
      destPath: "",
      type: "audit",
      detail: auditDetail,
    });
    mapEntriesAdded += 1;
  }
  for (const rel of created) {
    if (
      !list.some(
        (t) =>
          t.type === "placeholder" && t.destFile === rel && t.destPath === "$",
      )
    ) {
      list.push({
        sourceFile: "(none — intentional empty placeholder)",
        sourcePath: "",
        destFile: rel,
        destPath: "$",
        type: "placeholder",
        detail: `created explicit {} placeholder for ${rel}: no source requirement data exists and none was invented`,
      });
      mapEntriesAdded += 1;
    }
  }
  await writeFile(mapAbs, `${JSON.stringify(map, null, 2)}\n`);

  return {
    species: EXPECTED_SPECIES,
    filesChecked,
    leavesConserved: after.length,
    created,
    mapEntriesAdded,
  };
}
