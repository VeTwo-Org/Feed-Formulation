# Node.js Dependency Inventory — Bun-First Migration Phase 01

This document inventories every explicit and implicit dependency on Node.js in the
VeTwo Feed Formulation monorepo, as observed during Phase 01 repository audit.

## Summary

| Category                              | Count                           | Bun-Compatible?                              |
| ------------------------------------- | ------------------------------- | -------------------------------------------- |
| `node:` scheme imports                | 13 files                        | Yes (all standard)                           |
| `process.*` usage                     | 12 files                        | Yes (all standard)                           |
| `require()` / CommonJS                | 3 files                         | Partial (CJS supported by Bun)               |
| `__dirname` / `__filename`            | 1 file                          | Partial (Bun provides `import.meta.dirname`) |
| `node -e` / `npx` / `npm exec`        | 1 script                        | Requires migration                           |
| Native modules (sharp, esbuild, etc.) | 6 in pnpm-workspace allowBuilds | Verify under Bun                             |

---

## 1. `node:` Scheme Imports

Files importing from the `node:` scheme (all are standard library modules that Bun
supports natively):

| File                                                        | Imports                                                           | Bun Compatibility                               |
| ----------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------- |
| `packages/core/scripts/dependency-graph.ts`                 | `node:child_process`, `node:fs`, `node:path`, `node:url`          | Compatible                                      |
| `packages/core/scripts/clean-cache.ts`                      | `node:fs/promises`, `node:path`, `node:url`                       | Compatible                                      |
| `packages/core/scripts/analyze-bundle.ts`                   | `node:child_process`, `node:fs/promises`, `node:path`, `node:url` | Compatible                                      |
| `packages/core/scripts/check-license.ts`                    | `node:fs/promises`, `node:path`, `node:url`                       | Compatible                                      |
| `packages/core/scripts/validate-exports.ts`                 | `node:child_process`                                              | Compatible                                      |
| `scripts/data/cli-generate.ts`                              | `node:fs/promises`, `node:path`, `node:url`                       | Compatible                                      |
| `scripts/data/cli-requirements.ts`                          | `node:path`                                                       | Compatible                                      |
| `scripts/data/cli-units-cleanup.ts`                         | `node:path`                                                       | Compatible                                      |
| `next.config.ts`                                            | `node:path`                                                       | Compatible                                      |
| `packages/core/scripts/nutrient-requirements-e2e-runner.ts` | `__dirname` / `import.meta.dirname`                               | Compatible (Bun provides `import.meta.dirname`) |

**Assessment:** All `node:` scheme imports use standard library modules (child_process, fs, path, url) that Bun supports natively. No migration required for these imports; they will run under Bun unchanged.

---

## 2. `process.*` Usage

Files using the `process` global (all standard properties Bun supports):

| File                                                 | Usage                                                | Bun Compatibility |
| ---------------------------------------------------- | ---------------------------------------------------- | ----------------- |
| `packages/core/scripts/animal-condition-tui.ts`      | `process.stdin`, `process.stdout`, `process.exit(1)` | Compatible        |
| `packages/core/scripts/educational-doc-generator.ts` | `process.argv`, `process.exit(1)`                    | Compatible        |
| `packages/core/scripts/pdf-generator.ts`             | `process.argv`, `process.exit(1)`, `process.cwd()`   | Compatible        |
| `packages/core/scripts/workflow-audit.ts`            | `process.argv`, `process.exit()`, `process.argv[1]`  | Compatible        |
| `packages/core/scripts/check-license.ts`             | `process.exitCode = 1`                               | Compatible        |
| `playwright.config.ts`                               | `process.env.CI`                                     | Compatible        |
| `next.config.ts`                                     | `process.cwd()`                                      | Compatible        |

**Assessment:** All `process.*` usage is for standard properties (argv, exit, exitCode, cwd, stdin, stdout, env) that Bun supports natively. No migration required.

---

## 3. `require()` / CommonJS

| File                                                             | Usage                                                          | Bun Compatibility | Notes                                               |
| ---------------------------------------------------------------- | -------------------------------------------------------------- | ----------------- | --------------------------------------------------- |
| `packages/core/scripts/check-licenses.cjs`                       | `require("child_process")`, `require("fs")`, `require("path")` | Compatible        | Bun supports CJS `.cjs` files natively              |
| `packages/core/scripts/nutrient-requirements-e2e-runner.ts:1318` | `require("@vetwo/units")`                                      | Compatible        | Bun supports `require()` in ESM via `createRequire` |
| `scripts/data/generate.ts:129-131`                               | `require("./dataset.json")`, `require("./manifest.json")`      | Compatible        | JSON requires work under Bun                        |

**Assessment:** CommonJS usage is limited and Bun-compatible. The `.cjs` file will run under Bun. The `require()` calls in ESM files can use Bun's built-in `createRequire` or be converted to static imports.

---

## 4. `__dirname` / `__filename`

| File                                                              | Usage                                         | Bun Compatibility |
| ----------------------------------------------------------------- | --------------------------------------------- | ----------------- |
| `packages/core/scripts/nutrient-requirements-e2e-runner.ts:17-19` | `__dirname` fallback to `import.meta.dirname` | Compatible        | Bun provides `import.meta.dirname` |

**Assessment:** Already has a Bun-compatible fallback. No migration required.

---

## 5. `node -e` / `npx` / `npm exec`

| File                         | Usage                                              | Location             | Migration Required                            |
| ---------------------------- | -------------------------------------------------- | -------------------- | --------------------------------------------- |
| `packages/core/package.json` | `node -e "require('open')('coverage/index.html')"` | `coverage:ui` script | Yes — replace with `bun -e` or native Bun     |
| Root `package.json`          | `pnpm exec tsx ...`                                | All data scripts     | `tsx` invocation layer — can migrate to `bun` |
| Root `package.json`          | `npx` not found                                    | —                    | None                                          |

**Assessment:** One `node -e` invocation in `coverage:ui`. All other script execution uses `pnpm exec tsx`, which can migrate to `bun` directly.

---

## 6. Native Modules (pnpm-workspace.yaml `allowBuilds`)

These packages have native builds allowed in pnpm-workspace.yaml. Compatibility under Bun must be verified:

| Package           | Purpose                  | Bun Compatibility | Risk                       |
| ----------------- | ------------------------ | ----------------- | -------------------------- |
| `@parcel/watcher` | File watching            | Verify            | Medium                     |
| `@swc/core`       | TypeScript transpilation | Verify            | Medium                     |
| `esbuild`         | Bundling                 | Verify            | Low (Bun bundles natively) |
| `sharp`           | Image processing         | Verify            | High (native bindings)     |
| `unrs-resolver`   | Module resolution        | Verify            | Medium                     |
| `libxmljs2`       | XML parsing              | Verify            | High (native C++ bindings) |

**Assessment:** `sharp` and `libxmljs2` use native C++ bindings and may not work under Bun without rebuilt native modules. These require verification.

---

## 7. Package-Level Dependencies

### Root (`vetwo-feed-formulation`)

Production dependencies: `@pdf-lib/fontkit`, `@tanstack/react-query`, `@vetwo/nutrition-units`, `class-variance-authority`, `clsx`, `gsap`, `lenis`, `lucide-react`, `next`, `next-themes`, `pdf-lib`, `radix-ui`, `react`, `react-dom`, `sonner`, `tailwind-merge`.

Dev dependencies: `@playwright/test`, `@tailwindcss/postcss`, `@types/node`, `@types/react`, `@types/react-dom`, `eslint`, `eslint-config-next`, `prettier`, `tailwindcss`, `tsx`, `typescript`, `vitest`, `zod`.

### `@vetwo/feed-core` (`packages/core`)

Production dependencies: `@pdf-lib/fontkit`, 7 `@vetwo/feed-data-*` workspace packages, `@vetwo/nutrition-units`, `@vetwo/units`, `exceljs`, `highs`, `pdf-lib`, `zod`.

Dev dependencies: `@changesets/cli`, `@cyclonedx/cyclonedx-npm`, `@secretlint/...`, `@types/node`, `@vitest/coverage-v8`, `@vitest/ui`, `boxen`, `chalk`, `cli-table3`, `gradient-string`, `husky`, `license-checker`, `lint-staged`, `madge`, `open`, `ora`, `prettier`, `pretty-ms`, `publint`, `secretlint`, `tsup`, `tsx`, `typescript`, `vitest`.

**Highs WASM:** `packages/core/lib/highs.wasm` — WebAssembly linear programming solver. Bun supports WASM natively. Verification required.

---

## 8. Lockfile Situation

| Lockfile                          | Location      | Format                     | Owner             |
| --------------------------------- | ------------- | -------------------------- | ----------------- |
| `pnpm-lock.yaml`                  | Root          | pnpm v6+                   | pnpm (exclusive)  |
| `package-lock.json`               | Root          | npm v3                     | Unmanaged / stray |
| `packages/core/package-lock.json` | packages/core | npm v3                     | Unmanaged / stray |
| `packages/core/bun.lock`          | packages/core | npm v1 (lockfileVersion 1) | Bun               |

**Finding:** There are three lockfiles in the repository, but pnpm is supposed to be the exclusive lockfile owner. The root `package-lock.json` and `packages/core/package-lock.json` are stray npm lockfiles. `packages/core/bun.lock` is a Bun-format lockfile (lockfileVersion 1, which is npm-compatible format). Per migration rules, no Bun lockfile (`bun.lock` or `bun.lockb`) should be introduced or maintained as the primary lockfile.
