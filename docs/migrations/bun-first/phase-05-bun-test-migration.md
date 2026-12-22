# Phase 05 — Bun Test Migration Evaluation (Bun-First Migration)

**Phase:** 05 — Test runner evaluation (vitest → Bun Test Runner)
**Date:** 2026-12-21
**Depends on:** Phase 04 SUCCESS (build/compiler migration) — satisfied
**Status:** Evaluation complete. **Decision: RETAIN vitest** — no migration to Bun Test Runner.

---

## 1. Objective

Evaluate whether the repository's test runner should be migrated from **vitest** to **Bun Test Runner**, per the Bun-First migration track (AGENTS.md: "Testing | Bun Test Runner (Phase 04)"). Apply the migration rules:

- Do not replace a tool simply because Bun offers a similarly-named feature.
- A replacement must be **demonstrated to preserve required functionality** before adoption.
- Preserve: test coverage, test scripts, Bazel integration, coverage reporting, CI/CD behavior.

---

## 2. Current State (audit, 2026-12-21)

### 2.1 Test runner by package

| Package                    | Test runner | Version            | Config                           | Test script  | Tests                |
| -------------------------- | ----------- | ------------------ | -------------------------------- | ------------ | -------------------- |
| `@vetwo/feed-core`         | vitest      | `catalog:` (5.1.2) | `packages/core/vitest.config.ts` | `vitest run` | 1038/1038 (27 files) |
| `@vetwo/feed-data-beef`    | vitest      | `^4.1.10`          | (inherits root/vitest defaults)  | `vitest run` | 5/5                  |
| `@vetwo/feed-data-dairy`   | vitest      | `^4.1.10`          | —                                | `vitest run` | 5/5                  |
| `@vetwo/feed-data-goat`    | vitest      | `^4.1.10`          | —                                | `vitest run` | 5/5                  |
| `@vetwo/feed-data-horse`   | vitest      | `^4.1.10`          | —                                | `vitest run` | 5/5                  |
| `@vetwo/feed-data-poultry` | vitest      | `^4.1.10`          | —                                | `vitest run` | 5/5                  |
| `@vetwo/feed-data-rabbit`  | vitest      | `^4.1.10`          | —                                | `vitest run` | 5/5                  |
| `@vetwo/feed-data-sheep`   | vitest      | `^4.1.10`          | —                                | `vitest run` | 5/5                  |

**Total: 1073 tests across 32 test files, all passing.**

### 2.2 vitest configuration

`packages/core/vitest.config.ts`:

- `include: ["test/**/*.test.ts", "calc/**/*.test.ts"]`
- `testTimeout: 30000` (raised for ImageMagick-spawning diagram tests)

Feed-data packages have no per-package vitest config; they rely on vitest defaults plus `test: "vitest run"` script.

### 2.3 Root scripts

Root `package.json` test-related scripts:

- `test:domain`: `pnpm run -r --if-present test` (runs vitest in each package)
- `check`: `pnpm run typecheck:domain && pnpm run test:domain`
- `ci`: `pnpm run verify:domain && pnpm run circular:domain`

### 2.4 Bazel integration

- `//packages/core:vitest` uses `vetwo_vitest` macro (hermetic Node.js, `vitest.config.ts`, `cwd = "packages/core"`, `size = "large"`)
- Feed-data `BUILD.bazel` files also use `vetwo_vitest`
- **Verified passing:** `bazel test //packages/core:vitest` PASSED (251.7s, 1038 tests) after Issue B + Issue C fixes

### 2.5 Version discrepancy (observation, not a blocker)

Feed-data packages pin `"vitest": "^4.1.10"` while the pnpm-workspace catalog declares `vitest: 5.1.2`. Core uses `catalog:` (5.1.2). This is a version alignment drift, not a functional issue — all tests pass on both versions. Flagged as a follow-up (not part of Bun migration).

---

## 3. Bun Test Runner Evaluation

### 3.1 What migration would require

Replacing vitest with Bun Test Runner (`bun test`) would entail:

| Area                                  | vitest (current)                                                           | Bun Test (replacement)                          | Effort                                   |
| ------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------- |
| Config                                | `vitest.config.ts` (`defineConfig`)                                        | `bun.test.ts` or bunfig.toml                    | Rewrite per package                      |
| Test scripts                          | `vitest run`, `vitest run --project <name>`, `vitest --ui`, `vitest bench` | `bun test`, `bun test --filter`                 | Rewrite all package scripts              |
| Coverage                              | `vitest run --coverage` (@vitest/coverage-v8)                              | `bun test --coverage` (built-in)                | Config change, coverage threshold parity |
| UI mode                               | `vitest --ui` (@vitest/ui)                                                 | Bun test reporter (built-in, less feature-rich) | Feature regression                       |
| Watch mode                            | `vitest` (watch)                                                           | `bun test --watch`                              | Equivalent                               |
| Type tests                            | `vitest` + `tsc`                                                           | `bun test` + `tsc`                              | Equivalent                               |
| Browser tests                         | `vitest run --browser.enabled`                                             | Not supported by Bun Test                       | **Functional loss**                      |
| Benchmarks                            | `vitest bench --run`                                                       | `bun bench`                                     | Equivalent API                           |
| Bazel                                 | `vetwo_vitest` macro (hermetic Node)                                       | New `vetwo_buntest` macro needed                | New Bazel macro, hermetic Bun runtime    |
| Scripts using vitest programmatically | `scripts/data/*.test.ts` via `tsx --test`                                  | Would need rewrite                              | Multiple script files                    |

### 3.2 Functional gaps (Bun Test vs vitest)

1. **No browser testing mode** — vitest supports `--browser.enabled` for Playwright-based browser tests; Bun Test Runner does not. The web app has Playwright E2E tests (`web:test`, `web:audit`) that are separate, but any vitest browser tests would be lost.
2. **No `--project` multi-project support** — core uses `test:integration`, `test:unit`, `test:e2e`, `test:smoke` via vitest projects. Bun Test has no equivalent project filtering.
3. **No `--ui` mode** — @vitest/ui provides a visual test runner; Bun Test has a simpler console reporter.
4. **Coverage thresholds** — vitest uses @vitest/coverage-v8 with configurable thresholds; Bun's built-in coverage has different configuration.
5. **No Vite ecosystem plugins** — vitest integrates with Vite plugins (CSS, JSX transformation, etc.); Bun Test is standalone.

### 3.3 Migration rules assessment

| Rule                                                                                                  | vitest → Bun Test assessment                                                                                                                              |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Do not replace a tool simply because Bun offers a similarly-named feature"                           | Bun Test exists, but vitest is not broken — all 1073 tests pass. Replacement would be feature-for-feature _regression_ in several areas.                  |
| "A replacement must be demonstrated to preserve required functionality"                               | **Not demonstrated** — browser tests, `--project` filtering, `--ui` mode, and Vite plugin integration have no Bun Test equivalent.                        |
| "Preserve existing package boundaries, public exports, ESM/CJS compatibility, existing test coverage" | Test coverage would be preserved, but browser/UI/benchmark features would regress.                                                                        |
| "Do not introduce new dependencies unless necessary"                                                  | Bun Test is built into Bun (no new dep), but removing vitest removes @vitest/ui, @vitest/coverage-v8 — however, those are devDeps that could stay unused. |

---

## 4. Conclusion

**Retain vitest.** The migration rules are not satisfied:

1. vitest is not broken — all 1073 tests pass across all 8 packages.
2. Bun Test Runner would cause **functional regressions**: no browser test mode, no `--project` multi-project filtering, no `--ui` mode, different coverage configuration, no Vite plugin integration.
3. Bazel integration would require a new `vetwo_buntest` macro plus a hermetic Bun runtime (currently only Node.js is hermetic in Bazel via `VETWO_NODE`).
4. The "replace vitest with Bun Test" work would touch every package's test scripts, vitest.config.ts, coverage config, and Bazel BUILD.bazel files — high effort, negative ROI.

**Recommendation:** Continue using vitest as the test runner. No Bun Test migration is performed.

### Follow-up (out of Phase 05 scope)

- Align feed-data packages' `"vitest": "^4.1.10"` to `"vitest": "catalog:"` (5.1.2) to match core and the workspace catalog. This is a version alignment, not a runner migration.

---

## 5. Phase Outcome

**Phase 05 status: SUCCESS (evaluation complete; decision to retain vitest).**

- Audited vitest usage across all 8 packages (1073 tests, all passing).
- Evaluated Bun Test Runner against migration rules — replacement not justified (functional regressions, Bazel complexity, no demonstrated benefit).
- Decision documented: retain vitest.
- Follow-up flagged: vitest version alignment (feed-data ^4.1.10 → catalog 5.1.2).

---

## 6. Artifacts

- This report: `docs/migrations/bun-first/phase-05-bun-test-migration.md`
