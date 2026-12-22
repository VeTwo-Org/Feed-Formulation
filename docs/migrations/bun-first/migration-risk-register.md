# Migration Risk Register — Bun-First Migration Phase 01

This document identifies, classifies, and mitigates risks associated with migrating
the VeTwo Feed Formulation monorepo to a Bun-first runtime environment. Risks are
assessed during Phase 01 and validated in Phase 02.

## Risk Rating Scale

- **Severity:** Critical / High / Medium / Low
- **Probability:** High / Medium / Low
- **Blocks Migration:** Yes / No

---

## 1. Bun Version Below Minimum

| Field            | Value                                                                                                                               |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| ID               | RISK-001                                                                                                                            |
| Severity         | Critical                                                                                                                            |
| Probability      | High                                                                                                                                |
| Blocks Migration | Yes                                                                                                                                 |
| Affected Areas   | All Bun execution                                                                                                                   |
| Description      | Installed Bun is 1.4.0; minimum required is 1.5.0. The project must not silently run under Bun versions below 1.5.0.                |
| Mitigation       | Upgrade Bun to >= 1.5.0 via mise. Add machine-enforced version check command (`bun run runtime:check`). Pin version in `mise.toml`. |
| Validation       | `bun --version` returns >= 1.5.0; `bun run runtime:check` exits 0                                                                   |

## 2. No Centralized Bun Version Management

| Field            | Value                                                                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ID               | RISK-002                                                                                                                                                     |
| Severity         | High                                                                                                                                                         |
| Probability      | High                                                                                                                                                         |
| Blocks Migration | Yes                                                                                                                                                          |
| Affected Areas   | Developer onboarding, CI, Bazel                                                                                                                              |
| Description      | `mise.toml` is empty. No pinned Bun version, no CI version enforcement, no Bazel version consistency. Different environments may use different Bun versions. |
| Mitigation       | Configure `mise.toml` with Bun >= 1.5.0. Add CI version validation. Document developer version-selection mechanism.                                          |
| Validation       | `mise install` installs Bun >= 1.5.0; CI fails on Bun < 1.5.0                                                                                                |

## 3. Highs WASM Linear Programming Solver

| Field            | Value                                                                                                                                                                                               |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID               | RISK-003                                                                                                                                                                                            |
| Severity         | High                                                                                                                                                                                                |
| Probability      | Medium                                                                                                                                                                                              |
| Blocks Migration | No                                                                                                                                                                                                  |
| Affected Areas   | `packages/core/lib/highs.wasm`, LP calculations                                                                                                                                                     |
| Description      | The Highs WASM solver is used for feed formulation optimization. Bun supports WASM natively, but WASM loading/instantiation behavior may differ from Node. Numerical correctness must be preserved. |
| Mitigation       | Run LP solver tests under Bun. Compare numerical results against Node baseline.                                                                                                                     |
| Validation       | `packages/core` test suite passes under Bun; LP results match Node baseline                                                                                                                         |

## 4. Native C++ Modules (sharp, libxmljs2, @parcel/watcher, @swc/core, unrs-resolver)

| Field            | Value                                                                                                                                                      |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID               | RISK-004                                                                                                                                                   |
| Severity         | Medium                                                                                                                                                     |
| Probability      | Medium                                                                                                                                                     |
| Blocks Migration | No                                                                                                                                                         |
| Affected Areas   | File watching, image processing, XML parsing, module resolution                                                                                            |
| Description      | `sharp` and `libxmljs2` use native C++ bindings. These may not load under Bun without rebuilt native modules. Listed in pnpm-workspace.yaml `allowBuilds`. |
| Mitigation       | Verify each native module loads under Bun. Document any that require Node.                                                                                 |
| Validation       | `bun -e "require('sharp')"` and `bun -e "require('libxmljs2')"` load without error (or documented as Node-only)                                            |

## 5. Next.js on Bun

| Field            | Value                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| ID               | RISK-005                                                                                                                       |
| Severity         | High                                                                                                                           |
| Probability      | Medium                                                                                                                         |
| Blocks Migration | No                                                                                                                             |
| Affected Areas   | Root `app/` (Next.js 16), `web:dev`, `web:build`, `web:start`                                                                  |
| Description      | Next.js 16 with Turbopack. Bun support for Next.js is limited and version-dependent. Next.js dev/build/start may require Node. |
| Mitigation       | Keep Next.js on Node execution. Document Bun compatibility as unverified/deferred.                                             |
| Validation       | `pnpm web:build` and `pnpm web:dev` continue to work under Node                                                                |

## 6. Playwright E2E Testing

| Field            | Value                                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------------------ |
| ID               | RISK-006                                                                                                           |
| Severity         | Medium                                                                                                             |
| Probability      | Low                                                                                                                |
| Blocks Migration | No                                                                                                                 |
| Affected Areas   | `e2e/`, `web:test`, `web:test:ui`                                                                                  |
| Description      | Playwright requires browser binaries and Node-specific automation APIs. Bun Test Runner cannot replace Playwright. |
| Mitigation       | Keep Playwright on Node. Do not migrate E2E tests to Bun Test Runner.                                              |
| Validation       | `pnpm web:test` continues to work under Node                                                                       |

## 7. tsup Build Output Parity

| Field            | Value                                                                                                                                                                        |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID               | RISK-007                                                                                                                                                                     |
| Severity         | Medium                                                                                                                                                                       |
| Probability      | Medium                                                                                                                                                                       |
| Blocks Migration | No                                                                                                                                                                           |
| Affected Areas   | `packages/core/build`, `dist/` output                                                                                                                                        |
| Description      | tsup produces ESM + dts + sourcemap output with specific entry points and `noExternal` rules. If tsup is replaced by Bun bundling, output format must be verified identical. |
| Mitigation       | Keep tsup as the build tool in Phase 01/02. Defer Bun bundling evaluation to Phase 04.                                                                                       |
| Validation       | `pnpm --filter @vetwo/feed-core build` produces identical `dist/` output                                                                                                     |

## 8. Second Lockfile Situation

| Field            | Value                                                                                                                                                                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ID               | RISK-008                                                                                                                                                                                                                                                                       |
| Severity         | Medium                                                                                                                                                                                                                                                                         |
| Probability      | High                                                                                                                                                                                                                                                                           |
| Blocks Migration | No                                                                                                                                                                                                                                                                             |
| Affected Areas   | Root `package-lock.json`, `packages/core/package-lock.json`, `packages/core/bun.lock`                                                                                                                                                                                          |
| Description      | Three lockfiles exist: `pnpm-lock.yaml` (pnpm, exclusive owner), root `package-lock.json` (npm, stray), `packages/core/package-lock.json` (npm, stray), `packages/core/bun.lock` (Bun format). Per migration rules, pnpm owns the lockfile; no Bun lockfile should be primary. |
| Mitigation       | Document that `pnpm-lock.yaml` is the exclusive lockfile. Evaluate removal of stray `package-lock.json` files and `packages/core/bun.lock` (do not delete without verifying ownership).                                                                                        |
| Validation       | `pnpm install --frozen-lockfile` succeeds                                                                                                                                                                                                                                      |

## 9. `apps/web` Dangling Workspace Reference

| Field            | Value                                                                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| ID               | RISK-009                                                                                                                                         |
| Severity         | Low                                                                                                                                              |
| Probability      | High                                                                                                                                             |
| Blocks Migration | No                                                                                                                                               |
| Affected Areas   | `pnpm-workspace.yaml`                                                                                                                            |
| Description      | `pnpm-workspace.yaml` lists `apps/web` as a workspace package, but the `apps/` directory does not exist. This may cause pnpm warnings or errors. |
| Mitigation       | Remove `apps/web` from `pnpm-workspace.yaml` or create the directory.                                                                            |
| Validation       | `pnpm install` completes without workspace errors                                                                                                |

## 10. `process.*` and `node:` API Compatibility

| Field            | Value                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| ID               | RISK-010                                                                                                                             |
| Severity         | Low                                                                                                                                  |
| Probability      | Low                                                                                                                                  |
| Blocks Migration | No                                                                                                                                   |
| Affected Areas   | Core scripts, data scripts, next.config.ts                                                                                           |
| Description      | All `node:` imports and `process.*` usage are standard library features that Bun supports natively. Low risk but should be verified. |
| Mitigation       | Run all scripts under Bun and verify no errors.                                                                                      |
| Validation       | All migrated scripts run under Bun with same exit codes                                                                              |

## 11. Vitest Under Bun

| Field            | Value                                                                                                                        |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| ID               | RISK-011                                                                                                                     |
| Severity         | Medium                                                                                                                       |
| Probability      | Low                                                                                                                          |
| Blocks Migration | No                                                                                                                           |
| Affected Areas   | `packages/core/test/`                                                                                                        |
| Description      | Vitest 2.1.8 runs under Bun in most cases, but some Vite-specific features (vite-node, browser mode) may behave differently. |
| Mitigation       | Run full test suite under Bun. Compare results against Node baseline.                                                        |
| Validation       | `bun test` (or `pnpm test` under Bun) produces same pass/fail results                                                        |

## 12. tsx Replacement

| Field            | Value                                                                                                                                                                         |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID               | RISK-012                                                                                                                                                                      |
| Severity         | Low                                                                                                                                                                           |
| Probability      | Low                                                                                                                                                                           |
| Blocks Migration | No                                                                                                                                                                            |
| Affected Areas   | All `tsx` script invocations                                                                                                                                                  |
| Description      | `tsx` 4.22.4 is used for TypeScript script execution. Bun runs `.ts` files natively. Replacement is straightforward but must preserve arguments, environment, and exit codes. |
| Mitigation       | Migrate `pnpm exec tsx scripts/...` → `bun scripts/...`.                                                                                                                      |
| Validation       | Each migrated script produces same output and exit code                                                                                                                       |

---

## Risk Heatmap

| Probability \ Severity | Critical           | High               | Medium                       | Low                |
| ---------------------- | ------------------ | ------------------ | ---------------------------- | ------------------ |
| High                   | RISK-001, RISK-002 | —                  | —                            | —                  |
| Medium                 | —                  | RISK-003, RISK-005 | RISK-004, RISK-007, RISK-011 | RISK-008, RISK-009 |
| Low                    | —                  | —                  | RISK-006                     | RISK-010, RISK-012 |

## Risks Blocking Migration

- **RISK-001** (Bun version below minimum) — MUST be resolved before Phase 02.
- **RISK-002** (No centralized version management) — MUST be resolved before Phase 02.

All other risks can be managed during Phase 02 execution or deferred to later phases.
