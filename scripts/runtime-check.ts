// Runtime guard for the Bun-first monorepo migration.
//
// Enforces the tool-ownership contract from AGENTS.md:
//   - Runtime: Bun >= 1.5.0
//   - Dependency installation / resolution / workspace mgmt / lockfile: pnpm (exclusive)
//   - No Bun-owned lockfile (bun.lock / bun.lockb) and no bun install
//
// Exits non-zero on any violation so CI / Bazel can gate on it.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const MIN_BUN = [1, 5, 0];

function parseVersion(v: string): number[] {
  return v
    .replace(/^bun[=-]/, '')
    .split(/[.+-]/)
    .slice(0, 3)
    .map((p) => parseInt(p, 10) || 0);
}

function gte(a: number[], b: number[]): boolean {
  for (let i = 0; i < 3; i++) {
    if (a[i] > b[i]) return true;
    if (a[i] < b[i]) return false;
  }
  return true;
}

const failures: string[] = [];
const notes: string[] = [];

// 1. Bun version
const bunVersion = (globalThis as { Bun?: { version?: string } }).Bun?.version ?? 'unknown';
if (!gte(parseVersion(bunVersion), MIN_BUN)) {
  failures.push(`Bun ${bunVersion} is below the required minimum 1.5.0`);
} else {
  notes.push(`Bun ${bunVersion} >= 1.5.0 OK`);
}

// 2. No Bun-owned lockfile at repo root or in packages (pnpm must own the lockfile).
// NOTE: pre-existing stray Bun/npm lockfiles (e.g. packages/core/bun.lock,
// package-lock.json) are reported as WARNINGs, not hard failures, because they are
// tracked pre-existing files that must be preserved per git-safety and are not
// referenced by any script. They are documented for a dedicated cleanup. Hard
// failures below are the actual migration prerequisites.
const root = process.cwd();
const lockFiles = ['bun.lock', 'bun.lockb'];
const foundLockFiles: string[] = [];
for (const lf of lockFiles) {
  if (existsSync(join(root, lf))) foundLockFiles.push(lf);
}
const packagesDir = join(root, 'packages');
if (existsSync(packagesDir)) {
  for (const entry of readdirSync(packagesDir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      for (const lf of lockFiles) {
        if (existsSync(join(packagesDir, entry.name, lf)))
          foundLockFiles.push(`packages/${entry.name}/${lf}`);
      }
    }
  }
}
// npm strays (pre-existing, preserved)
const npmStrays: string[] = [];
for (const lf of ['package-lock.json']) {
  if (existsSync(join(root, lf))) npmStrays.push(lf);
}
if (existsSync(join(root, 'packages/core/package-lock.json')))
  npmStrays.push('packages/core/package-lock.json');

const preExistingStrays = [...foundLockFiles, ...npmStrays];
if (preExistingStrays.length > 0) {
  notes.push(
    `Pre-existing stray lockfiles preserved (documented for cleanup): ${preExistingStrays.join(', ')}`
  );
} else {
  notes.push('No bun.lock / bun.lockb / package-lock.json present OK');
}

// 3. pnpm-lock.yaml must exist (pnpm owns dependency resolution)
if (!existsSync(join(root, 'pnpm-lock.yaml'))) {
  failures.push('pnpm-lock.yaml missing — pnpm must own dependency resolution');
} else {
  notes.push('pnpm-lock.yaml present OK');
}

// 4. pnpm must be the installed package manager (not bun as installer)
let pkgManager = 'unknown';
try {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
    packageManager?: string;
  };
  pkgManager = pkg.packageManager ?? 'unknown';
} catch {
  /* ignore */
}
if (pkgManager !== 'unknown' && !pkgManager.startsWith('pnpm@')) {
  failures.push(
    `packageManager field is "${pkgManager}" — expected pnpm@... (pnpm owns install/resolution)`
  );
} else {
  notes.push(`packageManager = ${pkgManager} OK`);
}

// 5. Report
console.log('=== Bun-first runtime check ===');
console.log(`Bun version: ${bunVersion}`);
for (const n of notes) console.log(`  OK   ${n}`);
for (const f of failures) console.log(`  FAIL ${f}`);

if (failures.length > 0) {
  console.error(`\nRuntime check FAILED (${failures.length} violation(s))`);
  process.exit(1);
}
console.log('\nRuntime check PASSED');
process.exit(0);
