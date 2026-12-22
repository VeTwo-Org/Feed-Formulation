import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { DATA_DIR, PACKAGES_DIR, REPO_ROOT } from './paths';
import { planAllPackages } from './generator/generate';
import { ALL_SPECIES } from './generator/species';

export interface SyncDiff {
  /** Relative to repo root, e.g. `packages/feed-data-horse/feeds.json`. */
  file: string;
  kind: 'missing' | 'extra' | 'changed';
}

/** Top-level paths in a feed-data package that are not generator output. */
const IGNORED_TOP_LEVEL = new Set([
  'BUILD.bazel',
  'dist',
  'node_modules',
  'coverage',
  'temp',
  'tsconfig.build.json',
  'rollup.dts.config.mjs',
  'tsup.config.ts',
]);

function isIgnoredArtifact(rel: string): boolean {
  if (IGNORED_TOP_LEVEL.has(rel.split('/')[0] ?? '')) return true;
  if (rel.endsWith('.tsbuildinfo')) return true;
  if (rel.endsWith('.test.d.ts') || rel.endsWith('.test.d.ts.map')) return true;
  return false;
}

function repoRelative(abs: string): string {
  return relative(REPO_ROOT, abs).split(sep).join('/');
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

/**
 * Verifies the production generated packages under `packages/feed-data-*`
 * match the canonical data source by planning every species from `data/` and
 * byte-comparing each generated file with what is on disk.
 */
export async function checkGenerated(
  dataDir: string = DATA_DIR,
  packagesDir: string = PACKAGES_DIR
): Promise<{ inSync: boolean; diffs: SyncDiff[] }> {
  const diffs: SyncDiff[] = [];

  try {
    await stat(packagesDir);
  } catch {
    return {
      inSync: false,
      diffs: [{ file: repoRelative(packagesDir), kind: 'missing' }],
    };
  }

  let planned;
  try {
    ({ planned } = await planAllPackages({
      repoRoot: REPO_ROOT,
      sourceRoot: dataDir,
      outRoot: packagesDir,
      definitions: ALL_SPECIES,
      mode: 'production',
    }));
  } catch (err) {
    throw new Error(
      `cannot check generated packages: source data is invalid (${(err as Error).message}; run \`pnpm data:validate\`)`
    );
  }

  const licenseText = await readFile(join(REPO_ROOT, 'packages', 'core', 'LICENSE'), 'utf-8');
  const expectedDirs = new Set(planned.map((p) => p.definition.packageDir));

  // Any extra feed-data-* package directory is unexpected generated output.
  const existingDirs = (await readdir(packagesDir, { withFileTypes: true }))
    .filter((e) => e.isDirectory() && e.name.startsWith('feed-data-'))
    .map((e) => e.name);
  for (const name of existingDirs) {
    if (!expectedDirs.has(name)) {
      diffs.push({
        file: repoRelative(join(packagesDir, name)),
        kind: 'extra',
      });
    }
  }

  for (const pkg of planned) {
    const packageDir = join(packagesDir, pkg.definition.packageDir);
    const plannedPaths = new Set(pkg.files.map((f) => f.path));

    for (const file of pkg.files) {
      const abs = join(packageDir, file.path);
      const expected = file.path === 'LICENSE' ? licenseText : file.bytes;
      let actual;
      try {
        actual = await readFile(abs);
      } catch {
        diffs.push({ file: repoRelative(abs), kind: 'missing' });
        continue;
      }
      if (!actual.equals(Buffer.from(expected, 'utf-8'))) {
        diffs.push({ file: repoRelative(abs), kind: 'changed' });
      }
    }

    for (const current of await listFiles(packageDir, '')) {
      if (plannedPaths.has(current) || isIgnoredArtifact(current)) continue;
      diffs.push({
        file: `${repoRelative(packageDir)}/${current}`,
        kind: 'extra',
      });
    }
  }

  diffs.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
  return { inSync: diffs.length === 0, diffs };
}

/** CLI entry: `pnpm data:check`. */
export async function runCheck(
  dataDir: string = DATA_DIR,
  packagesDir: string = PACKAGES_DIR
): Promise<void> {
  const { inSync, diffs } = await checkGenerated(dataDir, packagesDir);
  if (inSync) {
    console.log('generated feed-data packages are synchronized with data/');
    return;
  }
  console.error('generated feed-data packages are stale:');
  for (const diff of diffs) console.error(`  ${diff.kind}  ${diff.file}`);
  console.error('run `pnpm data:generate` to regenerate');
  process.exit(1);
}
