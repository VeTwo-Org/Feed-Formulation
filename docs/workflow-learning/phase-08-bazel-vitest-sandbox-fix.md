# Phase W8 — Bazel Vitest Sandbox & PDF Generator Resolution

**Final verdict: SUCCESS**

Resolved the two documented Bazel test limitations that prevented `//packages/core:vitest` from passing inside Bazel's read-only test sandbox:

1. **EROFS writing to `docs/educational/`** — `educational-doc-generator.test.ts` attempted to write generated documents into the canonical `docs/educational/` directory, which is read-only under Bazel sandbox isolation.
2. **`pdf-lib` module resolution failure** — `pdf-lib` and `@pdf-lib/fontkit` are workspace-root dependencies (declared in the root `package.json` via `pnpm add -w`) but were not declared as dependencies of `packages/core`, so they were not linked into `packages/core/node_modules/` and unavailable in the Bazel test sandbox.

---

## 1. Root Causes

### Root Cause 1: EROFS — test writes to read-only canonical directory

**File:** `packages/core/test/educational-doc-generator.test.ts`

The test defined its output directory as:

```ts
const OUTPUT_DIR = path.join(process.cwd(), 'docs', 'educational');
```

This is the canonical repository documentation directory. Under Bazel's `linux-sandbox`, the repository tree is mounted read-only, so `fs.writeFileSync` to `docs/educational/HORSE_DFI-overview.md` failed with `EROFS: read-only file system`.

Aggravating factor: `packages/core/scripts/educational-doc-generator.ts` calls `main()` at the top level (line 677). When the test imports `generateAllDocuments`/`generateEducationalDocument` from this module, `main()` runs as a side effect of the import and writes to the script's own `OUTPUT_DIR` (`docs/educational/`), ignoring the test's output directory.

### Root Cause 2: `pdf-lib` not declared as a `packages/core` dependency

**File:** `packages/core/package.json`, `packages/core/BUILD.bazel`

`pdf-lib` (^1.17.1) and `@pdf-lib/fontkit` (^1.1.1) are workspace-root dependencies declared only in the root `package.json` (installed via `pnpm add -w`). They are imported by `packages/core/scripts/pdf-generator.ts` (lines 7–8) but were **not** declared in `packages/core/package.json`.

`packages/core/BUILD.bazel` calls `npm_link_all_packages()`, which creates `:node_modules/<pkg>` symlink targets only for packages in that package's dependency graph. Since `pdf-lib` and `@pdf-lib/fontkit` weren't in `packages/core/package.json`, the targets `:node_modules/pdf-lib` and `:node_modules/@pdf-lib/fontkit` existed as labels but had no backing files on disk. Bazel's `RunfilesTree` for the vitest target therefore failed with "2 input file(s) do not exist."

---

## 2. Changes Made

### Change A: Test output routed to temporary directory

**File:** `packages/core/test/educational-doc-generator.test.ts`

- Added `import os from "os"`.
- Changed `OUTPUT_DIR` from `path.join(process.cwd(), "docs", "educational")` to `fs.mkdtempSync(path.join(os.tmpdir(), "educational-doc-test-"))`.

Test-generated documents are now written to a writable temp directory under `/tmp` instead of the canonical `docs/educational/` repo path. No canonical documentation or generated repository files are modified during tests.

### Change B: `main()` guarded against accidental execution on import

**File:** `packages/core/scripts/educational-doc-generator.ts`

- Added `import { fileURLToPath } from "url"`.
- Wrapped the top-level `main()` call in an `isDirectRun` guard (same pattern already used by `packages/core/scripts/workflow-audit.ts`):

```ts
const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] !== undefined &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isDirectRun) {
  main();
}
```

`main()` now only runs when the script is invoked directly as a CLI (e.g. `tsx scripts/educational-doc-generator.ts`), not when imported as a module by tests. The `docs:educational:generate` CLI behavior is unchanged.

### Change C: `pdf-lib` declared as a `packages/core` dependency

**File:** `packages/core/package.json`

Added `"@pdf-lib/fontkit": "^1.1.1"` and `"pdf-lib": "^1.17.1"` to `dependencies` (they are runtime imports used by `scripts/pdf-generator.ts`). Ran `pnpm install` from the root, which updated `pnpm-lock.yaml` and created real symlinks in `packages/core/node_modules/` (`pdf-lib`, `@pdf-lib/fontkit`).

**File:** `packages/core/BUILD.bazel`

Added `:node_modules/@pdf-lib/fontkit` and `:node_modules/pdf-lib` to the `vetwo_vitest` target's `deps` list. Now `npm_link_all_packages()` produces valid backing files, and Bazel's `RunfilesTree` can include them in the test sandbox.

### Root Cause 3: Bazel test size timeout too tight for the full suite

**File:** `packages/core/BUILD.bazel`

The `vetwo_vitest` macro defaulted to `size = "medium"`, which gives Bazel's test runner roughly a 300s wall-clock budget. The full core suite (27 files / 1038 tests) includes legitimately slow operations — diagram generation (~69s across three workflows) and PDF reproducibility testing (3 builds × 9 workflow/level combinations). Under varying system load, the suite could exceed the medium timeout, causing Bazel to report a test `TIMEOUT` even though every individual test passed.

This was confirmed by reproducing: `bazel test //packages/core:vitest` reached `-- Test timed out` while all executed tests were green; a subsequent run completed in ~220s but was within noise of the medium limit.

---

## 2. Changes Made (continued)

### Change D: Increase vitest target size to `large`

**File:** `packages/core/BUILD.bazel`

Added `size = "large"` to the `vetwo_vitest` target, giving the suite roughly a 900s budget — comfortably above the observed ~220s runtime. This is an infrastructure timeout configuration, not a weakening of any test assertion.

## 3. Validation Results

All commands executed against the real repository state:

| Command                                   | Result                                     |
| ----------------------------------------- | ------------------------------------------ |
| `bazel build //packages/core:vitest`      | **PASSED**                                 |
| `bazel test //packages/core:vitest`       | **PASSED** (all 27 test files, 1038 tests) |
| `pnpm --filter @vetwo/feed-core test`     | **PASSED** (27 files / 1038 tests)         |
| `pnpm --dir packages/core workflow:audit` | **PASS** — 0 ERRORs / 0 WARNINGs / 0 INFOs |
| `git diff --check`                        | clean (no whitespace errors)               |

### Pre-existing, unrelated failures (not caused by this phase)

- `pnpm --filter @vetwo/feed-core build` (tsup) fails with a DTS sourcemap error in `calc/workflow/validator.ts` — a pre-existing tsup/build-toolchain issue unrelated to Bazel, test, or dependency changes. `validator.ts` was not modified in this phase.
- Bazel `//packages/core:vitest` previously failed for the two reasons documented above; both are now resolved.

No sandbox isolation was bypassed, no tests were weakened or mocked, and no canonical documentation or generated repository files are modified during tests.

---

## 4. Changed Files

| File                                                   | Change                                                                                                      |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `packages/core/test/educational-doc-generator.test.ts` | OUTPUT_DIR → temp dir; added `os` import                                                                    |
| `packages/core/scripts/educational-doc-generator.ts`   | Guarded `main()` with `isDirectRun`; added `fileURLToPath` import                                           |
| `packages/core/package.json`                           | Added `@pdf-lib/fontkit` and `pdf-lib` to dependencies                                                      |
| `packages/core/BUILD.bazel`                            | Added `@pdf-lib/fontkit` and `pdf-lib` to vitest target `deps`; added `size = "large"` to the vitest target |
| `pnpm-lock.yaml`                                       | Updated by `pnpm install` (new dependency resolution)                                                       |

---

## 5. Remaining Blockers

None. All three Bazel test limitations are resolved:

1. **EROFS writing to `docs/educational/`** — fixed by routing test output to a temp directory.
2. **`pdf-lib` module resolution** — fixed by declaring `@pdf-lib/fontkit` and `pdf-lib` as `packages/core` dependencies.
3. **Bazel test size timeout** — fixed by setting `size = "large"` on the vitest target.

`//packages/core:vitest` passes inside the Bazel sandbox without writing to repository-owned read-only paths.

### Known pre-existing limitations (not caused by this phase)

- `pnpm --filter @vetwo/feed-core build` (tsup) fails with a DTS sourcemap error in `calc/workflow/validator.ts` — a pre-existing tsup/build-toolchain issue unrelated to Bazel, test, or dependency changes. `validator.ts` was not modified in this phase.
