/**
 * Detects duplicate top-level keys in a raw JSON object document.
 *
 * `JSON.parse` silently keeps the last occurrence, so hand-edited data files
 * can lose entries without anyone noticing. This scanner reports repeats
 * (with line numbers) before parsing.
 *
 * Only the root object level is scanned — that is where entity IDs live
 * (feed ids, requirement group names, …).
 */
export interface DuplicateKey {
  key: string;
  lines: number[];
}

export function findDuplicateTopLevelKeys(raw: string): DuplicateKey[] {
  const trimmed = raw.trimStart();
  if (!trimmed.startsWith("{")) return [];

  const seen = new Map<string, number[]>();
  let depth = 0;
  let line =
    1 +
    (raw.length - trimmed.length > 0
      ? countLines(raw.slice(0, raw.length - trimmed.length))
      : 0);
  let i = raw.length - trimmed.length;
  let inString = false;
  let escaped = false;
  let tokenStart = -1;
  let tokenLine = 1;

  const recordKey = (key: string, keyLine: number) => {
    const lines = seen.get(key) ?? [];
    lines.push(keyLine);
    seen.set(key, lines);
  };

  while (i < raw.length) {
    const ch = raw[i] as string;
    if (ch === "\n") line += 1;

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
        if (depth === 1) {
          // A string at depth 1 followed by `:` is an object key.
          let j = i + 1;
          while (j < raw.length && /\s/.test(raw[j] as string)) j += 1;
          if (raw[j] === ":") {
            recordKey(
              JSON.parse(raw.slice(tokenStart, i + 1)) as string,
              tokenLine,
            );
          }
        }
      }
      i += 1;
      continue;
    }

    if (ch === '"') {
      inString = true;
      tokenStart = i;
      tokenLine = line;
    } else if (ch === "{" || ch === "[") {
      depth += 1;
    } else if (ch === "}" || ch === "]") {
      depth = Math.max(0, depth - 1);
    }
    i += 1;
  }

  return [...seen.entries()]
    .filter(([, lines]) => lines.length > 1)
    .map(([key, lines]) => ({ key, lines }))
    .sort((a, b) => (a.key < b.key ? -1 : 1));
}

function countLines(text: string): number {
  let n = 0;
  for (const ch of text) if (ch === "\n") n += 1;
  return n;
}
