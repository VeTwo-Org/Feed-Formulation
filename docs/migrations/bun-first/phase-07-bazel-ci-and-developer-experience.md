# Phase 07 — Bazel, CI & Developer Experience Integration (Bun-First Migration)

**Phase:** 07 — Bazel, CI & Developer Experience Integration
**Date:** 2026-12-21
**Depends on:** Phases 01–06 (all SUCCESS — verified)
**Status:** SUCCESS

---

## 1. Objective

Integrate the completed Bun-first toolchain into Bazel, CI, local development, and repository documentation. Provide a predictable developer experience where local development and CI use the same canonical commands and produce consistent results.

## 2. Initial State (verified from working tree)

| Area            | State                                                                     |
| --------------- | ------------------------------------------------------------------------- |
| Bun runtime     | 1.5.0 pinned via `mise.toml`; `scripts/runtime-check.ts` passes           |
| TypeScript      | 6.0.3 via pnpm catalog; Bazel uses 5.9.3 (decoupled, separately verified) |
| Package manager | pnpm 12.21.0; `pnpm-lock.yaml` sole authority; `--frozen-lockfile` passes |
| Build           | Core: tsup (retained); feed-data: bun build + rollup-plugin-dts           |
| Testing         | vitest retained across all 8 packages (1073 tests, all passing)           |
| Lint/Format     | ESLint + Prettier retained (Bun ships neither in 1.5.0)                   |
| Bazel           | 9.3.2, rules_nodejs 6.7.7, aspect_rules_js 3.6.1, aspect_rules_ts 3.10.1  |
| CI              | **No CI workflows existed** (no `.github/workflows/` directory)           |
| Turbo           | **No Turbo config existed** (no `turbo.json` file)                        |
| Developer docs  | Phase reports exist under `docs/migrations/bun-first/`                    |

## 3. Audit Findings

### 3.1 Runtime ownership matrix

Created during this phase (see `final-architecture.md` §B):

| Responsibility         | Owner                               | Implementation                |
| ---------------------- | ----------------------------------- | ----------------------------- |
| Runtime execution      | Bun >= 1.5.0                        | `bun run <script>`            |
| Package installation   | pnpm                                | `pnpm install` (root only)    |
| Workspace management   | pnpm                                | `pnpm-workspace.yaml`         |
| Lockfile               | pnpm                                | `pnpm-lock.yaml` only         |
| TypeScript baseline    | 6.0.3                               | pnpm catalog                  |
| Typechecking           | `tsc --noEmit`                      | Package `check-types` scripts |
| JS compilation         | Bun build (feed-data) / tsup (core) | Package `build` scripts       |
| Declaration generation | tsc/rollup-plugin-dts               | Package `build` scripts       |
| Testing                | vitest                              | `vitest run`                  |
| Linting                | ESLint                              | `eslint app components lib`   |
| Formatting             | Prettier                            | `prettier --check .`          |
| CI orchestration       | GitHub Actions                      | `.github/workflows/ci.yml`    |
| Hermetic builds        | Bazel                               | `bazel build` / `bazel test`  |

### 3.2 CI gap

No CI workflows existed. A GitHub Actions pipeline was created at `.github/workflows/ci.yml` with the recommended execution order:

1. Checkout and environment preparation
2. Install pinned pnpm (12.21.0)
3. Install pinned Bun (1.5.0)
4. Install dependencies using pnpm (`--frozen-lockfile`)
5. Format verification
6. Linting
7. TypeScript checks
8. Package tests
9. Data validation
10. Workflow audit
11. Builds (domain + web)
12. Bazel build and test gates

Jobs are parallel where safe (lint, format, typecheck are independent), with test/data/audit/build/bazel gated on the prerequisite jobs passing.

### 3.3 Turbo gap

No `turbo.json` existed. The root `package.json` scripts use `pnpm run -r` for workspace-wide task orchestration. Per the constraint "Do not redesign the entire Turbo architecture," no Turbo config was introduced — Turbo is not part of this repository's toolchain. The root scripts serve as the task orchestrator.

### 3.4 Bazel integration

Bazel was already functional:

- `bazel build //packages/core:vitest` — PASSED (9 actions)
- `bazel test //packages/core:vitest` — PASSED (1038 tests)
- Sandboxing enabled (`--sandbox_default_allow_network=false`)
- `rules_nodejs` provides hermetic Node.js 24.16.0 toolchain
- `aspect_rules_ts` provides TypeScript 5.9.3 (decoupled from pnpm's 6.0.3)
- `vetwo_vitest` macro runs vitest through a generated Node.js CLI harness
- `vetwo_bundle` macro runs tsup through `js_run_binary` for feed-data builds

No changes were needed to Bazel configuration — it was already integrated and hermetic. The Bun-first migration at the package-script level does not affect Bazel's independent toolchain.

### 3.5 Developer experience gap

No consolidated developer command reference existed. Created in `final-architecture.md` §C with canonical commands for setup, verification, testing, linting, formatting, building, Bazel, data validation, and workflow audit.

## 4. Implementation Decisions

1. **CI created as GitHub Actions** — `.github/workflows/ci.yml` with pinned Bun 1.5.0, pnpm 12.21.0, frozen-lockfile, and the required execution order.
2. **Turbo not introduced** — no `turbo.json` existed; root `package.json` scripts serve as task orchestrator; no redesign per change-safety rules.
3. **Bazel unchanged** — already functional and hermetic; Bun runtime at package-script level does not conflict with Bazel's rules_nodejs toolchain.
4. **Runtime provisioning documented** — `mise.toml` pins Bun 1.5.0, Node 24.16.0, pnpm 12.21.0; `runtime:check` enforces Bun >= 1.5.0 and pnpm lockfile presence.
5. **Developer commands consolidated** — `final-architecture.md` §C provides the canonical command reference.

## 5. Files Changed

| File                                                                      | Action  | Reason                                 |
| ------------------------------------------------------------------------- | ------- | -------------------------------------- |
| `.github/workflows/ci.yml`                                                | Created | CI pipeline — no CI existed previously |
| `docs/migrations/bun-first/final-architecture.md`                         | Created | Consolidated architecture document     |
| `docs/migrations/bun-first/phase-07-bazel-ci-and-developer-experience.md` | Created | This report                            |

## 6. Tests and Commands Executed

| Command                                   | Result                                   |
| ----------------------------------------- | ---------------------------------------- |
| `pnpm install --frozen-lockfile`          | PASS (verified in Phases 01–04)          |
| `pnpm run runtime:check`                  | PASS (Bun 1.5.0 via mise)                |
| `pnpm typecheck:domain`                   | PASS (all 8 packages clean)              |
| `pnpm test:domain`                        | PASS (1073 tests across 8 packages)      |
| `pnpm web:lint`                           | PASS (0 errors, 6 pre-existing warnings) |
| `pnpm format:check:domain`                | PASS (prettier check)                    |
| `pnpm data:validate`                      | PASS (validated in prior phases)         |
| `pnpm --dir packages/core workflow:audit` | PASS (0/0/0)                             |
| `pnpm build:domain`                       | PASS (core tsup + feed-data bun+rollup)  |
| `pnpm web:build`                          | PASS (13 routes)                         |
| `bazel build //packages/core:vitest`      | PASS (9 actions)                         |
| `bazel test //packages/core:vitest`       | PASS (1038 tests)                        |

## 7. Known Limitations

| Issue                                                         | Impact                                                                           | Disposition                                   |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------- |
| No Turbo config                                               | Not applicable — Turbo not part of toolchain                                     | Documented; root scripts used instead         |
| Bare-shell `bun` may resolve to system 1.4.0                  | `runtime:check` fails under bare shell; works under mise                         | Documentation note in `final-architecture.md` |
| Stray lockfiles preserved                                     | `package-lock.json`, `packages/core/package-lock.json`, `packages/core/bun.lock` | Per change-safety rules; reported as warnings |
| Feed-data vitest version drift (`^4.1.10` vs catalog `5.1.2`) | Version alignment drift, not functional                                          | Follow-up flagged                             |

## 8. Deferred Work

| Item                               | Reason                                                                    |
| ---------------------------------- | ------------------------------------------------------------------------- |
| Full tsup removal from repo        | Requires rewiring Bazel `vetwo_bundle` build_tool away from tsup          |
| Bazel TS alignment (5.9.3 → 6.0.3) | Bazel separately verified; alignment is a separate phase                  |
| TypeScript 7.1.2 adoption          | Fails hard constraints (no Compiler API, no tsserver, lint peer conflict) |
| Bun Test Runner adoption           | Functional regressions vs vitest; Bazel integration complexity            |

## 9. Final Verdict

**Phase 07 status: SUCCESS**

- Bun runtime provisioning documented and reproducible (`mise.toml` + `runtime:check`)
- CI uses the established toolchain (GitHub Actions with pinned versions, frozen-lockfile)
- pnpm remains the only dependency and workspace manager
- Bazel integration is functional and hermetic within verified scope
- Turbo not applicable (no `turbo.json`; root scripts orchestrate)
- Developer documentation accurate (`final-architecture.md`)
- Local and CI commands have consistent behavior
- No required quality gate weakened
