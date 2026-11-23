import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { FileInventory } from "./forensics-scan";

export type Ownership =
  | "species-specific"
  | "shared"
  | "partially-shared"
  | "provenance"
  | "documentation"
  | "unclear";

export interface Classification {
  path: string;
  ownership: Ownership;
  species?: string;
  reasons: string[];
}

export interface Relationship {
  from: string;
  to: string;
  kind:
    | "snapshot-of"
    | "consumed-by-core"
    | "embeds-species-content"
    | "id-overlap";
  detail: string;
}

export interface CleanupFinding {
  path: string;
  issue: string;
  severity: "review" | "note";
  detail: string;
}

/** Species tokens searched for inside file contents (word-boundary match). */
const SPECIES_TOKENS = [
  "horse",
  "dairy",
  "beef",
  "sheep",
  "goat",
  "poultry",
  "rabbit",
  "steer",
  "heifer",
  "ruminant",
] as const;

const KNOWN_SPECIES_DIRS = new Set([
  "horse",
  "dairy",
  "beef",
  "sheep",
  "goat",
  "poultry",
  "rabbit",
]);

/** Split identifiers into words: camelCase, snake_case and kebab-case. */
function wordsOf(id: string): string[] {
  return id
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

/** Species tokens found in object KEYS (depth ≤ 3), e.g. `poultryMe` → poultry. */
function keySpeciesTokens(value: unknown): string[] {
  const found = new Set<string>();
  const walk = (node: unknown, depth: number): void => {
    if (node === null || typeof node !== "object" || depth > 3) return;
    for (const key of Object.keys(node)) {
      for (const word of wordsOf(key)) {
        if ((SPECIES_TOKENS as readonly string[]).includes(word)) {
          found.add(word);
        }
      }
      walk((node as Record<string, unknown>)[key], depth + 1);
    }
  };
  walk(value, 0);
  return [...found].sort();
}

export interface ClassifyInput {
  /** Repository root (used to locate `packages/core` for consumption evidence). */
  repoRoot: string;
  files: FileInventory[];
  /** Parsed JSON per path (only valid JSON). */
  parsed: Map<string, unknown>;
}

/** Ownership + relationship analysis. Read-only. */
export async function classifyAll(input: ClassifyInput): Promise<{
  classifications: Classification[];
  relationships: Relationship[];
}> {
  const classifications: Classification[] = [];
  const relationships: Relationship[] = [];

  for (const file of input.files) {
    const dir = file.path.includes("/")
      ? file.path.slice(0, file.path.lastIndexOf("/"))
      : "";
    const cls: Classification = {
      path: file.path,
      ownership: "unclear",
      reasons: [],
    };

    if (!file.json) {
      cls.ownership = "documentation";
      cls.reasons.push("non-JSON file — documentation, not a dataset");
      classifications.push(cls);
      continue;
    }
    if (dir === "_source") {
      cls.ownership = "provenance";
      cls.reasons.push(
        "legacy pre-migration snapshot retained for provenance; not a live dataset",
      );
      classifications.push(cls);
      continue;
    }

    const tokens = file.jsonValid
      ? keySpeciesTokens(input.parsed.get(file.path))
      : [];

    if (dir === "_shared") {
      const speciesTokens = tokens.filter((t) =>
        (KNOWN_SPECIES_DIRS as Set<string>).has(t),
      );
      const columnTokens = tokens.filter((t) => !speciesTokens.includes(t));
      if (speciesTokens.length > 0 || columnTokens.length > 0) {
        cls.ownership = "partially-shared";
        cls.reasons.push(
          `shared location but embeds species-scoped content (${tokens.join(", ")}) — e.g. per-species columns in a common table`,
        );
        for (const t of tokens) {
          relationships.push({
            from: file.path,
            to: t,
            kind: "embeds-species-content",
            detail: `contains species token \`${t}\``,
          });
        }
      } else {
        cls.ownership = "shared";
        cls.reasons.push("no species-scoped content detected");
      }
      classifications.push(cls);
      continue;
    }

    if (KNOWN_SPECIES_DIRS.has(dir)) {
      cls.ownership = "species-specific";
      cls.species = dir;
      cls.reasons.push(`lives under the species directory \`data/${dir}/\``);
      const foreign = tokens.filter(
        (t) =>
          t !== dir && !(dir === "beef" && (t === "steer" || t === "heifer")),
      );
      if (foreign.length > 0) {
        cls.reasons.push(
          `also mentions other species tokens (${foreign.join(", ")}) — inspect before assuming purity`,
        );
      }
      classifications.push(cls);
      continue;
    }

    cls.reasons.push(
      `directory \`${dir || "(root)"}\` is not a known species scope`,
    );
    classifications.push(cls);
  }

  relationships.push(...(await findCoreConsumption(input.repoRoot)));
  return {
    classifications: classifications.sort((a, b) => (a.path < b.path ? -1 : 1)),
    relationships: relationships.sort((a, b) =>
      `${a.from}${a.to}` < `${b.from}${b.to}` ? -1 : 1,
    ),
  };
}

/**
 * Evidence of which datasets core actually consumes: scans package source
 * for imports of generated/data packages (read-only).
 */
async function findCoreConsumption(repoRoot: string): Promise<Relationship[]> {
  const out: Relationship[] = [];
  const hits = new Map<string, Set<string>>();
  async function walk(dir: string): Promise<void> {
    let entries;
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of [...entries].sort((a, b) =>
      a.name < b.name ? -1 : 1,
    )) {
      if (entry.name === "node_modules" || entry.name === "dist") continue;
      const abs = join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(abs);
      } else if (/\.(ts|tsx)$/.test(entry.name)) {
        const text = await readFile(abs, "utf-8");
        for (const m of text.matchAll(
          /from\s+["'](@vetwo\/feed-data[^"']*|(\.\.?\/)+generated\/[^"']*)["']/g,
        )) {
          const set = hits.get(m[1]!) ?? new Set<string>();
          set.add(abs.replace(`${repoRoot}/`, ""));
          hits.set(m[1]!, set);
        }
      }
    }
  }
  await walk(join(repoRoot, "packages", "core"));
  for (const [spec, users] of [...hits.entries()].sort()) {
    out.push({
      from: spec,
      to: "packages/core",
      kind: "consumed-by-core",
      detail: `imported by ${[...users].sort().join(", ")}`,
    });
  }
  return out;
}

/**
 * Flags files that bundle several datasets/concepts under one roof.
 * Feed maps (many uniform entries) and meta manifests are excluded —
 * their key counts reflect records, not concepts.
 */
function mixedContentFindings(
  path: string,
  value: Record<string, unknown>,
): CleanupFinding[] {
  const out: CleanupFinding[] = [];
  if (path.endsWith("/meta.json")) return out;
  const topEntries = Object.entries(value);
  if (
    topEntries.length > 0 &&
    topEntries.every(([, v]) => {
      if (v === null || typeof v !== "object" || Array.isArray(v)) return false;
      const t = (v as Record<string, unknown>)["type"];
      return typeof t === "string" || Array.isArray(t);
    })
  ) {
    return out; // uniform feed map — keys are records, not concepts
  }
  const CONCEPTS = [
    "requirements",
    "minerals",
    "feeds",
    "feedstuff",
    "units",
    "unites",
    "consumptionrange",
    "limits",
  ];
  const norm = (k: string) => k.toLowerCase().replace(/[^a-z]/g, "");
  const topKeys = Object.keys(value);
  const conceptHits = topKeys.filter((k) => {
    const n = norm(k);
    return (
      CONCEPTS.includes(n) ||
      n.startsWith("dmbasis") ||
      n.startsWith("drymatter")
    );
  });
  if (conceptHits.length >= 2) {
    out.push({
      path,
      issue: "mixed concepts in one file",
      severity: "review",
      detail: `top-level keys (${topKeys.join(", ")}) span multiple concepts (${conceptHits.join(", ")}) — split candidate, needs a human decision`,
    });
    return out;
  }
  // Embedded standalone datasets: several top-level values that each look
  // like a dataset of their own (e.g. beef {heifer:{requirements,units},…}).
  const embedded = topKeys.filter((k) => {
    const v = value[k];
    if (v === null || typeof v !== "object" || Array.isArray(v)) return false;
    const sub = Object.keys(v as Record<string, unknown>).map(norm);
    return sub.includes("requirements") || sub.includes("units");
  });
  if (embedded.length >= 2) {
    out.push({
      path,
      issue: "multiple embedded datasets in one file",
      severity: "review",
      detail: `top-level keys (${embedded.join(", ")}) each contain their own requirements/units tables — split-or-keep needs a human decision`,
    });
  }
  return out;
}

/** Digit runs masked: `pregnant_10m` and `pregnant_1m` are a series, not a typo. */
function maskDigits(key: string): string {
  return key.replace(/\d+(\.\d+)?/g, "#");
}

function words(key: string): string[] {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .split("_")
    .filter(Boolean);
}
function editDistance(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [
    i,
    ...Array(b.length).fill(0),
  ]);
  for (let j = 1; j <= b.length; j++) dp[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i]![j] = Math.min(
        dp[i - 1]![j]! + 1,
        dp[i]![j - 1]! + 1,
        dp[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length]![b.length]!;
}

/**
 * Data-quality findings. Never judges scientific values — only structure,
 * naming, redundancy and placeholders.
 */
export function findCleanupIssues(
  files: FileInventory[],
  parsed: Map<string, unknown>,
): CleanupFinding[] {
  const out: CleanupFinding[] = [];
  const push = (
    path: string,
    issue: string,
    severity: "review" | "note",
    detail: string,
  ) => out.push({ path, issue, severity, detail });

  for (const file of files) {
    if (!file.json) continue;
    if (file.zeroByte) {
      push(
        file.path,
        "zero-byte file",
        "review",
        "never valid input; use `{}` for intentionally empty data",
      );
      continue;
    }
    if (!file.jsonValid) {
      push(
        file.path,
        "malformed JSON",
        "review",
        file.jsonError ?? "parse error",
      );
      continue;
    }
    const value = parsed.get(file.path);
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      const keys = Object.keys(value);
      if (keys.length === 0) {
        push(
          file.path,
          "explicitly empty object",
          "note",
          "schema-valid placeholder — confirm the emptiness is intentional",
        );
      } else {
        out.push(
          ...mixedContentFindings(file.path, value as Record<string, unknown>),
        );
      }
    }
  }

  // Near-duplicate keys across the corpus (typos / inconsistent naming).
  const keyOwners = new Map<string, { raw: string; file: string }[]>();
  for (const [path, value] of parsed) {
    if (path.includes("_source")) continue;
    const collect = (node: unknown, depth: number) => {
      if (node === null || typeof node !== "object" || depth > 2) return;
      for (const key of Object.keys(node)) {
        const list = keyOwners.get(key) ?? [];
        list.push({ raw: key, file: path });
        keyOwners.set(key, list);
        collect((node as Record<string, unknown>)[key], depth + 1);
      }
    };
    collect(value, 0);
  }
  // Near-duplicate keys (typos / inconsistent naming / convention splits).
  // Precision rules — numeric series are data, not typos:
  // - keys equal after masking digit runs are a series (pregnant_1m…11m) → skip
  // - same-word-count pairs sharing all-but-one non-numeric word are related
  //   records (Rice_bran vs Rice_grain) → skip
  // - systematic code families sharing a stem with tiny middles
  //   (caEquation vs cpEquation) → skip
  // Flagged: casing-only differences, substring/plural relations
  // (stallion_breeding vs stallions_breeding), cross-file convention splits
  // (Barley_straw vs barleyStraw), and residual edit-distance ≤2 pairs.
  const keys = [...keyOwners.keys()].sort();
  const seen = new Set<string>();
  const flag = (a: string, b: string, why: string) => {
    const id = [a, b].sort().join("|");
    if (seen.has(id)) return;
    seen.add(id);
    push(
      keyOwners.get(a)![0]!.file,
      why,
      "review",
      `\`${a}\` (${keyOwners.get(a)![0]!.file}) ↔ \`${b}\` (${keyOwners.get(b)![0]!.file})`,
    );
  };
  /** Case-insensitive common prefix/suffix lengths. */
  const affix = (x: string, y: string): { pre: number; suf: number } => {
    const a = x.toLowerCase();
    const bb = y.toLowerCase();
    let pre = 0;
    while (pre < a.length && pre < bb.length && a[pre] === bb[pre]) pre += 1;
    let suf = 0;
    while (
      suf < a.length - pre &&
      suf < bb.length - pre &&
      a[a.length - 1 - suf] === bb[bb.length - 1 - suf]
    ) {
      suf += 1;
    }
    return { pre, suf };
  };
  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      const a = keys[i]!;
      const b = keys[j]!;
      if (a === b) continue;
      if (a.toLowerCase() === b.toLowerCase()) {
        flag(a, b, "inconsistent key casing");
        continue;
      }
      if (maskDigits(a) === maskDigits(b)) continue; // numeric series
      const longer = a.length >= b.length ? a : b;
      const shorter = a.length >= b.length ? b : a;
      if (
        shorter.length >= 4 &&
        Math.abs(a.length - b.length) <= 2 &&
        longer.toLowerCase().includes(shorter.toLowerCase())
      ) {
        flag(a, b, "possible key typo / inconsistent naming");
        continue;
      }
      const wa = words(a);
      const wb = words(b);
      if (wa.length > 1 && wa.length === wb.length) {
        const diffs = wa.filter((w, k) => w !== wb[k]);
        if (
          diffs.length === 1 &&
          diffs.every((w) => w.length >= 3 && !/^\d+$/.test(w))
        ) {
          continue; // related records sharing all-but-one word
        }
      }
      const { pre, suf } = affix(a, b);
      const midA = a.slice(pre, a.length - suf);
      const midB = b.slice(pre, b.length - suf);
      if (
        midA.length > 0 &&
        midB.length > 0 &&
        midA.length <= 2 &&
        midB.length <= 2 &&
        ((pre >= 1 && suf >= 3) || pre >= 4 || suf >= 4)
      ) {
        continue; // systematic code family (caEquation vs cpEquation)
      }
      if (
        a.length >= 5 &&
        b.length >= 5 &&
        Math.abs(a.length - b.length) <= 2 &&
        editDistance(a.toLowerCase(), b.toLowerCase()) <= 2
      ) {
        flag(a, b, "possible key typo / inconsistent naming");
      }
    }
  }

  // Naming-convention split: camelCase catalog vs Snake_Case catalog.
  const camel = new Set<string>();
  const snake = new Set<string>();
  for (const [path, value] of parsed) {
    if (!/feeds?\.json$|general-feeds\.json$/.test(path)) continue;
    if (path.includes("_source")) continue;
    if (value === null || typeof value !== "object") continue;
    const entries = Object.entries(value);
    for (const [k] of entries) {
      if (/[A-Z]/.test(k)) camel.add(`${path}#${k}`);
      if (k.includes("_")) snake.add(`${path}#${k}`);
    }
  }
  if (camel.size > 0 && snake.size > 0) {
    push(
      "_shared/general-feeds.json",
      "naming-convention split across catalogs",
      "review",
      `shared catalog uses camelCase (${camel.size} keys) while species feeds use Snake_Case (${snake.size} keys) — agree on one convention before any id-based join`,
    );
  }

  return out.sort((a, b) =>
    `${a.path}${a.issue}` < `${b.path}${b.issue}` ? -1 : 1,
  );
}
