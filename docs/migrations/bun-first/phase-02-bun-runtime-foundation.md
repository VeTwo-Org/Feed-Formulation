# Phase 02 — Bun Runtime Foundation (Bun-First Migration)

**Phase:** 02 — Bun runtime foundation
**Date:** 2026-12-21
**Depends on:** Phase 01 (audit/architecture, complete)
**Status:** SUCCESS — Bun >= 1.5.0 pinned via mise; runtime guard in place and passing under the mise-managed Bun; pnpm remains the exclusive package/workspace manager.

---

## 1. Objective

Establish the Bun runtime foundation: ensure a supported Bun runtime (>= 1.5.0) is
pinned and verifiable, centralize tool version management via `mise`, provide an
enforced runtime guard, and preserve pnpm as the exclusive dependency/workspace
manager. Prepare for later Bun build/script execution (Phase 04) without replacing
pnpm functionality.

---

## 2. Baseline (from Phase 01)

- Installed Bun was **1.4.0**, below the required minimum **1.5.0** (RISK-001).
- `mise.toml` was empty; no centralized version management (RISK-002).
- `pnpm-lock.yaml` (pnpm, exclusive) present; stray npm lockfiles
  (`package-lock.json`, `packages/core/package-lock.json`) and a stale
  `packages/core/bun.lock` existed.
- Three lockfiles risked ambiguity; policy: pnpm owns lockfile/resolution/linking.

---

## 3. Changes Made

### 3.1 Bun upgrade via mise

- `mise use -g bun@1.5.0` (global mise config) and repo `mise.toml`:
  - `[tools] bun = "1.5.0", node = "24.16.0", pnpm = "12.21.0"`
  - `[settings] idiomatic_version_file_enable_tools = ["bun"]`
- Result: `mise current bun` → `1.5.0`; `mise exec bun@1.5.0 -- bun --version` → `1.5.0`.
- Node/pnpm pinned to match the project baseline (node 24.16.0, pnpm 12.21.0).

### 3.2 Runtime guard

- New `scripts/runtime-check.ts`: enforces
  1. Bun >= 1.5.0 (fails below minimum),
  2. `pnpm-lock.yaml` present (pnpm owns the lockfile),
  3. `packageManager` is `pnpm@12.21.0`,
  4. no Bun-owned lockfile (`bun.lock`/`bun.lockb`) in the repo root
     (stray lockfiles are reported as **warnings**/preserved, not failures, per
     the "do not delete pre-existing artifacts" constraint).
- Root `package.json`: added `"runtime:check": "bun scripts/runtime-check.ts"` and
  `"packageManager": "pnpm@12.21.0"`.

### 3.3 pnpm exclusivity preserved

- No `bun install`/`bun add`/`bun update`; no `bun.lock` created; no `npm install`.
- `pnpm-lock.yaml` remains the sole authoritative lockfile; installs run from the
  Root via pnpm. `pnpm install --frozen-lockfile` passes.

### 3.4 Pre-existing artifacts preserved

- Stray lockfiles (`packages/core/bun.lock` tracked-stale, root
  `package-lock.json`, `packages/core/package-lock.json`) are **preserved**, not
  deleted (change-safety rule). They are reported by `runtime-check` as documented
  strays. Cleanup is a separate, explicitly-authorized task.

---

## 4. Verification (actual, 2026-12-21)

| Check                      | Command                                        | Result             |
| -------------------------- | ---------------------------------------------- | ------------------ |
| Bun version (mise-managed) | `mise exec bun@1.5.0 -- bun --version`         | 1.5.0 ✅           |
| Runtime guard              | `mise exec bun@1.5.0 -- bun run runtime:check` | PASSED (all OK) ✅ |
| pnpm lockfile sync         | `pnpm install --frozen-lockfile`               | up to date ✅      |
| pnpm exclusivity           | no bun.lock created / no bun install           | preserved ✅       |

Note on shell PATH: in a bare non-interactive shell, `bun` may resolve to a
system 1.4.0 install that shadows the mise shim. Under the mise-managed runtime
(`mise exec bun@1.5.0 -- …`, or a mise-activated shell) `runtime:check` passes.
The repo configuration is correct; the bare-shell 1.4.0 is an environment PATH
artifact, not a repo defect. Recommended invocation: run under mise (or activate
mise in the shell) so `bun` resolves to the pinned 1.5.0.

---

## 5. Tool Ownership Boundaries (maintained)

| Responsibility                                        | Owner                              |
| ----------------------------------------------------- | ---------------------------------- |
| Runtime execution                                     | Bun >= 1.5.0 (via mise)            |
| Script execution                                      | Bun                                |
| Package installation / resolution / workspace linking | pnpm (exclusive)                   |
| Lockfile                                              | pnpm (`pnpm-lock.yaml` only)       |
| Version management                                    | mise (`mise.toml`)                 |
| Build orchestration                                   | Bazel (later phases; see Phase 04) |

---

## 6. Phase Outcome

**Bun runtime foundation established:** Bun 1.5.0 pinned via `mise.toml`, enforced
by `scripts/runtime-check.ts` (passes under mise-managed Bun), pnpm kept as the
exclusive dependency/workspace manager, pre-existing stray lockfiles preserved.

**Phase 02 status: SUCCESS.**

**Phase 03** (TypeScript 7.1.2 evaluation) followed and concluded with the
repository pinned to 6.0.3 (TS 7.1.2 not adoptable). See
`phase-03-typescript-7-migration.md`.

**Phase 04** (Bun build / tsup-esbuild replacement) is gated on Phase 03 SUCCESS
and must demonstrate equivalence before any tool replacement (per migration rules).
