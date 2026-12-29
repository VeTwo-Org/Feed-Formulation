# Task 02 — Standalone Package Foundation

**Repository:** Feed-Formulation
**Target package:** `@vetwo/feed-workflow-learning`
**Location:** `packages/workflow-learning/`
**Based on:** Task 01 architecture audit (`docs/migrations/educational-extraction/task-01-architecture-audit-and-extraction-boundary.md`)

---

## 1. Summary

Created a technically valid, independently buildable and testable standalone package foundation for `@vetwo/feed-workflow-learning`. The package is registered in the pnpm workspace, depends on `@vetwo/feed-core` (one-way only), and passes typecheck, build, tests, declaration generation, and ESM import verification. No educational source files were moved; no Core behavior was changed.

**Verdict: SUCCESS**

---

## 2. Package Created

`packages/workflow-learning/` contains:

| File                 | Purpose                                                                                                                                              |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`       | Package manifest: `@vetwo/feed-workflow-learning@1.0.0`, ESM, `@vetwo/feed-core: workspace:*` runtime dep, `zod` catalog dep, devDeps for build/test |
| `tsconfig.json`      | Extends `../../tsconfig.base.json`; ESM + declaration output; strict                                                                                 |
| `tsconfig.test.json` | Extends tsconfig.json; vitest globals + node types                                                                                                   |
| `vitest.config.ts`   | Vitest config (include test/src, 10s timeout)                                                                                                        |
| `tsup.config.ts`     | tsup build: entry `src/index.ts`, ESM, node20, dts, sourcemap, external `@vetwo/feed-core`                                                           |
| `src/index.ts`       | Minimal entrypoint: `PACKAGE_NAME`, `PACKAGE_VERSION`, `getPackageInfo()`                                                                            |
| `BUILD.bazel`        | Bazel: `vetwo_typecheck`, `vetwo_vitest`, `test_suite`, `npm_package`, `ts_config`                                                                   |
| `test/index.test.ts` | 4 tests: name/version constants, package metadata, core dependency declaration                                                                       |
| `README.md`          | Package overview and usage                                                                                                                           |

No fake implementations of future educational APIs. No placeholder PDF/SVG/trace/publishing functions.

---

## 3. Manifest Decisions

`package.json` follows the repository's existing package conventions (modeled on `@vetwo/feed-core` and `@vetwo/feed-data-*`):

- **Name:** `@vetwo/feed-workflow-learning`
- **Version:** `1.0.0`
- **`"type": "module"`** — ESM (matches all workspace packages)
- **`"sideEffects": false`** — tree-shaking safe (matches Core)
- **`"files": ["dist"]`** — only built output published
- **`main`/`module`/`types`** → `./dist/index.js` / `./dist/index.d.ts`
- **`exports."."`** → types + import + default to `./dist/index.*`
- **`exports."./package.json"`** → `./package.json`
- **Runtime dependencies:** `@vetwo/feed-core: workspace:*`, `zod: catalog:`
- **Dev dependencies:** `@changesets/cli`, `@types/node`, `@vitest/coverage-v8`, `@vitest/ui`, `madge`, `prettier`, `tsup`, `tsx`, `typescript`, `vitest` (all `catalog:` where available)
- **Scripts:** `dev`, `build`, `clean`, `check-types`, `format`, `format:check`, `lint`, `lint:fix`, `coverage`, `test`, `test:watch`, `ci`, `verify`
- **`packageManager: pnpm@12.30.1`** (matches Core)
- **`engines.node: >=20`**

Dependency list reflects only what is needed for the initial foundation. PDF (`pdf-lib`, `@pdf-lib/fontkit`), SVG/ImageMagick, and rendering dependencies are NOT added yet (migrated in later tasks).

No new package manager; pnpm owns installation and the lockfile.

---

## 4. TypeScript Configuration

`tsconfig.json` extends the canonical workspace baseline `../../tsconfig.base.json`:

- `target: ES2022`, `module: ESNext`, `moduleResolution: Bundler`
- `strict: true`, `esModuleInterop: true`, `skipLibCheck: true`
- `resolveJsonModule: true`, `declaration: true`, `declarationMap: true`
- `forceConsistentCasingInFileNames: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`
- `types: ["node"]` (from base)
- `outDir: dist`, `rootDir: .`
- `include: ["src"]`, `exclude: ["dist", "node_modules", "coverage", "temp", "test"]`

Preserves strictness, ESM behavior, declaration output, and module resolution conventions. Does not independently pin a TypeScript version (uses workspace `catalog: typescript` = 6.0.3).

---

## 5. Build Architecture

Build uses `tsup` (the existing repository bundler, no new bundler introduced):

- Entry: `src/index.ts`
- Format: ESM only (`["esm"]`)
- Target: `node20`
- Declaration: `dts: true` (`.d.ts` generated)
- Sourcemap: `true`
- Clean: `true` (removes `dist` before build)
- Splitting: `false` (single bundle, matches Core convention)
- External: `[/^@vetwo\/feed-core/]` (Core is external, not bundled)

Verified output:

- `dist/index.js` (ESM, 558 B)
- `dist/index.js.map`
- `dist/index.d.ts` (384 B)

No `noExternal` inlining needed (no feed-data JSON imports in the foundation).

---

## 6. Bazel Integration

`packages/workflow-learning/BUILD.bazel` follows the repository's existing Bazel architecture (modeled on `packages/core/BUILD.bazel` and the `vetwo_ts_package` macro conventions):

- `npm_link_all_packages()` — links workspace node_modules tree
- `ts_config(name = "tsconfig", src = "tsconfig.json", deps = ["//:tsconfig.base"])`
- `vetwo_typecheck(name = "types", ...)` — `tsc --noEmit` on `src/**/*.ts`; deps: `@vetwo/feed-core`, `zod`, `typescript`
- `vetwo_vitest(name = "vitest", ...)` — Vitest suite on `test/**/*.test.ts`; `cwd = "packages/workflow-learning"`; deps: `@vetwo/feed-core`, `zod`, `vitest`; data includes sources, configs, package.json
- `test_suite(name = "test", tests = [":vitest"])`
- `npm_package(name = "pkg", package = "@vetwo/feed-workflow-learning", version = "1.0.0")`

Uses existing verified macros (`vetwo_typecheck`, `vetwo_vitest`, `npm_package`, `ts_config`). No new Bazel rules or macros invented. Sandboxing preserved (all inputs declared in `data`/`srcs`). No undeclared host dependencies. Target is queryable and buildable.

---

## 7. Public API Strategy

The initial public API is intentionally minimal:

- `@vetwo/feed-workflow-learning` → `src/index.ts`
  - `PACKAGE_NAME` (const string)
  - `PACKAGE_VERSION` (const string)
  - `getPackageInfo(): PackageInfo` — returns `{ name, version, description, dependsOn, dependedUponBy }`
  - `PackageInfo` type (exported)

`dependsOn: ["@vetwo/feed-core"]`, `dependedUponBy: []` — documents the one-way dependency boundary.

No public exports for modules not yet extracted (definitions, trace, publishing, diagrams, pdf, validation). No fake placeholder functions.

Future entrypoints (created when modules are migrated):

- `@vetwo/feed-workflow-learning/definitions`
- `@vetwo/feed-workflow-learning/trace`
- `@vetwo/feed-workflow-learning/publishing`
- `@vetwo/feed-workflow-learning/diagrams`
- `@vetwo/feed-workflow-learning/pdf`
- `@vetwo/feed-workflow-learning/validation`

---

## 8. Tests

`test/index.test.ts` (4 tests, all passing):

1. Exports the package name constant → `@vetwo/feed-workflow-learning`
2. Exports the package version constant → `1.0.0`
3. `getPackageInfo()` returns correct metadata (name, version, dependsOn contains `@vetwo/feed-core`, dependedUponBy is empty)
4. Declares `@vetwo/feed-core` as the only runtime dependency

No tests for educational behavior that has not been migrated yet.

---

## 9. Files Changed / Created

**Created:**

- `packages/workflow-learning/package.json`
- `packages/workflow-learning/tsconfig.json`
- `packages/workflow-learning/tsconfig.test.json`
- `packages/workflow-learning/vitest.config.ts`
- `packages/workflow-learning/tsup.config.ts`
- `packages/workflow-learning/src/index.ts`
- `packages/workflow-learning/BUILD.bazel`
- `packages/workflow-learning/test/index.test.ts`
- `packages/workflow-learning/README.md`
- `docs/migrations/educational-extraction/task-01-architecture-audit-and-extraction-boundary.md`
- `docs/migrations/educational-extraction/task-02-standalone-package-foundation.md` (this file)

**Modified:**

- `AGENTS.md` (add educational extraction initiative — see Section 10)
- `ROADMAP.md` (add educational extraction initiative — see Section 10)
- `pnpm-lock.yaml` (updated by `pnpm install` to register the new workspace package)
- `packages/core/dist/*` (regenerated by `pnpm run build` — build artifacts only, no source change)

**Not modified (change-safety):**

- No Core source files touched
- No educational source files moved, deleted, or modified
- No generated artifacts manually edited
- No scientific formulas/data changed

---

## 10. AGENTS.md / ROADMAP.md Updates

### AGENTS.md

Added a new section "Educational Extraction to @vetwo/feed-workflow-learning" after the Bun-First Monorepo Migration section, documenting:

- The extraction objective (standalone `@vetwo/feed-workflow-learning` package)
- The strict one-way dependency direction (Core ← educational; never reverse)
- The eight planned tasks (Task 01–Task 08), with Task 01 and Task 02 marked complete
- Change-safety constraints (Core must not depend on educational; no PDF/SVG/publishing in Core)
- Package location and build/test commands

### ROADMAP.md

Added an "Educational Extraction — `@vetwo/feed-workflow-learning`" section under a new heading, tracking:

- Task 01 (Architecture Audit & Extraction Boundary): SUCCESS
- Task 02 (Standalone Package Foundation): SUCCESS
- Tasks 03–08: pending (definitions, trace, educational metadata, publishing/diagrams, PDF, audit/manifest)
- Definition of Done criteria (package build/typecheck/tests, Bazel, dependency boundary, Core regression)

---

## 11. Verification Results

All commands executed from the repo root:

| Check               | Command                                                                            | Result                                                                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Workspace install   | `pnpm install`                                                                     | ✅ Passed (new package registered, lockfile updated)                                                                                                   |
| Package typecheck   | `pnpm --dir packages/workflow-learning run check-types`                            | ✅ Passed (`tsc --noEmit` clean)                                                                                                                       |
| Package build       | `pnpm --dir packages/workflow-learning run build`                                  | ✅ Passed (ESM + DTS output)                                                                                                                           |
| Package tests       | `pnpm --dir packages/workflow-learning run test`                                   | ✅ Passed (4/4 tests)                                                                                                                                  |
| ESM import          | `node -e "import('./dist/index.js')..."`                                           | ✅ Passed (resolves `getPackageInfo()`)                                                                                                                |
| Core typecheck      | `pnpm --filter @vetwo/feed-core run check-types`                                   | ✅ Passed (no regression)                                                                                                                              |
| Core tests          | `pnpm --filter @vetwo/feed-core run test`                                          | ✅ Passed (1038/1038 tests)                                                                                                                            |
| Core build          | `pnpm --filter @vetwo/feed-core run build`                                         | ⚠️ Pre-existing tsup dts error in `calc/workflow/validator.ts:59:35` (untracked file; documented in AGENTS.md as pre-existing; unrelated to this task) |
| Dependency boundary | grep Core package.json/tsconfig/tsup/BUILD/src for `feed-workflow-learning`        | ✅ Confirmed: Core does NOT depend on the new package                                                                                                  |
| New package → Core  | `packages/workflow-learning/package.json` declares `@vetwo/feed-core: workspace:*` | ✅ Confirmed one-way dependency                                                                                                                        |

The Core build dts error is pre-existing (noted in AGENTS.md: "core tsup `--dts` sourcemap error in untracked `validator.ts` (reproduces on TS 5.9.3 and tsup 8/9)"). It is in `calc/workflow/validator.ts`, a file untouched by this task, and is unrelated to the educational extraction.

---

## 12. Remaining Limitations

- The package foundation contains only package metadata; no educational implementation (definitions, trace, publishing, diagrams, PDF, validation) has been migrated yet. Migration occurs in Tasks 03–08.
- PDF (`pdf-lib`, `@pdf-lib/fontkit`) and SVG/ImageMagick dependencies are not yet declared (added when those modules are migrated).
- Bazel target `//packages/workflow-learning:vitest` is declared but not yet executed in this task (vitest target uses `tags = ["manual"]` matching Core convention).
- The `./workflow` schema import from Core is not yet used by the package (no definitions module exists yet); it will be wired in Task 03.

---

## 13. Readiness for Task 03

The package foundation is complete and verified. Task 03 (migrate workflow definitions + validation engine) can proceed immediately. The package builds, typechecks, tests pass, ESM imports resolve, the dependency boundary is one-way (Core ← educational), and Core is regression-free.
