import { mkdtemp, readdir, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { DATA_DIR, GENERATED_DIR, REPO_ROOT } from "./paths";
import { discoverSpecies } from "./discover";
import { generateAll } from "./generate";
import { validateDataRoot } from "./validate";

export interface SyncDiff {
  /** Relative to repo root, e.g. `generated/horse/feeds.json`. */
  file: string;
  kind: "missing" | "extra" | "changed";
}

/**
 * Verifies generated output is synchronized with source data by rebuilding
 * into a temporary directory and byte-comparing the trees.
 */
export async function checkGenerated(
  dataDir: string = DATA_DIR,
  outDir: string = GENERATED_DIR,
): Promise<{ inSync: boolean; diffs: SyncDiff[] }> {
  const diffs: SyncDiff[] = [];

  try {
    await stat(outDir);
  } catch {
    return {
      inSync: false,
      diffs: [
        {
          file: relative(REPO_ROOT, outDir),
          kind: "missing",
        },
      ],
    };
  }

  const validation = await validateDataRoot(dataDir);
  if (!validation.ok) {
    throw new Error(
      `cannot check generated output: source data is invalid (${validation.issues.length} issue(s); run \`pnpm data:validate\`)`,
    );
  }

  const { entries } = await discoverSpecies(dataDir);
  const expected = new Set(entries.map((e) => e.id));

  const tmp = await mkdtemp(join(tmpdir(), "data-check-"));
  try {
    await generateAll(dataDir, tmp);

    const actual = new Set(
      (await readdir(outDir, { withFileTypes: true }))
        .filter((e) => e.isDirectory())
        .map((e) => e.name),
    );
    for (const id of expected) {
      if (!actual.has(id)) {
        diffs.push({ file: `generated/${id}`, kind: "missing" });
      }
    }
    for (const id of actual) {
      if (!expected.has(id)) {
        diffs.push({ file: `generated/${id}`, kind: "extra" });
      }
    }

    for (const id of expected) {
      if (!actual.has(id)) continue;
      diffs.push(...(await compareTrees(join(tmp, id), join(outDir, id))));
    }
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }

  return { inSync: diffs.length === 0, diffs };
}

async function listFiles(dir: string, base: string): Promise<string[]> {
  const out: string[] = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of [...entries].sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const abs = join(dir, entry.name);
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...(await listFiles(abs, rel)));
    else if (entry.isFile()) out.push(rel);
  }
  return out;
}

async function compareTrees(
  fresh: string,
  current: string,
): Promise<SyncDiff[]> {
  const diffs: SyncDiff[] = [];
  const freshFiles = new Set(await listFiles(fresh, ""));
  const currentFiles = new Set(await listFiles(current, ""));
  const prefix = relative(REPO_ROOT, current);

  for (const file of freshFiles) {
    if (!currentFiles.has(file)) {
      diffs.push({ file: `${prefix}/${file}`, kind: "missing" });
    } else {
      const [a, b] = await Promise.all([
        readFile(join(fresh, file)),
        readFile(join(current, file)),
      ]);
      if (!a.equals(b))
        diffs.push({ file: `${prefix}/${file}`, kind: "changed" });
    }
  }
  for (const file of currentFiles) {
    if (!freshFiles.has(file)) {
      diffs.push({ file: `${prefix}/${file}`, kind: "extra" });
    }
  }
  return diffs.sort((a, b) => (a.file < b.file ? -1 : 1));
}

/** CLI entry: `pnpm data:check`. */
export async function runCheck(
  dataDir: string = DATA_DIR,
  outDir: string = GENERATED_DIR,
): Promise<void> {
  const { inSync, diffs } = await checkGenerated(dataDir, outDir);
  if (inSync) {
    console.log("generated output is synchronized with data/");
    return;
  }
  console.error("generated output is stale:");
  for (const diff of diffs) console.error(`  ${diff.kind}  ${diff.file}`);
  console.error("run `pnpm data:build` to regenerate");
  process.exit(1);
}
