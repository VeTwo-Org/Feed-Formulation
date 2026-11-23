import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";

export type TopType =
  | "object"
  | "array"
  | "scalar"
  | "invalid-json"
  | "non-json";

export interface FileInventory {
  /** POSIX path relative to the scanned root, e.g. `horse/feeds.json`. */
  path: string;
  size: number;
  zeroByte: boolean;
  /** True for `{}`, `[]` or zero-byte JSON files. */
  empty: boolean;
  json: boolean;
  jsonValid: boolean;
  jsonError?: string;
  topType: TopType;
  /** Depth-0 keys (objects) or `[]`. */
  topKeys: string[];
  /** Key count for objects, length for arrays, undefined otherwise. */
  recordCount?: number;
  /**
   * Compact structural sketch, e.g. `object{requirements:object,units:object}`
   * or `object[str→object{type,de}]` for uniform maps. Truncated.
   */
  shape: string;
}

export interface ScanResult {
  root: string;
  files: FileInventory[];
  dirs: string[];
}

/** Recursive, sorted, read-only inventory of a directory tree. */
export async function scanTree(root: string): Promise<ScanResult> {
  const files: FileInventory[] = [];
  const dirs: string[] = [];
  await walk(root, "", files, dirs);
  files.sort((a, b) => (a.path < b.path ? -1 : 1));
  dirs.sort();
  return { root, files, dirs };
}

async function walk(
  root: string,
  rel: string,
  files: FileInventory[],
  dirs: string[],
): Promise<void> {
  const abs = rel === "" ? root : join(root, rel);
  const entries = await readdir(abs, { withFileTypes: true });
  entries.sort((a, b) => (a.name < b.name ? -1 : 1));
  for (const entry of entries) {
    const relPath = rel === "" ? entry.name : `${rel}/${entry.name}`;
    if (entry.isDirectory()) {
      dirs.push(relPath);
      await walk(root, relPath, files, dirs);
    } else if (entry.isFile()) {
      files.push(await inspectFile(root, relPath));
    }
  }
}

async function inspectFile(
  root: string,
  relPath: string,
): Promise<FileInventory> {
  const abs = join(root, relPath);
  const size = (await stat(abs)).size;
  const base: FileInventory = {
    path: relPath,
    size,
    zeroByte: size === 0,
    empty: size === 0,
    json: relPath.endsWith(".json"),
    jsonValid: false,
    topType: size === 0 ? "invalid-json" : "non-json",
    topKeys: [],
    shape: size === 0 ? "zero-byte" : "non-json",
  };
  if (!base.json || size === 0) return base;

  let raw: string;
  try {
    raw = await readFile(abs, "utf-8");
  } catch (err) {
    return { ...base, jsonError: `unreadable: ${(err as Error).message}` };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    return {
      ...base,
      jsonError: (err as Error).message.split("\n")[0] ?? "parse error",
    };
  }
  base.jsonValid = true;
  if (Array.isArray(parsed)) {
    base.topType = "array";
    base.recordCount = parsed.length;
    base.empty = parsed.length === 0;
    base.shape = `array[${parsed.length}]<${elementKinds(parsed)}>`;
    return base;
  }
  if (parsed !== null && typeof parsed === "object") {
    const keys = Object.keys(parsed);
    base.topType = "object";
    base.topKeys = keys;
    base.recordCount = keys.length;
    base.empty = keys.length === 0;
    base.shape = `object{${keys
      .slice(0, 12)
      .map((k) => `${k}:${kindOf((parsed as Record<string, unknown>)[k])}`)
      .join(",")}${keys.length > 12 ? ",…" : ""}}`;
    return base;
  }
  base.topType = "scalar";
  base.shape = `scalar(${typeof parsed})`;
  return base;
}

function kindOf(value: unknown): string {
  if (Array.isArray(value)) return `array[${value.length}]`;
  if (value !== null && typeof value === "object") {
    const keys = Object.keys(value);
    if (
      keys.length > 0 &&
      keys.every((k) => {
        const v = (value as Record<string, unknown>)[k];
        return v !== null && typeof v === "object" && !Array.isArray(v);
      })
    ) {
      return "map→object";
    }
    return `object{${keys.length}}`;
  }
  return typeof value;
}

function elementKinds(values: unknown[]): string {
  const kinds = new Set(values.slice(0, 20).map(kindOf));
  return [...kinds].sort().join("|") || "empty";
}
