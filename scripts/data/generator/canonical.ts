import { createHash } from "node:crypto";

/** Recursively sorts object keys. Arrays keep their order (ordered data). */
export function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value).sort()) {
      out[key] = sortKeysDeep((value as Record<string, unknown>)[key]);
    }
    return out;
  }
  return value;
}

/** Canonical JSON string: sorted keys, compact separators. */
export function canonicalize(value: unknown): string {
  return JSON.stringify(sortKeysDeep(value));
}

/** Human-readable canonical JSON: sorted keys, 2-space indent, trailing newline. */
export function serializeCanonical(value: unknown): string {
  return `${JSON.stringify(sortKeysDeep(value), null, 2)}\n`;
}

/** sha256 hex over (relative path + "\n" + bytes) pairs, paths sorted. */
export function hashTree(
  files: { readonly path: string; readonly bytes: string }[],
): string {
  const hash = createHash("sha256");
  const sorted = [...files].sort((a, b) => (a.path < b.path ? -1 : 1));
  for (const file of sorted) {
    hash.update(file.path);
    hash.update("\n");
    hash.update(file.bytes);
    hash.update("\n");
  }
  return hash.digest("hex");
}
