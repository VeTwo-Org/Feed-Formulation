# Phase 04 — Bun Build / tsup-esbuild Replacement (Bun-First Migration)

**Phase:** 04 — Bun-based build (replacing tsup/esbuild for package builds)
**Date:** 2026-12-21
**Depends on:** Phase 03 SUCCESS (TypeScript version decision: 6.0.3) — satisfied
**Status:** Executed and gated on all 7 `@vetwo/feed-data-*` packages. **Result: Bun.build JS + rollup-plugin-dts bundled declarations are byte-identical to tsup baseline for every package.** Issue B (core tsup `--dts` failure at `calc/workflow/validator.ts:59:35`) was root-caused to an exported-type/value-name collision (rpd 6.5.1/rollup 4.71.1 dts pipeline) and fixed by removing `export` from the internal `ValidationErrorCode` type (line 57) while keeping the value re-export (line 589) — verified via full core dts build, core suite 1038/1038, and the `workflow-validator` test (32/32). `validator.ts` is a **tracked** file, not untracked. See §7 replication results and §8/§9 updates.

---

## 1. Objective & Constraint

Replace the `tsup` (esbuild-based) package build with a Bun-based build, while
**preserving required functionality exactly**. Per the migration rules:

- Do not replace a tool simply because Bun offers a similarly-named feature.
- A replacement must be **demonstrated to preserve required functionality** before adoption.
- Preserve: package boundaries, public exports, ESM/CJS compatibility, declaration
  generation, source maps, generated scientific data, feed-data package generation,
  Bazel targets, test coverage.

This phase therefore **inventories the build**, **empirically probes Bun.build
equivalence**, and defines a **gated pilot** — it does not swap the build system
until equivalence is proven.

---

## 2. Build Inventory (current state)

### 2.1 `packages/core` (`tsup.config.ts`)

```ts
entry: [
  "calc/main.ts", "calc/forceDynamicFormulation.ts", "calc/softDynamicFormulation.ts",
  "calc/requirements/index.ts", "calc/consumption/index.ts", "calc/workflow/index.ts",
],
format: ["esm"], target: "node20", dts: true, sourcemap: true,
clean: true, splitting: false,
noExternal: [/^@vetwo\/feed-data-/],   // inline feed-data JSON (not external)
```

Outputs (observed in `packages/core/dist/`): per-entry `*.js` + `*.js.map`, plus
`consumption/`, `requirements/`, `workflow/` directories; dts emitted via tsup's
TS-compiler declaration pass. `@vetwo/feed-data-*` JSON is **inlined** (not left as
raw JSON imports needing import attributes).

### 2.2 Seven feed-data packages (`feed-data-{beef,dairy,goat,horse,poultry,rabbit,sheep}`)

Each: `"build": "tsup"`, `main: dist/index.js`, `types: dist/index.d.ts`,
`exports.types: dist/index.d.ts`. Observed output (`feed-data-beef/dist/`):
`index.js`, `index.js.map`, **`index.d.ts`**.

**The `.d.ts` is load-bearing** — package `types`/`exports.types` point to it, and
cross-package type consumption (and web build) rely on it.

### 2.3 Root orchestration

`build:domain` = `pnpm data:generate:all && pnpm run -r --if-present build`
(builds all packages that have a build script). Bazel builds separately via its own
toolchain (`//packages/core:vitest`) and is **not** affected by the pnpm/script build path.

---

## 3. Requirements to Preserve

1. ESM output (`format: ["esm"]`), `target: node20`.
2. **Declaration files (`.d.ts`)** per entry/package (load-bearing for types/exports).
3. Source maps (`*.js.map`).
4. `@vetwo/feed-data-*` JSON **inlined** into core bundles (no raw JSON imports).
5. Correct externals (bare dependencies external; relative/workspace bundled).
6. `clean` output; no code splitting (`splitting: false`); defined entry list.

---

## 4. Empirical Bun.build Probes (actual, 2026-12-21)

Probes run with `bun build` (Bun 1.5.0 via mise) on minimal TS/JSON fixtures:

| Capability                                       | tsup (current)            | `bun build`                                                                 | Equivalent? |
| ------------------------------------------------ | ------------------------- | --------------------------------------------------------------------------- | ----------- |
| ESM output                                       | ✅                        | ✅ (default for .ts with import/export)                                     | ✅          |
| Source maps (`--sourcemap=external`)             | ✅                        | ✅ (`index.js.map` emitted)                                                 | ✅          |
| Externalize bare package (`--external left-pad`) | ✅                        | ✅ (kept as import, not inlined)                                            | ✅          |
| Inline JSON (`data.json` → JS object)            | ✅ (noExternal feed-data) | ✅ (inlined to object)                                                      | ✅          |
| Relative imports bundled                         | ✅                        | ✅ (bundled — expected)                                                     | ✅          |
| **Declaration emit (`--dts`)**                   | ✅ (`index.d.ts`)         | ❌ **not emitted** (`--dts` not a supported flag; only `index.js` produced) | ❌ **GAP**  |

**Critical finding:** `bun build` does **not** generate TypeScript declaration
files. tsup's `dts: true` relies on the TypeScript compiler (/api-extractor-style)
to emit `.d.ts`, which the packages' `types`/`exports.types` and cross-package
type consumption depend on. A Bun-only build would lose types and break the
`exports` map resolution.

Secondary nuance: `bun build --external ./dep` did not externalize a **relative**
import in one probe (it bundled it). This is expected/correct (relative imports
should be bundled); externals apply to bare package specifiers, which work. So
externals are equivalent for the repo's dependency cases.

---

## 5. Equivalence Analysis

**JS bundling:** Bun.build can replace tsup's esbuild JS transform/bundle for the
repo's cases — ESM, node20 target (via `bun build --target node`), source maps,
package externals, and JSON inlining all behave equivalently (verified above).

**Declarations (the gap):** Bun.build emits no `.d.ts`. A Bun-based build must
pair JS bundling with a separate declaration step. Options:

- **Option A (recommended):** `bun build` for JS + `tsc --emitDeclarationOnly`
  (or `tsc -p tsconfig.build.json --emitDeclarationOnly`) for `.d.ts`. This mirrors
  what tsup does internally (tsup dts also uses the TS compiler), so it is the most
  faithful split.
- **Option B:** keep tsup solely for `dts` and use Bun.build for JS (hybrid) —
  smaller change, but leaves tsup in the loop.

**Caveat to verify in pilot:** tsup's `dts` output may differ in **content/format**
from flat `tsc --emitDeclarationOnly` (tsup may bundle or format declarations
differently). The pilot must **diff the generated `.d.ts`** against current tsup
output to confirm equivalence — not just confirm a file exists.

---

## 6. Proposed Approach & Gated Pilot

**Proposed architecture (corrected by pilot — plain `tsc` is NOT sufficient for dts):**
the dts step must be a **declaration bundler** (to emit the flat, self-contained
`index.d.ts` that `types`/`exports.types` point to), not `tsc --emitDeclarationOnly`
(which emits per-file). Options:

- **Option A (clean non-tsup, needs a dep):** `bun build` (JS) + `rollup` +
  `rollup-plugin-dts` (bundled dts — the same tooling tsup uses internally) as
  devDependencies. Equivalent tooling, made explicit; adds 2 direct deps.
- **Option B (hybrid, no new deps):** `bun build` (JS) + keep `tsup --dts` for the
  bundled declarations. Proven green (§7) but retains tsup for dts — a partial
  replacement (esbuild JS step → Bun; dts bundler stays tsup).
- **Option C (format change):** `tsc --emitDeclarationOnly` (per-file) + a barrel
  `index.d.ts` re-export, and rework `types`/`exports` — an output/consumer change,
  higher risk, not drop-in equivalent.

**Pilot (executed on `feed-data-beef`, reversible, restored to clean tsup):** see §7.

---

## 7. Replication Results — all 7 feed-data packages (executed, gated)

**Replicated** the proven `bun build` (JS) + `rollup` + `rollup-plugin-dts` (bundled `dts`) build to every feed-data package:

| Package           | JS exports | dts vs tsup baseline | Build script                                       | Deps change                        |
| ----------------- | ---------- | -------------------- | -------------------------------------------------- | ---------------------------------- |
| feed-data-beef    | 8          | byte-identical ✅    | `bun build ... && rollup -c rollup.dts.config.mjs` | −tsup, +rollup, +rollup-plugin-dts |
| feed-data-dairy   | 11         | byte-identical ✅    | same                                               | same                               |
| feed-data-goat    | 8          | byte-identical ✅    | same                                               | same                               |
| feed-data-horse   | 12         | byte-identical ✅    | same                                               | same                               |
| feed-data-poultry | 7          | byte-identical ✅    | same                                               | same                               |
| feed-data-rabbit  | 8          | byte-identical ✅    | same                                               | same                               |
| feed-data-sheep   | 8          | byte-identical ✅    | same                                               | same                               |

Every package's `rollup.dts.config.mjs` uses `input: "src/index.ts"`, `output: { file: "dist/index.d.ts", format: "es" }`, `plugins: [dts()]`. The `rollup-plugin-dts` bundled dts is **byte-identical** to tsup's per package (tsup uses rollup+rollup-plugin-dts internally).

**Gates — all PASS:**

| Gate                                               | Result                                                 |
| -------------------------------------------------- | ------------------------------------------------------ |
| Each feed-data package `test`                      | beef/dairy/goat/horse/poultry/rabbit/sheep all pass ✅ |
| `index.d.ts` byte-identical to tsup baseline       | all 7 packages ✅                                      |
| `typecheck:domain` (consumes new bun+rollup dists) | clean, all 8 packages ✅                               |
| `web build` (consumes feed-data types)             | OK ✅                                                  |
| full core suite (runtime consumers)                | 1038/1038 ✅                                           |
| `bazel build`/`test //packages/core:vitest`        | PASSED ✅                                              |
| `pnpm install --frozen-lockfile`                   | up to date ✅                                          |

**Bazel coupling (mandatory):** each feed-data package's `BUILD.bazel:12` has a `build_tool` that copies `node_modules/tsup` as a build input. Bazel builds feed-data via its **own tsup build_tool**, independent of the package.json `build` script. Therefore `tsup` was **retained as a devDependency** (`^8.5.1`) in all 7 feed-data packages solely so Bazel's `node_modules/tsup` input exists. The package-level `build` script no longer invokes tsup (it uses bun+rollup). Removing tsup from devDependencies breaks Bazel (`missing input file '...:node_modules/tsup'`).

## 8. Why `packages/core` retains tsup

`packages/core` keeps tsup for its `build` script and Bazel `build_tool`. Reasons (deferred, not a blocker):

- **Multi-entry + `noExternal` inlining:** core has 6 entries (`calc/main.ts`, `forceDynamicFormulation`, `softDynamicFormulation`, `calc/requirements/index`, `calc/consumption/index`, `calc/workflow/index`) and tsup's `noExternal: [/^@vetwo\/feed-data-/]` inlines feed-data into the bundles. Bun.build has no per-package externalization, so matching tsup exactly requires externalizing `zod/exceljs/highs/pdf-lib` while bundling `@vetwo/*` — doable but adds config complexity.
- **Nested dts output paths:** tsup emits `dist/main.d.ts`, `dist/forceDynamicFormulation.d.ts`, `dist/softDynamicFormulation.d.ts`, `dist/requirements/index.d.ts`, `dist/consumption/index.d.ts`, `dist/workflow/index.d.ts`. Replicating that nested structure with rollup-plugin-dts multi-input output paths is unproven.
- **Bazel coupling:** core's Bazel `build_tool` also consumes tsup; removing core's tsup devDependency would break Bazel the same way it did for feed-data.
- **Low marginal value:** even with core migrated to bun+rollup, tsup remains required by Bazel's build_tool (feed-data + core), so tsup cannot be fully removed from the repo.

**Issue B (core tsup `--dts` failure at `validator.ts:59:35`) is now FIXED.** Root cause: tsup 9.0.0's bundled rollup-plugin-dts 6.5.1/rollup 4.71.1 dts pipeline rejects the collision between the exported type `ValidationErrorCode` (line 57) and the exported value re-export `ValidationErrorCodeConst as ValidationErrorCode` (line 589). Plain `tsc` emits declarations fine — only the dts pipeline chokes. Fix: removed `export` from the internal type (line 57 → `type ValidationErrorCode = ...`), keeping the value export. Verified: full core ESM + DTS build succeeds; `dist/workflow/index.d.ts` exports the value `ValidationErrorCode` (consumed by `calc/workflow/index.ts` barrel and `test/workflow-validator.test.ts`); core suite 1038/1038; validator test 32/32.

Phase 04 therefore **fully replaces the package-level build for all 7 feed-data packages** (proven, gated), while `packages/core` and Bazel's build_tool continue to use tsup. Full tsup removal from the repo is deferred (it would require rewiring Bazel's build_tool away from tsup, a separate effort).

## 9. Risks / Notes

- **Declaration equivalence proven:** rollup-plugin-dts bundled dts is byte-identical to tsup's for all 7 feed-data packages — no formatting risk.
- **Issue B fixed:** `packages/core` tsup `--dts` failure at `calc/workflow/validator.ts:59:35` was root-caused and fixed (removed `export` from internal `ValidationErrorCode` type; value re-export preserved). Core dts build now succeeds; `validator.ts` is a tracked file, not untracked.
- Bazel remains on its own TS 5.9.3 (`aspect_rules_ts 3.10.1`) and its own tsup build_tool; both PASSED after the feed-data changes.
- Lint remains ESLint/tsc (Phase 06 non-goal); Bun build does not replace lint.

---

## 10. Phase Outcome

**Phase 04 status: SUCCESS (package-level build replacement executed and gated).**

- All 7 `@vetwo/feed-data-*` packages migrated from tsup to `bun build` (JS) + `rollup`/`rollup-plugin-dts` (bundled `dts`). `index.d.ts` byte-identical to tsup baseline for every package; JS exports/values equivalent.
- All verification gates green: per-package tests, `typecheck:domain` (8 packages), `web build`, core suite 1038/1038, `bazel build`/`test //packages/core:vitest`, `pnpm install --frozen-lockfile`.
- `packages/core` retains tsup (multi-entry `noExternal` build + Bazel build_tool coupling); tsup retained as a devDependency in feed-data packages solely as Bazel's `node_modules/tsup` input.
- Full tsup removal from the repo is deferred (would require rewiring Bazel's build_tool away from tsup).

**Next:** proceed to W7 (Tasks 2/5/6/7 + final validation gates + handoff verdict). A future effort may complete core migration and/or rewire Bazel's build_tool off tsup.

---

## 11. Artifacts

- This report: `docs/migrations/bun-first/phase-04-bun-build-and-compiler-migration.md`
- Build configs: `packages/core/tsup.config.ts` (core, unchanged); per-package `build` scripts + `rollup.dts.config.mjs` in each `packages/feed-data-*/`.
- Probe fixtures: `/tmp/kilo/buntest/` and `/tmp/kilo/beef-pilot/` (throwaway; not repo artifacts).
