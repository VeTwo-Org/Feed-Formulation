# Phase 03 — TypeScript 7.1.2 Evaluation & Version Decision (Bun-First Migration)

**Phase:** 03 — TypeScript 7.1.2 evaluation and version unification
**Date:** 2026-12-21
**Depends on:** Phase 01 (audit/architecture, complete), Phase 02 (Bun runtime foundation)
**Status:** SUCCESS — TypeScript 7.1.2 evaluated; **not adopted**; repository pinned to **6.0.3** (latest fully-functional release). Go/no-go criteria for revisiting TS 7 documented.

---

## 1. Objective

Determine whether TypeScript 7.1.2 (the latest stable release) can be adopted as
the single TypeScript version for the monorepo, and if so, unify it across the
pnpm workspace and Bazel. If not adoptable, select the latest fully-functional
TypeScript and document the decision with reproducible verification.

This phase is an **evaluation + decision** phase. It does not force a migration to
7.x if 7.x is not fit for purpose; it produces a defensible, verified version
decision and a concrete revisit plan.

---

## 2. Decision Framework

The approved TypeScript version must satisfy ALL of the following (hard constraints):

1. **Latest stable** — no alpha/canary substitution (per migration rules).
2. **Full JS Compiler API** — `createProgram`, `createLanguageService`, `sys`, and the
   full programmatic API available, because tooling/lint/editors depend on them.
3. **Language server (`tsserver`)** — present, so editors/IDEs can use the pinned
   version as their language server.
4. **Lint-tooling compatibility** — works with the latest `typescript-eslint` and
   `eslint-config-next` peer ranges.
5. **Build/typecheck/DTS green** — root, all 8 packages, web build, `tsup --dts`.
6. **Single approved version across pnpm-managed packages** — one version in the
   catalog/root.

Bazel is assessed separately: it uses its own pinned TypeScript via
`aspect_rules_ts` (see §5). A complete Bazel toolchain migration is a **later,
separate phase** and is a non-goal for Phase 03.

---

## 3. TypeScript 7.1.2 — Evaluation Result: NOT ADOPTABLE

TypeScript 7.1.2 is the latest **stable** release (not alpha/canary), so it is
version-eligible. However, it fails constraints 2, 3, and 4:

### 3.1 Native port with incomplete surface

TypeScript 7.1.2 is the native (Go-based) compiler port. Inspecting the installed
package (`node_modules/typescript@7.1.2`):

- Ships **only `bin/tsc`** — no language server, no `tsgo` binary.
- The full JS Compiler API is **absent**:

  ```js
  const ts = require('typescript'); // version: 7.1.2
  ts.createProgram; // undefined
  ts.createLanguageService; // undefined
  ts.sys; // undefined
  ```

- `node_modules/typescript/lib/tsserver.js` is **not present** (no language server).
- `dist/api/` exposes only a partial surface (`fs`, `path`, `options`, `printer`,
  `proto`, `async`/`sync` transports, diagnostics) — not the full `createProgram`/
  `createLanguageService`/`sys` API.

**Consequences:**

- Any programmatic/in-process consumer of the TS Compiler API breaks under 7.1.2
  (none exist in-repo today — see §6 — but the API gap is a real constraint).
- Editors/IDEs cannot use 7.1.2 as their language server (no `tsserver`).
- ESLint cannot typecheck under 7.1.2 (see §3.2).

### 3.2 Lint-tooling peer conflict (hard blocker)

The latest lint tooling requires TypeScript `<6.1.0`:

- `typescript-eslint@8.76.0` — peer range `>=4.8.4 <6.1.0`
- `eslint-config-next@16.5.3` — peer range `<6.1.0`

Running `pnpm web:lint` under 7.1.2 fails at config load:

```
eslint-config-next@16.5.3 .../dist/index.js:5:64
  → cannot resolve/load under TypeScript 7.1.2
```

Verified: `pnpm web:lint` exits non-zero (config load error) under 7.1.2. This is a
third-party peer-range incompatibility, not a repo code issue. Lint is a required
gate (and Phase 06 is a non-goal to replace ESLint), so 7.1.2 is disqualified.

### 3.3 Build/typecheck under 7.1.2 (separately viable but insufficient)

For completeness — these PASS under 7.1.2 (so 7.1.2 is not universally broken):

- Root + package `tsc --noEmit`: 0 errors (outside pre-existing `scripts/data/` 12).
- Core ESM build (`tsup`): OK.
- All 7 feed-data ESM + DTS builds: OK.
- Web production build: OK ("Compiled successfully", "Skipping validation of types").

But 7.1.2 still fails constraints 2/3/4 above (no API, no `tsserver`, breaks lint),
so it is not adoptable for this repository as a whole.

---

## 4. Approved Version — 6.0.3

**TypeScript 6.0.3** is the latest stable release that satisfies ALL hard
constraints:

- Full JS Compiler API present (`createProgram`, `createLanguageService`, `sys` verified).
- `tsserver.js` present (editor language server available).
- Compatible with latest lint tooling (`<6.1.0` peer range satisfied).
- Build/typecheck/DTS/web build/lint all green (verified below).

**Decision:** pin the monorepo to **6.0.3** (the catalog). This is the latest
functional TypeScript; 7.1.2 is deferred with explicit revisit criteria (§7).

### 4.1 Change made

- Root `package.json`: `"typescript": "7.1.2"` → `"typescript": "catalog:"`
  (resolves to 6.0.3, single source of truth in `pnpm-workspace.yaml` catalog).
- `pnpm-lock.yaml` regenerated (`pnpm install`); `pnpm install --frozen-lockfile`
  passes ("Lockfile is up to date").

> Note: 7.1.2 had been probed as a root direct dependency. It was reverted to the
> catalog (6.0.3) because it is not fit for purpose (§3). This is a documented,
> justified deviation from "latest numeric version," not an unstable substitution.

---

## 5. Bazel Decoupling (not a Phase 03 blocker)

Bazel does **not** consume the pnpm TypeScript. It uses its own pinned toolchain:

- `MODULE.bazel`: `aspect_rules_ts@3.10.1` (line 7); `typescript.deps(version = "5.9.3")` (lines 31–32).
- Bazel build/test of `//packages/core:vitest` **passes** (verified: build 9 actions OK; test PASSED, cached 191.9s) under Bazel's TS 5.9.3.

This is acceptable because: (a) Bazel is an independent toolchain with its own
approved TS pin, (b) a complete Bazel toolchain migration is a later, separate
phase (non-goal for Phase 03), and (c) the repo's pnpm-managed builds/typechecks
use 6.0.3. The "one approved TS version across everything" goal is therefore
**partially met** (pnpm = 6.0.3; Bazel = 5.9.3, decoupled and separately verified).
Formal Bazel toolchain alignment is tracked for the Bazel migration phase.

---

## 6. Compiler API Consumers (audit)

Repository-wide grep for `from "typescript"` / `require("typescript")` (excluding
`node_modules`, `.pnpm`, Bazel outputs, `dist/`) returns **no source files** that
import the TS Compiler API. All type checking is via `tsc --noEmit` or
`tsup --dts`. (Third-party tools internally use the API, but that is unaffected
by the repo's pinned version and is not a repo concern.) This satisfies
constraint-2 risk for in-repo consumers; the 7.1.2 API gap would only matter if
in-repo API consumers existed (none do).

---

## 7. Go/No-Go Criteria for Revisiting TypeScript 7.1.2

Revisit and adopt 7.1.2 only when ALL become true:

1. `typescript-eslint` and `eslint-config-next` (latest) support TypeScript `>=7.1`
   (peer range includes 7.x) — OR the lint toolchain is replaced (Phase 06 scope,
   currently a non-goal).
2. The TS 7 native package ships a full JS Compiler API (`createProgram`,
   `createLanguageService`, `sys`) — or in-repo/third-party tooling no longer needs it.
3. A `tsserver`/language server is available so editors can use 7.1.2.
4. Full build/typecheck/DTS/web-build/lint suite green under 7.1.2 (baseline in §3.3).

Until then, the repository stays on 6.0.3 (latest functional).

---

## 8. Verification Gates (actual results, 2026-12-21, at 6.0.3)

| Gate                        | Command                                                               | Result                               |
| --------------------------- | --------------------------------------------------------------------- | ------------------------------------ |
| Lockfile sync               | `pnpm install --frozen-lockfile`                                      | up to date ✅                        |
| Lint (web)                  | `pnpm web:lint`                                                       | 0 errors, 6 pre-existing warnings ✅ |
| Core typecheck              | `pnpm --dir packages/core check-types`                                | clean (0 errors) ✅                  |
| Domain typecheck (all pkgs) | `pnpm typecheck:domain`                                               | all 8 packages clean ✅              |
| Web build                   | `pnpm web:build`                                                      | OK (static/dynamic routes) ✅        |
| Core test suite             | `pnpm --dir packages/core exec vitest run`                            | 1038/1038 (27 files) ✅              |
| Workflow audit              | `pnpm --dir packages/core workflow:audit`                             | PASS (0/0/0) ✅                      |
| Bazel build                 | `bazel build //packages/core:vitest`                                  | PASSED (9 actions) ✅                |
| Bazel test                  | `bazel test //packages/core:vitest`                                   | PASSED (cached, 191.9s) ✅           |
| PDF generator suite         | `pnpm --dir packages/core exec vitest run test/pdf-generator.test.ts` | 19/19 ✅                             |

Pre-existing, out-of-scope (unchanged, present under TS 5.9.3 too):

- Root `tsc --noEmit`: 12 errors in `scripts/data/` (zod type-shape; e.g. TS2555,
  TS5097 needs `allowImportingTsExtensions`, TS1117 duplicate prop, TS2339).
- Core `tsup --dts` sourcemap error in untracked `calc/workflow/validator.ts:59:35`
  (version-independent; reproduces on 5.9.3/6.0.3/7.1.2; ESM build OK).
- Advisory peer warnings (eslint 10 vs plugins wanting ^9; core esbuild 0.24.2 vs
  vite 8 ^0.27; typescript 6.0.3 unmet by madge 8.0.0 ^5.4.4).

---

## 9. Risk Register Additions

| ID      | Risk                                         | Severity              | Mitigation                                                |
| ------- | -------------------------------------------- | --------------------- | --------------------------------------------------------- |
| R-TS7-1 | TS 7.1.2 native port lacks full API/tsserver | High (adopt-blocking) | Stay on 6.0.3; revisit §7 when API/LS/lint catch up       |
| R-TS7-2 | lint peer range `<6.1.0` excludes TS 7       | High (adopt-blocking) | 6.0.3 satisfies it; revisit when lint tooling supports 7  |
| R-TS7-3 | Bazel pinned 5.9.3 differs from pnpm 6.0.3   | Medium                | Bazel separately verified; align in Bazel migration phase |

---

## 10. Phase Outcome

**TypeScript 7.1.2 evaluated and NOT adopted** (native port: no full Compiler API,
no `tsserver`; breaks latest lint peer range). Repository pinned to **6.0.3** —
the latest fully-functional stable TypeScript (full API + `tsserver` + lint-compatible).
All verification gates green at 6.0.3. Bazel remains on its own pinned 5.9.3
(decoupled, separately verified; full Bazel alignment deferred to its phase).

**Phase 03 status: SUCCESS** (evaluation + decision + verification complete).
**Phase 04** (Bun build/tsup-esbuild replacement) is gated on Phase 03 SUCCESS and
may proceed.

---

## 11. Artifacts

- This report: `docs/migrations/bun-first/phase-03-typescript-7-migration.md`
- Readiness assessment (pre-Phase 03): `docs/migrations/bun-first/typescript-7-readiness.md`
- Dependency upgrade rationale: `docs/migrations/bun-first/dependency-upgrade-latest.md`
- Version source of truth: `pnpm-workspace.yaml` catalog (`typescript: 6.0.3`);
  root `package.json` (`typescript: catalog:`).
- Bazel toolchain: `MODULE.bazel` (`aspect_rules_ts 3.10.1`, TS `5.9.3`).
