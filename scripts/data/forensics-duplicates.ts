import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { FileInventory } from "./forensics-scan";

/** Canonical JSON: recursively sorted keys, compact separators. */
export function canonicalize(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalize).join(",")}]`;
  }
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([k, v]) => `${JSON.stringify(k)}:${canonicalize(v)}`);
    return `{${entries.join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

export function contentHash(value: unknown): string {
  return createHash("sha256").update(canonicalize(value)).digest("hex");
}

export interface ExactFileDuplicate {
  files: string[];
  hash: string;
}

export type RecordVerdict =
  | "exact duplicate"
  | "probable duplicate"
  | "related records"
  | "intentionally different"
  | "uncertain";

export interface RecordOverlap {
  fileA: string;
  keyA: string;
  fileB: string;
  keyB: string;
  verdict: RecordVerdict;
  differingFields: string[];
  evidence: string;
}

export interface NestedDuplication {
  file: string;
  keyPath: string;
  detail: string;
}

/** Files with byte-different but logically identical JSON content. */
export function findExactFileDuplicates(
  parsed: Map<string, unknown>,
): ExactFileDuplicate[] {
  const byHash = new Map<string, string[]>();
  for (const [path, value] of [...parsed.entries()].sort()) {
    const hash = contentHash(value);
    byHash.set(hash, [...(byHash.get(hash) ?? []), path]);
  }
  return [...byHash.entries()]
    .filter(([, files]) => files.length > 1)
    .map(([hash, files]) => ({ files: files.sort(), hash }))
    .sort((a, b) => (a.files[0]! < b.files[0]! ? -1 : 1));
}

/** A feed-like map: every value is an object carrying a `type` field. */
export function isFeedMap(value: unknown): boolean {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0) return false;
  return entries.every(([, v]) => {
    if (v === null || typeof v !== "object" || Array.isArray(v)) return false;
    const t = (v as Record<string, unknown>)["type"];
    return (
      (typeof t === "string" && t.length > 0) ||
      (Array.isArray(t) && t.every((x) => typeof x === "string"))
    );
  });
}

/** Conservative identity normalization: lowercase alphanumeric only. */
export function normalizeId(id: string): string {
  return id.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function scalarDiff(a: unknown, b: unknown, prefix: string): string[] {
  if (
    a !== null &&
    typeof a === "object" &&
    b !== null &&
    typeof b === "object"
  ) {
    if (Array.isArray(a) || Array.isArray(b)) {
      return canonicalize(a) === canonicalize(b) ? [] : [prefix || "(root)"];
    }
    const out: string[] = [];
    const keys = new Set([...Object.keys(a), ...Object.keys(b as object)]);
    for (const key of [...keys].sort()) {
      out.push(
        ...scalarDiff(
          (a as Record<string, unknown>)[key],
          (b as Record<string, unknown>)[key],
          prefix ? `${prefix}.${key}` : key,
        ),
      );
    }
    return out;
  }
  return canonicalize(a) === canonicalize(b) ? [] : [prefix || "(root)"];
}

/**
 * Pairwise record comparison across feed-like maps.
 * Same normalized id + identical entry → exact; same id + same type but
 * different values → probable duplicate (lists differing fields);
 * same id + different type → related; otherwise unreported.
 */
export function findRecordOverlaps(
  feedMaps: Map<string, Record<string, unknown>>,
): RecordOverlap[] {
  const out: RecordOverlap[] = [];
  const files = [...feedMaps.keys()].sort();
  for (let i = 0; i < files.length; i++) {
    for (let j = i + 1; j < files.length; j++) {
      const fileA = files[i]!;
      const fileB = files[j]!;
      const mapA = feedMaps.get(fileA)!;
      const mapB = feedMaps.get(fileB)!;
      const indexB = new Map<string, string>();
      for (const keyB of Object.keys(mapB)) {
        const n = normalizeId(keyB);
        if (!indexB.has(n)) indexB.set(n, keyB);
      }
      for (const keyA of Object.keys(mapA).sort()) {
        const keyB = indexB.get(normalizeId(keyA));
        if (keyB === undefined) continue;
        const recA = mapA[keyA] as Record<string, unknown>;
        const recB = mapB[keyB] as Record<string, unknown>;
        const differing = scalarDiff(recA, recB, "");
        if (differing.length === 0) {
          out.push({
            fileA,
            keyA,
            fileB,
            keyB,
            verdict: "exact duplicate",
            differingFields: [],
            evidence: `identical entry under ids \`${keyA}\` / \`${keyB}\``,
          });
          continue;
        }
        const typeA = canonicalize(recA["type"]);
        const typeB = canonicalize(recB["type"]);
        out.push({
          fileA,
          keyA,
          fileB,
          keyB,
          verdict: typeA === typeB ? "probable duplicate" : "related records",
          differingFields: differing,
          evidence:
            typeA === typeB
              ? `same id and type, ${differing.length} differing field(s): ${differing.slice(0, 8).join(", ")}`
              : `same id but different type (${typeA} vs ${typeB}); values also differ in ${differing.length} field(s)`,
        });
      }
    }
  }
  return out.sort((a, b) =>
    `${a.fileA}${a.keyA}${a.fileB}${a.keyB}` <
    `${b.fileA}${b.keyA}${b.fileB}${b.keyB}`
      ? -1
      : 1,
  );
}

/**
 * Structural redundancy: species/category names repeated as keys inside
 * files that are already scoped to them (e.g. a `species` wrapper object,
 * or `{heifer, steer}` namespacing inside `beef/`).
 */
export function findNestedDuplication(
  parsed: Map<string, unknown>,
): NestedDuplication[] {
  const out: NestedDuplication[] = [];
  for (const [path, value] of [...parsed.entries()].sort()) {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      continue;
    }
    const dir = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
    const scope = dir.split("/").pop() ?? "";
    for (const key of Object.keys(value as Record<string, unknown>)) {
      if (key === "species") {
        out.push({
          file: path,
          keyPath: key,
          detail: `generic \`species\` wrapper inside ${dir === "_source" ? "legacy snapshot" : "scoped file"} — nesting level duplicates the scoping the directory already provides`,
        });
      } else if (
        scope !== "" &&
        scope !== "_source" &&
        normalizeId(key) === normalizeId(scope) &&
        key !== scope
      ) {
        out.push({
          file: path,
          keyPath: key,
          detail: `key \`${key}\` restates its own directory scope \`${scope}\``,
        });
      }
    }
  }
  return out.sort((a, b) => (a.file < b.file ? -1 : 1));
}

export interface JsonDiff {
  path: string;
  kind: "added" | "removed" | "changed";
  oldValue?: unknown;
  newValue?: unknown;
}

/**
 * Structural diff between two JSON values. Key order-insensitive
 * (compares by key identity), capped for report sanity.
 */
export function diffJson(
  oldValue: unknown,
  newValue: unknown,
  basePath = "",
  cap = 50,
): JsonDiff[] {
  const out: JsonDiff[] = [];
  const walk = (a: unknown, b: unknown, path: string): void => {
    if (out.length >= cap || canonicalize(a) === canonicalize(b)) return;
    if (
      a !== null &&
      typeof a === "object" &&
      b !== null &&
      typeof b === "object" &&
      !Array.isArray(a) &&
      !Array.isArray(b)
    ) {
      const keys = new Set([...Object.keys(a), ...Object.keys(b as object)]);
      for (const key of [...keys].sort()) {
        const child = path ? `${path}.${key}` : key;
        const hasA = Object.prototype.hasOwnProperty.call(a, key);
        const hasB = Object.prototype.hasOwnProperty.call(b, key);
        if (hasA && !hasB) {
          out.push({
            path: child,
            kind: "removed",
            oldValue: (a as Record<string, unknown>)[key],
          });
        } else if (!hasA && hasB) {
          out.push({
            path: child,
            kind: "added",
            newValue: (b as Record<string, unknown>)[key],
          });
        } else {
          walk(
            (a as Record<string, unknown>)[key],
            (b as Record<string, unknown>)[key],
            child,
          );
        }
      }
      return;
    }
    out.push({
      path: path || "(root)",
      kind: "changed",
      oldValue: a,
      newValue: b,
    });
  };
  walk(oldValue, newValue, basePath);
  return out;
}

export async function loadValidJson(
  root: string,
  files: FileInventory[],
): Promise<Map<string, unknown>> {
  const out = new Map<string, unknown>();
  for (const file of files) {
    if (!file.json || !file.jsonValid) continue;
    const raw = await readFile(join(root, file.path), "utf-8");
    out.set(file.path, JSON.parse(raw));
  }
  return out;
}
