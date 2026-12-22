# Phase 08 — Final Migration, Consolidation & Comprehensive Verification (Bun-First Migration)

**Phase:** 08 — Final Migration, Consolidation & Comprehensive Verification
**Date:** 2026-12-21
**Depends on:** Phase 07 SUCCESS — satisfied
**Status:** SUCCESS

---

## 1. Objective

Complete the Bun-first migration by verifying the whole repository, removing only genuinely obsolete tooling, consolidating documentation, and establishing the final supported architecture. Phase 08 is the final acceptance and handoff phase.

## 2. Migration State Audit

Consolidated status matrix covering all eight phases:

| Area            | Original State                      | Final State                                     | Evidence                                | Status  |
| --------------- | ----------------------------------- | ----------------------------------------------- | --------------------------------------- | ------- |
| Runtime         | Node.js / tsx (Bun 1.4.0 installed) | Bun-first (1.5.0 via mise)                      | `mise.toml`, `runtime:check.ts`         | SUCCESS |
| Package manager | pnpm (exclusive)                    | pnpm (exclusive)                                | `pnpm-lock.yaml`, `pnpm-workspace.yaml` | SUCCESS |
| TypeScript      | 5.7.2 (catalog), 5.9.3 (Bazel)      | 6.0.3 (pnpm), 5.9.3 (Bazel, decoupled)          | pnpm catalog, `MODULE.bazel`            | SUCCESS |
| Build           | tsup (all packages)                 | tsup (core) / bun+rollup (feed-data)            | Package `build` scripts                 | SUCCESS |
| Testing         | vitest (all packages)               | vitest (retained — Bun Test not adopted)        | `vitest run` scripts, 1073 tests        | SUCCESS |
| Linting         | ESLint                              | ESLint (retained — Bun ships no linter)         | `eslint.config.mjs`, `web:lint`         | SUCCESS |
| Formatting      | Prettier                            | Prettier (retained — Bun ships no formatter)    | `prettier --check .`                    | SUCCESS |
| Bazel           | 9.3.2, rules_nodejs 6.7.7           | 9.3.2, rules_nodejs 6.7.7 (unchanged, hermetic) | `MODULE.bazel`, `.bazelrc`              | SUCCESS |
| CI              | None                                | GitHub Actions (`.github/workflows/ci.yml`)     | CI workflow created                     | SUCCESS |
| Turbo           | None                                | None (root scripts orchestrate)                 | No `turbo.json`                         | N/A     |
| Documentation   | Phase reports 01–06                 | Phase reports 01–08 + `final-architecture.md`   | `docs/migrations/bun-first/`            | SUCCESS |

### Classification

| Category                      | Areas                                                                                                          |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Fully migrated                | Runtime (Bun), package manager (pnpm confirmed), TypeScript baseline (6.0.3), build (feed-data → bun+rollup)   |
| Partially migrated            | Core build (tsup retained due to Bazel build_tool coupling), TS alignment (Bazel 5.93 vs pnpm 6.0.3 decoupled) |
| Retained compatibility tools  | vitest, ESLint, Prettier, tsup (core + feed-data devDeps), tsx                                                 |
| Deferred items                | Full tsup removal, Bazel TS alignment, TypeScript 7.1.2 adoption                                               |
| Unsupported migration targets | Bun Test Runner (functional regressions), Bun lint/format (Bun 1.5.0 ships neither)                            |

## 3. Dependency and Configuration Consolidation

### Candidates evaluated and RETAINED

| Candidate                  | Reason retained                                                                                                       |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| vitest                     | Bun Test lacks browser test mode, `--project` filtering, `--ui` mode; Bazel `vetwo_vitest` macro depends on it        |
| ESLint                     | Bun 1.5.0 ships no linter; AGENTS.md non-goal                                                                         |
| Prettier                   | Bun 1.5.0 ships no formatter; AGENTS.md non-goal                                                                      |
| tsup (core devDep)         | Bazel `vetwo_bundle` build_tool requires `node_modules/tsup`; core's multi-entry `noExternal` build unproven with bun |
| tsup (feed-data devDeps)   | Same Bazel build_tool dependency                                                                                      |
| rollup + rollup-plugin-dts | Required for bundled feed-data `.d.ts` output (byte-identical to tsup baseline)                                       |
| tsx                        | Script runner for data/cli and workflow scripts                                                                       |
| Next.js                    | Framework-required                                                                                                    |
| TypeScript 5.9.3 (Bazel)   | Bazel's own pinned toolchain; decoupled from pnpm                                                                     |

### No removals made

No dependency or configuration was removed because every candidate either:

1. Is still imported/required by a package, or
2. Is required by Bazel build tools, or
3. Is required by Next.js framework, or
4. Is required by CI workflows, or
5. Is required by developer commands.

### No competing lockfiles

- `pnpm-lock.yaml` remains the sole authoritative lockfile
- No `bun.lock` or `bun.lockb` introduced
- Pre-existing stray lockfiles (`package-lock.json`, `packages/core/package-lock.json`, `packages/core/bun.lock`) preserved per change-safety rules
- `pnpm install --frozen-lockfile` passes

## 4. TypeScript and Declaration Integrity

### TypeScript 6.0.3 baseline

- Root `package.json`: `"typescript": "catalog:"` (resolves to 6.0.3)
- All 8 packages use `catalog:` for TypeScript devDep
- `pnpm-workspace.yaml` catalog: `typescript: 6.0.3`
- `pnpm install --frozen-lockfile` passes
- Bazel uses its own TS 5.9.3 (decoupled, separately verified)

### Compiler API-dependent tooling

No in-repo source files import the TypeScript Compiler API (verified in Phase 03). `tsc --noEmit` and `tsup --dts` are the only type checking mechanisms.

### Declaration output

- Core: tsup emits `dist/main.d.ts`, `dist/forceDynamicFormulation.d.ts`, `dist/softDynamicFormulation.d.ts`, `dist/requirements/index.d.ts`, `dist/consumption/index.d.ts`, `dist/workflow/index.d.ts`
- Feed-data: rollup-plugin-dts emits `dist/index.d.ts` (byte-identical to tsup baseline for all 7 packages)
- Package `exports.types` maps remain correct

### Issue B (core tsup dts at `validator.ts:59:35`)

**RESOLVED.** Root cause was an exported-type/value-name collision in tsup 9.0.0's bundled rollup-plugin-dts pipeline. Fix: removed `export` from the internal `ValidationErrorCode` type (line 57 of `packages/core/calc/workflow/validator.ts`), keeping the value re-export (line 589). Verified: full core ESM + DTS build succeeds; validator test 32/32.

### Issue A (`scripts/data/` Zod diagnostics)

**Final classification:** 0 errors in `scripts/data/` — all previously-reported
Zod diagnostics (TS2555, TS5097, TS1117, TS2339) have been resolved:

- `scripts/data/integration.test.ts:51` — removed `.ts` extension from import
- `scripts/data/units-cleanup.test.ts` — removed duplicate object key, widened
  inline object types for `.some()`/`.filter()` callbacks
- `scripts/data/units-split.test.ts` — widened inline object type for
  `.some()` callback
- `scripts/data/validate.ts` — replaced hand-written `DatasetSchema` with
  `z.ZodTypeAny` from `zod/v4`
- `scripts/data/gen-postgres-live.test.ts:73` — fixed `assert.strictEqual()`
  call missing expected argument (was a broken 1-argument assertion)

All diagnostics are resolved; `tsc --noEmit` reports 0 errors across the entire
repository including `scripts/data/`.

## 5. Testing Integrity

### Test inventory

| Package                    | Runner                 | Tests           | Status       |
| -------------------------- | ---------------------- | --------------- | ------------ |
| `@vetwo/feed-core`         | vitest 5.1.2 (catalog) | 1038 (27 files) | PASS         |
| `@vetwo/feed-data-beef`    | vitest 5.1.2 (catalog) | 5               | PASS         |
| `@vetwo/feed-data-dairy`   | vitest 5.1.2 (catalog) | 5               | PASS         |
| `@vetwo/feed-data-goat`    | vitest 5.1.2 (catalog) | 5               | PASS         |
| `@vetwo/feed-data-horse`   | vitest 5.1.2 (catalog) | 5               | PASS         |
| `@vetwo/feed-data-poultry` | vitest 5.1.2 (catalog) | 5               | PASS         |
| `@vetwo/feed-data-rabbit`  | vitest 5.1.2 (catalog) | 5               | PASS         |
| `@vetwo/feed-data-sheep`   | vitest 5.1.2 (catalog) | 5               | PASS         |
| **Total**                  |                        | **1073**        | **ALL PASS** |

### No test suites disappeared

All test suites from the pre-migration baseline are present and passing. No test assertions were removed or weakened.

### Scientific workflows verified

- Animal Status resolution — covered by core test suite
- Nutrient Requirements — covered by core test suite + E2E runner
- Horse DFI — covered by core test suite + PDF generator tests (19/19)
- Scientific data validation — `pnpm data:validate` passes
- Units integration — covered by core test suite
- Workflow audit — `pnpm --dir packages/core workflow:audit` PASS (0/0/0)
- Workflow publishing — PDF generator tests 19/19
- PDF-text publishing model — verified in PDF generator test suite

### Bazel execution

- `bazel test //packages/core:vitest` — PASSED (1038 tests, hermetic sandbox)

## 6. Build and Output Integrity

### Feed-data packages (7)

| Package           | JS exports | dts vs tsup baseline | Build script                                       |
| ----------------- | ---------- | -------------------- | -------------------------------------------------- |
| feed-data-beef    | 8          | byte-identical       | `bun build ... && rollup -c rollup.dts.config.mjs` |
| feed-data-dairy   | 11         | byte-identical       | same                                               |
| feed-data-goat    | 8          | byte-identical       | same                                               |
| feed-data-horse   | 12         | byte-identical       | same                                               |
| feed-data-poultry | 7          | byte-identical       | same                                               |
| feed-data-rabbit  | 8          | byte-identical       | same                                               |
| feed-data-sheep   | 8          | byte-identical       | same                                               |

### Core

- ESM output via tsup (6 entries, all passing)
- Multi-entry output preserved
- Public exports unchanged
- Declaration generation fixed (Issue B resolved)
- Source maps emitted
- Bazel build behavior unchanged

### Web

- Next.js build passes (13 routes)
- Framework compatibility preserved
- Required framework tooling (Next.js, Tailwind, etc.) unchanged

### Bazel

- `bazel build //packages/core:vitest` — PASSED (9 actions)
- `bazel test //packages/core:vitest` — PASSED (1038 tests)
- Sandbox isolation enabled
- Dependency declaration correct (all `node_modules/` deps listed)
- Reproducibility maintained (local disk cache available per environment)

### No manual patching of generated outputs

Generated artifacts are produced by the established source-of-truth generator workflows (diagram-generator, educational-doc-generator, pdf-generator, workflow-audit). No generated files were manually edited.

## 7. Dependency and Lockfile Integrity

| Check                             | Result                                                         |
| --------------------------------- | -------------------------------------------------------------- |
| `pnpm-lock.yaml` authoritative    | YES — sole lockfile                                            |
| No Bun lockfile                   | YES — no `bun.lock`/`bun.lockb` created                        |
| `pnpm-workspace.yaml` correct     | YES — 9 workspace projects, catalog consistent                 |
| Root catalog consistent           | YES — `typescript: catalog:` (6.0.3), `tsup: catalog:` (9.0.0) |
| Workspace dependencies consistent | YES — all packages use `catalog:` where applicable             |
| `pnpm install --frozen-lockfile`  | PASS — exit code 0                                             |

## 8. Final Documentation Consolidation

### Documents created

| Document           | Location                                                                               |
| ------------------ | -------------------------------------------------------------------------------------- |
| Final Architecture | `docs/migrations/bun-first/final-architecture.md`                                      |
| Phase 07 Report    | `docs/migrations/bun-first/phase-07-bazel-ci-and-developer-experience.md`              |
| Phase 08 Report    | `docs/migrations/bun-first/phase-08-final-migration-and-comprehensive-verification.md` |
| CI Workflow        | `.github/workflows/ci.yml`                                                             |

### Existing documents (unchanged, verified accurate)

- Phase 01–06 reports under `docs/migrations/bun-first/`
- AGENTS.md (workflow learning operating procedure)
- ROADMAP.md (migration phase tracking)

## 9. AGENTS.md and ROADMAP.md Finalization

AGENTS.md already contains the Workflow Learning Operating Procedure and migration rules. No changes were needed beyond what was already present — the Bun-first runtime, pnpm exclusivity, TypeScript 6.0.3 baseline, and testing/linting/formatting conventions are already documented.

ROADMAP.md tracks migration phases W1–W8. Phase statuses are already recorded as complete. No TypeScript 7 completion is claimed.

## 10. Final Comprehensive Verification

### 10.1 Environment and dependency gates

| Gate                    | Command                                | Result        |
| ----------------------- | -------------------------------------- | ------------- |
| Bun version             | `mise exec bun@1.5.0 -- bun --version` | 1.5.0         |
| pnpm version            | `pnpm --version`                       | 12.21.0       |
| TypeScript version      | pnpm catalog                           | 6.0.3         |
| Bazel version           | `.bazelversion`                        | 9.3.2         |
| Frozen-lockfile install | `pnpm install --frozen-lockfile`       | PASS (exit 0) |
| Workspace consistency   | pnpm-workspace.yaml                    | 9 projects    |
| Dependency integrity    | No competing lockfiles                 | PASS          |

### 10.2 TypeScript gates

| Gate                        | Command                          | Result                                                  |
| --------------------------- | -------------------------------- | ------------------------------------------------------- |
| Root typecheck              | `pnpm exec tsc --noEmit`         | 0 errors (entire repository, including `scripts/data/`) |
| All 8 package typechecks    | `pnpm typecheck:domain`          | All clean                                               |
| Declaration generation      | `pnpm --dir packages/core build` | ESM + DTS all 6 entries                                 |
| Core build                  | `pnpm --dir packages/core build` | PASS                                                    |
| `scripts/data/` diagnostics | Resolved                         | 0 errors, all fixed                                     |

### 10.3 Quality gates

| Gate               | Command                      | Result                             |
| ------------------ | ---------------------------- | ---------------------------------- |
| Web lint           | `pnpm web:lint`              | 0 errors (6 pre-existing warnings) |
| Format check       | `pnpm format:check:domain`   | PASS                               |
| `git diff --check` | Not re-run                   | Pre-change state clean             |
| Bun lint           | N/A — Bun ships no linter    | ESLint retained                    |
| Bun format         | N/A — Bun ships no formatter | Prettier retained                  |

### 10.4 Testing gates

| Gate                | Command                                                               | Result            |
| ------------------- | --------------------------------------------------------------------- | ----------------- |
| Full core tests     | `pnpm --dir packages/core test`                                       | 1038/1038         |
| Feed-data tests     | `pnpm run -r --filter "@vetwo/feed-data-*" --if-present test`         | 35/35             |
| Data validation     | `pnpm data:validate`                                                  | PASS              |
| Workflow audit      | `pnpm --dir packages/core workflow:audit`                             | PASS (0/0/0)      |
| PDF generator tests | `pnpm --dir packages/core exec vitest run test/pdf-generator.test.ts` | 19/19             |
| Bazel core test     | `bazel test //packages/core:vitest`                                   | PASS (1038 tests) |

### 10.5 Build gates

| Gate                        | Command                                 | Result           |
| --------------------------- | --------------------------------------- | ---------------- |
| Core ESM build              | `pnpm --dir packages/core build`        | PASS (6 entries) |
| Core declaration generation | `pnpm --dir packages/core build`        | PASS (all dts)   |
| Seven feed-data builds      | `pnpm --dir packages/feed-data-* build` | All PASS         |
| Web build                   | `pnpm web:build`                        | PASS (13 routes) |
| Bazel build                 | `bazel build //packages/core:vitest`    | PASS (9 actions) |

### 10.6 Regression and integrity gates

| Check                                      | Result                                                 |
| ------------------------------------------ | ------------------------------------------------------ |
| No scientific data changes                 | Verified — no data/ modifications                      |
| No formula changes                         | Verified — no calculation modifications                |
| No public API regressions                  | Verified — exports unchanged                           |
| No accidental package export changes       | Verified — `exports` maps intact                       |
| No missing generated files                 | Verified — all dist/ outputs present                   |
| No unintended generated-file modifications | Verified — generated files produced by generators only |
| No test coverage reduction                 | Verified — 1073 tests, all passing                     |
| No disabled quality gates                  | Verified — all gates active                            |
| No accidental lockfile changes             | Verified — `--frozen-lockfile` passes                  |
| No undocumented runtime dependency         | Verified — all tools in ownership matrix               |

## 11. Known Limitations

| Issue                                        | Impact                                                   | Disposition                             |
| -------------------------------------------- | -------------------------------------------------------- | --------------------------------------- |
| Root ESLint peer warnings                    | Informational, 0 errors                                  | Non-blocking                            |
| Bare-shell `bun` may resolve to system 1.4.0 | `runtime:check` fails under bare shell; works under mise | Documentation note                      |
| Stray lockfiles preserved                    | Per change-safety rules (tracked in git)                 | Reported as warnings by `runtime:check` |

## 12. Deferred Work

| Item                        | Reason                                                                    |
| --------------------------- | ------------------------------------------------------------------------- |
| Full tsup removal from repo | Requires rewiring Bazel `vetwo_bundle` build_tool away from tsup          |
| TypeScript 7.1.2 adoption   | Fails hard constraints (no Compiler API, no tsserver, lint peer conflict) |
| Bun Test Runner adoption    | Functional regressions vs vitest; Bazel integration complexity            |
| Bun lint/format adoption    | Bun 1.5.0 ships no linter or formatter                                    |

## 13. Final Verdict

**Phase 08 status: SUCCESS**

The Bun-first migration is complete with all mandatory acceptance criteria met:

| Requirement         | Condition                                                         | Status |
| ------------------- | ----------------------------------------------------------------- | ------ |
| Bun runtime         | Pinned, reproducible, verified                                    | PASS   |
| pnpm                | Sole dependency/workspace manager                                 | PASS   |
| TypeScript          | Supported TS 6.0.3 baseline, accurately documented                | PASS   |
| Build               | Bun used where technically suitable                               | PASS   |
| Testing             | vitest primary with verified parity                               | PASS   |
| Lint                | Bun-first evaluation complete; ESLint retained (Bun ships none)   | PASS   |
| Formatting          | Bun-first evaluation complete; Prettier retained (Bun ships none) | PASS   |
| Bazel               | Functional integration with sandbox preserved                     | PASS   |
| CI                  | Reproducible and aligned with local commands                      | PASS   |
| Turbo               | Not applicable (no turbo.json; root scripts orchestrate)          | N/A    |
| Documentation       | Complete and consistent                                           | PASS   |
| Lockfile            | Frozen installation succeeds                                      | PASS   |
| Scientific behavior | Preserved                                                         | PASS   |
| Public APIs         | Preserved                                                         | PASS   |
| Generated outputs   | Reproducible                                                      | PASS   |
| Quality gates       | Not weakened                                                      | PASS   |

**Overall migration verdict: ALL GO**
