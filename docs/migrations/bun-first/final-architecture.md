# Bun-First Migration — Final Architecture

**Repository:** VeTwo Feed-Formulation
**Date:** 2026-12-21
**Migration status:** Complete (Phases 01–08)
**Supersedes:** All individual phase reports under `docs/migrations/bun-first/`

---

## A. Runtime Architecture

The repository uses a **tool-ownership model** where each responsibility has exactly one owner. Tools are not duplicated across layers.

```
Developer / CI
      |
      v
     pnpm  (exclusive: install, workspace, dependency resolution, lockfile)
      |
      +-- pnpm install
      +-- pnpm workspace management
      +-- pnpm dependency resolution
      +-- pnpm-lock.yaml (sole lockfile)
      |
      v
     Bun >= 1.5.0  (primary runtime: scripts, testing under Bun-compatible tools)
      |
      +-- bun run <script>        (root and package scripts)
      +-- bun run runtime:check   (runtime guard: Bun >= 1.5.0, pnpm lockfile, packageManager)
      |
      v
  Existing Applications / Packages
      |
      +-- vitest (test runner — retained, Bun Test not adopted)
      +-- ESLint + Prettier (lint/format — retained, Bun ships neither)
      +-- tsup (core build — retained, Bazel build_tool coupling)
      +-- bun build + rollup-plugin-dts (feed-data package builds)
      +-- tsx (script runner for data/cli and workflow scripts)
      |
      v
     Bazel  (hermetic build orchestration, build graph, controlled toolchain)
      |
      +-- bazel build //...
      +-- bazel test //...
      +-- rules_nodejs 6.7.7, aspect_rules_js 3.6.1, aspect_rules_ts 3.10.1
      +-- TypeScript 5.9.3 (Bazel-owned, decoupled from pnpm's 6.0.3)
```

### Tool roles

| Tool                       | Role                                                                                       | Version source                                        |
| -------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Bun                        | Primary runtime for scripts, `runtime:check`, development execution                        | `mise.toml` (1.5.0)                                   |
| pnpm                       | Exclusive dependency manager, workspace owner, lockfile authority                          | `packageManager: pnpm@12.21.0`, `pnpm-workspace.yaml` |
| TypeScript                 | Type checker, declaration generation (via tsup/tsc)                                        | pnpm catalog (6.0.3)                                  |
| Turbo                      | Not configured — root `package.json` scripts orchestrate workspace tasks via `pnpm run -r` | N/A                                                   |
| Bazel                      | Hermetic build and test orchestration                                                      | `.bazelversion` (9.3.2), `MODULE.bazel`               |
| vitest                     | Test runner (retained — Bun Test not adopted)                                              | pnpm catalog (5.1.2)                                  |
| ESLint                     | Linting (retained — Bun ships no linter)                                                   | pnpm catalog (10.17.0)                                |
| Prettier                   | Formatting (retained — Bun ships no formatter)                                             | pnpm catalog (3.10.3)                                 |
| tsup                       | Core package bundler (retained — Bazel build_tool coupling, multi-entry noExternal)        | pnpm catalog (9.0.0)                                  |
| rollup + rollup-plugin-dts | Feed-data package declaration bundling                                                     | package.json devDependencies                          |
| tsx                        | Script runner for data/cli and workflow scripts                                            | pnpm catalog (4.23.16)                                |
| Next.js                    | Web application framework                                                                  | pnpm catalog (16.5.3)                                 |

---

## B. Tool Ownership Matrix

| Responsibility               | Owner                                               | Implementation                        | Notes                                              |
| ---------------------------- | --------------------------------------------------- | ------------------------------------- | -------------------------------------------------- |
| Runtime execution            | Bun >= 1.5.0                                        | `bun run <script>`                    | Pinned via mise.toml                               |
| Script execution             | Bun                                                 | Root + package `package.json` scripts | `bun` is the shebang/interpreter                   |
| Package installation         | pnpm                                                | `pnpm install`                        | From root only                                     |
| Dependency resolution        | pnpm                                                | `pnpm-lock.yaml`                      | Frozen-lockfile in CI                              |
| Workspace management         | pnpm                                                | `pnpm-workspace.yaml`                 | 9 workspace projects                               |
| Lockfile ownership           | pnpm                                                | `pnpm-lock.yaml` only                 | No `bun.lock`/`package-lock.json` authority        |
| TypeScript language baseline | TypeScript 6.0.3                                    | pnpm catalog                          | Bazel uses 5.9.3 (decoupled)                       |
| Type checking                | `tsc --noEmit`                                      | Package `check-types` scripts         | `typecheck:domain` runs all 8 packages             |
| JavaScript compilation       | Bun build (feed-data) / tsup (core)                 | Package `build` scripts               | Feed-data: bun+rollup; Core: tsup                  |
| Declaration generation       | tsc via tsup (core) / rollup-plugin-dts (feed-data) | Package `build` scripts               | `.d.ts` is load-bearing for `exports.types`        |
| Package building             | Bun build + rollup (feed-data) / tsup (core)        | Package `build` scripts               | Byte-identical dts for feed-data                   |
| Testing                      | vitest                                              | `vitest run`                          | 1073 tests across 8 packages; Bun Test not adopted |
| Linting                      | ESLint                                              | `eslint app components lib`           | Bun ships no linter                                |
| Formatting                   | Prettier                                            | `prettier --check .`                  | Bun ships no formatter                             |
| CI orchestration             | GitHub Actions                                      | `.github/workflows/ci.yml`            | Frozen-lockfile, pinned versions                   |
| Hermetic builds              | Bazel                                               | `bazel build` / `bazel test`          | Sandboxing enabled, rules_nodejs toolchain         |

---

## C. Canonical Commands

All commands are run from the repository root unless noted.

### Setup & installation

| Operation              | Command                                                    |
| ---------------------- | ---------------------------------------------------------- |
| Install dependencies   | `pnpm install` (or `pnpm install --frozen-lockfile` in CI) |
| Verify runtime         | `pnpm run runtime:check` (requires mise-managed Bun 1.5.0) |
| Initialize environment | `mise use -g bun@1.5.0` then `mise exec bun@1.5.0 -- ...`  |

### Verification

| Operation                 | Command                                   |
| ------------------------- | ----------------------------------------- |
| Typecheck all packages    | `pnpm typecheck:domain`                   |
| Run all package tests     | `pnpm test:domain`                        |
| Lint web app              | `pnpm web:lint`                           |
| Format check all packages | `pnpm format:check:domain`                |
| Validate data             | `pnpm data:validate`                      |
| Workflow audit            | `pnpm --dir packages/core workflow:audit` |
| Full verification         | `pnpm run verify:domain`                  |

### Build

| Operation                    | Command                                 |
| ---------------------------- | --------------------------------------- |
| Build all packages           | `pnpm build:domain`                     |
| Build web app                | `pnpm web:build`                        |
| Core build (tsup)            | `pnpm --dir packages/core build`        |
| Feed-data build (bun+rollup) | `pnpm --dir packages/feed-data-* build` |

### Bazel

| Operation                    | Command                              |
| ---------------------------- | ------------------------------------ |
| Bazel build core test target | `bazel build //packages/core:vitest` |
| Bazel test core test target  | `bazel test //packages/core:vitest`  |

### Data & workflow

| Operation                      | Command                                          |
| ------------------------------ | ------------------------------------------------ |
| Data validation                | `pnpm data:validate`                             |
| Data check                     | `pnpm data:check`                                |
| Workflow audit                 | `pnpm --dir packages/core workflow:audit`        |
| Workflow audit update manifest | `pnpm --dir packages/core workflow:audit:update` |

### Development

| Operation                 | Command                               |
| ------------------------- | ------------------------------------- |
| Dev server (all packages) | `pnpm dev:domain`                     |
| Watch tests               | `pnpm --dir packages/core test:watch` |
| Circular dependency check | `pnpm circular:domain`                |

---

## D. Compatibility Exceptions

Each retained tool has a documented technical reason:

| Tool                     | Retained because                                                                                                                                        | Risk if removed                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| vitest                   | Bun Test Runner lacks browser test mode, `--project` filtering, `--ui` mode, Vite plugin integration; Bazel `vetwo_vitest` macro would need replacement | Test coverage loss, Bazel integration breakage       |
| ESLint + Prettier        | Bun 1.5.0 ships no linter or formatter; AGENTS.md designates lint migration as non-goal                                                                 | No replacement available without adding dependencies |
| tsup (core)              | Bazel `vetwo_bundle` build_tool depends on `node_modules/tsup`; core's multi-entry `noExternal` inlining is unproven with bun build                     | Bazel build breakage (`missing input file`)          |
| tsup (feed-data devDeps) | Same Bazel build_tool dependency as core                                                                                                                | Bazel build breakage                                 |
| TypeScript 6.0.3 (Bazel) | Bazel's `aspect_rules_ts` now uses TS 6.0.3, aligned with pnpm catalog                                                                                  | No drift                                             |
| tsx                      | Script runner for data/cli and workflow scripts; no Bun-native equivalent in the repo's scripts                                                         | Script execution breakage                            |

---

## E. Known Limitations

| Issue                                                                                              | Impact                                                                                     | Status                                  |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------- |
| Root ESLint peer warnings (eslint 10 vs plugins wanting ^9)                                        | Informational, 0 errors                                                                    | Non-blocking                            |
| Bare-shell `bun` may resolve to system 1.4.0 (PATH artifact)                                       | `runtime:check` fails under bare shell; works under mise                                   | Documentation note                      |
| Stray lockfiles (`package-lock.json`, `packages/core/package-lock.json`, `packages/core/bun.lock`) | Tracked in git; preserved per change-safety rules; reported as warnings by `runtime:check` | Cleanup requires explicit authorization |

---

## F. Future Migration Opportunities

| Candidate         | Conditions required                                                                                            | Current status                       |
| ----------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| TypeScript 7.1.2  | `typescript-eslint` + `eslint-config-next` support TS >=7.1; full JS Compiler API; `tsserver` available        | Not adopted — 6.0.3 remains baseline |
| Bun Test Runner   | Browser test mode, `--project` filtering, `--ui` mode, Vite plugin parity; hermetic Bun Bazel toolchain        | Not adopted — vitest retained        |
| Bun lint/format   | Bun ships native linter and formatter                                                                          | Not adopted — Bun 1.5.0 has neither  |
| Full tsup removal | Rewire Bazel `vetwo_bundle` build_tool off tsup; replicate core's multi-entry noExternal build with bun+rollup | Deferred                             |

---

## G. Migration Phase Summary

| Phase | Name                                                        | Status                                                  |
| ----- | ----------------------------------------------------------- | ------------------------------------------------------- |
| 01    | Repository Audit & Migration Architecture                   | SUCCESS                                                 |
| 02    | Bun Runtime Foundation                                      | SUCCESS                                                 |
| 03    | TypeScript 7.1.2 Evaluation & Version Decision              | SUCCESS (TS 7.1.2 not adopted; pinned 6.0.3)            |
| 04    | Bun Build & Compiler Migration                              | SUCCESS (feed-data: bun+rollup; core: retains tsup)     |
| 05    | Bun Test Migration Evaluation                               | SUCCESS (evaluation complete; vitest retained)          |
| 06    | Bun Lint/Format Migration Evaluation                        | SUCCESS (evaluation complete; ESLint+Prettier retained) |
| 07    | Bazel, CI & Developer Experience Integration                | SUCCESS                                                 |
| 08    | Final Migration, Consolidation & Comprehensive Verification | SUCCESS                                                 |
