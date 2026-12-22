# Phase 01 — Repository Audit & Migration Architecture

Bun-First Monorepo Migration — VeTwo Feed Formulation

**Status: SUCCESS**

This report documents the Phase 01 repository audit and migration architecture for
adopting Bun >= 1.5.0 as the primary runtime while preserving pnpm as the exclusive
dependency and workspace management system. This is an audit and architecture phase;
no broad runtime migration is performed here.

---

## 1. Executive Summary

The VeTwo Feed Formulation monorepo is a pnpm-native workspace with 8 packages
(root + 7 feed-data packages + core), Bazel build orchestration, Next.js web
application, Vitest testing, and Workflow Learning documentation system.

**Key finding:** Bun 1.4.0 is installed via mise, but the minimum required version
for this migration is 1.5.0. This is a **blocker** that must be resolved before
Phase 02 can begin.

**Key finding:** No tools are classified as INCOMPATIBLE with Bun. All `node:` imports
and `process.*` usage are standard library features that Bun supports natively. The
primary migration path is replacing `node` and `tsx` invocation with `bun`, while
keeping specialized tools (tsup, Next.js, Playwright, ESLint, etc.) unchanged.

**Key finding:** Three lockfiles exist (`pnpm-lock.yaml`, root `package-lock.json`,
`packages/core/package-lock.json`, `packages/core/bun.lock`). Per migration rules,
pnpm owns the lockfile; stray npm and Bun lockfiles must be documented and evaluated.

---

## 2. Repository Architecture Discovery (Task 1.1)

### Workspace Inventory

| Package           | Location                     | Name                       | Type           | Build System     | Test Framework    | Bazel Target             |
| ----------------- | ---------------------------- | -------------------------- | -------------- | ---------------- | ----------------- | ------------------------ |
| Root              | `.`                          | `vetwo-feed-formulation`   | Workspace root | tsconfig / Bazel | Vitest (via core) | `//:pkg`                 |
| Core              | `packages/core`              | `@vetwo/feed-core`         | Library        | tsup             | Vitest            | `//packages/core:vitest` |
| Feed Data Beef    | `packages/feed-data-beef`    | `@vetwo/feed-data-beef`    | Data package   | —                | —                 | —                        |
| Feed Data Dairy   | `packages/feed-data-dairy`   | `@vetwo/feed-data-dairy`   | Data package   | —                | —                 | —                        |
| Feed Data Goat    | `packages/feed-data-goat`    | `@vetwo/feed-data-goat`    | Data package   | —                | —                 | —                        |
| Feed Data Horse   | `packages/feed-data-horse`   | `@vetwo/feed-data-horse`   | Data package   | —                | —                 | —                        |
| Feed Data Poultry | `packages/feed-data-poultry` | `@vetwo/feed-data-poultry` | Data package   | —                | —                 | —                        |
| Feed Data Rabbit  | `packages/feed-data-rabbit`  | `@vetwo/feed-data-rabbit`  | Data package   | —                | —                 | —                        |
| Feed Data Sheep   | `packages/feed-data-sheep`   | `@vetwo/feed-data-sheep`   | Data package   | —                | —                 | —                        |
| Web App           | `apps/web`                   | —                          | Next.js app    | Next.js          | Playwright        | —                        |

**Note:** `apps/web` is listed in `pnpm-workspace.yaml` but the directory does not
exist. The actual web application lives at root-level `app/`. This is a dangling
workspace reference (RISK-009).

### pnpm-workspace.yaml

```yaml
packages:
  - '.'
  - apps/web # DANGLING: directory does not exist
  - packages/*
```

Catalog versions: prettier 3.9.1, tsx 4.22.4, zod 3.25.76, typescript 5.7.2,
vitest 2.1.8, @types/node 22.13.4, eslint 9.39.5, tailwindcss 4.3.5, tsup 8.3.5,
react 19.3.1, etc.

### Key Configuration Files

| File                          | Purpose                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------- |
| `package.json` (root)         | Root workspace, scripts, dependencies, engines: node >=20                       |
| `pnpm-workspace.yaml`         | Workspace definition, catalog versions                                          |
| `pnpm-lock.yaml`              | pnpm lockfile (exclusive owner per migration rules)                             |
| `MODULE.bazel`                | Bazel module, rules_nodejs 6.7.7, aspect_rules_js 3.6.1, aspect_rules_ts 3.10.1 |
| `BUILD.bazel` (root)          | Workspace root Bazel target                                                     |
| `packages/core/BUILD.bazel`   | Core package Bazel target (tsup build, vitest test)                             |
| `tsconfig.json` (root)        | Root typecheck, ES2017, excludes packages/                                      |
| `tsconfig.base.json`          | Base config, ES2022, extended by packages                                       |
| `packages/core/tsconfig.json` | Core typecheck + build, extends base                                            |
| `next.config.ts`              | Next.js 16 config with Turbopack                                                |
| `vitest.config.ts`            | Core test config                                                                |
| `tsup.config.ts`              | Core bundle config                                                              |
| `.bazelrc`                    | Bazel 9.3.2 configuration, strict sandboxing                                    |
| `.bazelversion`               | 9.3.2                                                                           |
| `mise.toml`                   | Empty (no version management configured)                                        |

---

## 3. Node.js Dependency Audit (Task 1.2)

See `docs/migrations/bun-first/node-dependency-inventory.md` for the full inventory.

**Summary of findings:**

- **13 files** import from `node:` scheme (child_process, fs, path, url) — all Bun-compatible
- **12 files** use `process.*` (argv, exit, exitCode, cwd, stdin, stdout, env) — all Bun-compatible
- **3 files** use `require()` / CommonJS — Bun-compatible
- **1 file** uses `__dirname` / `__filename` — has Bun-compatible `import.meta.dirname` fallback
- **1 script** uses `node -e` (`coverage:ui`) — requires migration to `bun -e`
- **6 native modules** in `allowBuilds` — `sharp` and `libxmljs2` are high-risk under Bun
- **Highs WASM** (`packages/core/lib/highs.wasm`) — Bun supports WASM natively, verification needed

### Lockfile Situation

| Lockfile                          | Location      | Status                   |
| --------------------------------- | ------------- | ------------------------ |
| `pnpm-lock.yaml`                  | Root          | pnpm exclusive (correct) |
| `package-lock.json`               | Root          | Stray npm lockfile       |
| `packages/core/package-lock.json` | packages/core | Stray npm lockfile       |
| `packages/core/bun.lock`          | packages/core | Bun format lockfile      |

Per migration rules, pnpm owns the lockfile. Stray npm and Bun lockfiles must be
documented and evaluated but not deleted without verifying ownership.

---

## 4. Tool Classification (Task 1.3)

See `docs/migrations/bun-first/compatibility-matrix.md` for the full matrix.

**Classification Summary:**

| Classification            | Count |
| ------------------------- | ----- |
| BUN_NATIVE_REPLACEMENT    | 4     |
| BUN_COMPATIBLE            | 9     |
| SPECIALIZED_TOOL_REQUIRED | 10    |
| BAZEL_MANAGED             | 6     |
| INCOMPATIBLE              | 0     |
| DEPRECATED                | 3     |
| UNKNOWN                   | 3     |

**No tools are INCOMPATIBLE with Bun.** The migration path is straightforward:
replace `node` and `tsx` invocation with `bun`, keep specialized tools unchanged.

---

## 5. TypeScript 7 Compatibility Audit (Task 1.4)

See `docs/migrations/bun-first/typescript-7-readiness.md` for the full audit.

**Current state:** TypeScript 5.7.2 (pnpm catalog), 5.9.3 (Bazel). TypeScript 7
migration is deferred to Phase 03.

**Readiness assessment:** High readiness. Simple tsconfig structure, no complex
project references, no direct compiler API usage, `verbatimModuleSyntax` and
`isolatedModules` already enabled.

**Phase 01 Decision:** No TypeScript changes in Phase 01 or Phase 02. Migration plan
documented for Phase 03.

---

## 6. Existing Quality Baseline (Task 1.5)

All checks were run against the actual repository state. No source code was
modified to make results appear cleaner.

| Check          | Command                                            | Result                                     |
| -------------- | -------------------------------------------------- | ------------------------------------------ |
| Core tests     | `pnpm --filter @vetwo/feed-core test`              | **PASS** — 27 files / 1038 tests           |
| Core typecheck | `pnpm --filter @vetwo/feed-core exec tsc --noEmit` | **PASS** — clean                           |
| Workflow audit | `pnpm --dir packages/core workflow:audit`          | **PASS** — 0 ERRORs / 0 WARNINGs / 0 INFOs |
| Bazel build    | `bazel build //packages/core:vitest`               | **PASS**                                   |
| Bazel test     | `bazel test //packages/core:vitest`                | **PASS** — 1038 tests                      |

All baseline results are **green**. No pre-existing failures were found.

---

## 7. Target Runtime Architecture (Task 1.6)

The target architecture establishes a single ownership model:

```
Developer / CI
      |
      v
     pnpm  (exclusive: install, workspace, dependency resolution, lockfile)
      |
      +-- pnpm install
      +-- pnpm workspace management
      +-- pnpm dependency resolution
      |
      v
     Bun >= 1.5.0  (primary: runtime, scripts, formatting, linting, testing, type checking, bundling)
      |
      +-- bun run <script>
      +-- bun test
      +-- bun fmt / bun run fmt
      +-- bun run lint
      +-- bun run typecheck
      +-- bun run build (where appropriate)
      |
      v
 Existing Applications / Packages
      |
      v
     Bazel  (hermetic build orchestration, build graph, controlled toolchain)
      |
      +-- bazel build //...
      +-- bazel test //...
```

**Ownership boundaries:**

| Responsibility               | Owner                                |
| ---------------------------- | ------------------------------------ |
| Runtime execution            | Bun >= 1.5.0                         |
| Script execution             | Bun                                  |
| Package installation         | pnpm                                 |
| Dependency resolution        | pnpm                                 |
| Workspace management         | pnpm                                 |
| Workspace package linking    | pnpm                                 |
| Lockfile ownership           | pnpm (`pnpm-lock.yaml` only)         |
| TypeScript language baseline | TypeScript 7.x (Phase 03)            |
| Type checking execution      | Bun-compatible TypeScript tooling    |
| Formatting                   | Bun tooling (Phase 04)               |
| Linting                      | Bun tooling (Phase 04)               |
| Testing                      | Bun Test Runner (Phase 04)           |
| Bundling                     | Bun where appropriate (Phase 04)     |
| Build orchestration          | Bazel                                |
| Web application framework    | Next.js (unchanged)                  |
| Documentation generation     | Existing architecture, Bun execution |

---

## 8. Command Naming and Ownership (Task 1.7)

Proposed root command interface (names are proposals, not blind replacements):

| Command                  | Owner | Implementation                 | Scope             | Bazel-Compatible | Outputs                      |
| ------------------------ | ----- | ------------------------------ | ----------------- | ---------------- | ---------------------------- |
| `pnpm install`           | pnpm  | pnpm install                   | Root              | No               | node_modules, pnpm-lock.yaml |
| `bun run dev`            | Bun   | Root script                    | Root              | No               | Dev server                   |
| `bun run build`          | Bun   | Root script / package scripts  | Root + workspaces | No               | dist/ output                 |
| `bun run test`           | Bun   | Bun test / vitest under Bun    | Root + workspaces | No               | Test results                 |
| `bun run typecheck`      | Bun   | tsc under Bun / Bun TS checker | Root + workspaces | No               | Type errors                  |
| `bun run lint`           | Bun   | Bun lint / ESLint under Bun    | Root + workspaces | No               | Lint errors                  |
| `bun run fmt`            | Bun   | Bun fmt / Prettier under Bun   | Root + workspaces | No               | Formatted files              |
| `bun run check`          | Bun   | typecheck + test               | Root + workspaces | No               | Validation result            |
| `bun run data:validate`  | Bun   | tsx → bun migration            | Root              | No               | Validation report            |
| `bun run workflow:audit` | Bun   | tsx → bun migration            | packages/core     | No               | Audit report                 |
| `bazel build //...`      | Bazel | Bazel build                    | Root              | Yes              | Build artifacts              |
| `bazel test //...`       | Bazel | Bazel test                     | Root              | Yes              | Test results                 |

**Rules:**

- No duplicate orchestration layers between pnpm, Turbo, Bun, and Bazel.
- Existing command names preserved where possible.
- Turbo not currently configured (no `turbo.json`); task orchestration via root `package.json` scripts.

---

## 9. Migration Risk Register (Task 1.8)

See `docs/migrations/bun-first/migration-risk-register.md` for the full register.

**Risks blocking migration (must be resolved before Phase 02):**

| ID       | Severity | Probability | Description                                                 |
| -------- | -------- | ----------- | ----------------------------------------------------------- |
| RISK-001 | Critical | High        | Installed Bun is 1.4.0; minimum required is 1.5.0           |
| RISK-002 | High     | High        | `mise.toml` is empty; no centralized Bun version management |

**Other risks** (managed during Phase 02 or deferred): RISK-003 through RISK-012.

---

## 10. Phase 01 Acceptance Criteria

| Criterion                              | Status | Evidence                                        |
| -------------------------------------- | ------ | ----------------------------------------------- |
| Workspace structure documented         | PASS   | Section 2                                       |
| Node dependencies inventoried          | PASS   | Section 3 + node-dependency-inventory.md        |
| Tools classified with evidence         | PASS   | Section 4 + compatibility-matrix.md             |
| Bun compatibility risks identified     | PASS   | Section 9 + migration-risk-register.md          |
| Bazel architecture inspected           | PASS   | Section 2 (MODULE.bazel, BUILD.bazel, .bazelrc) |
| TypeScript 7 readiness assessed        | PASS   | Section 5 + typescript-7-readiness.md           |
| Baseline results recorded              | PASS   | Section 6                                       |
| Target runtime architecture documented | PASS   | Section 7                                       |
| Migration decisions explicit           | PASS   | Throughout                                      |
| Phase 02 can proceed without guessing  | PASS   | Architecture and risks fully documented         |

**Blocker:** RISK-001 (Bun 1.4.0 < 1.5.0 minimum) and RISK-002 (no centralized version
management) must be resolved before Phase 02 begins.

---

## 11. Phase 01 Deliverables

| Document                        | Location                                                                            |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| Phase 01 Report (this document) | `docs/migrations/bun-first/phase-01-repository-audit-and-migration-architecture.md` |
| Compatibility Matrix            | `docs/migrations/bun-first/compatibility-matrix.md`                                 |
| Node Dependency Inventory       | `docs/migrations/bun-first/node-dependency-inventory.md`                            |
| TypeScript 7 Readiness          | `docs/migrations/bun-first/typescript-7-readiness.md`                               |
| Migration Risk Register         | `docs/migrations/bun-first/migration-risk-register.md`                              |

---

## 12. Next Steps (Phase 02)

Phase 02 will:

1. Upgrade Bun to >= 1.5.0 via mise
2. Configure `mise.toml` with pinned Bun version
3. Implement Bun runtime guard (`bun run runtime:check`)
4. Migrate root and workspace script invocation from `node`/`tsx` to `bun`
5. Preserve pnpm as exclusive workspace manager
6. Establish root runtime commands using Bun
7. Integrate Bun with Turbo (if applicable)
8. Prepare Bazel for Bun execution
9. Add runtime verification commands
10. Document all changes in `phase-02-bun-runtime-foundation.md`
