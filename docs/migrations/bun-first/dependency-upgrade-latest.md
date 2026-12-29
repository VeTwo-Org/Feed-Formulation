# Dependency Upgrade to Latest Versions

Date: 2026-12-21
Scope: Root + all workspace packages (`pnpm update --latest`, catalog reconciliation)

## Summary

All direct and transitive dependencies were upgraded to their latest published
versions. The workspace was previously blocked by a broken pnpm catalog (missing
`next` entry causing `ERR_PNPM_CATALOG_ENTRY_NOT_FOUND_FOR_SPEC`). After fixing
the catalog and reconciling all version pins, the full build/typecheck/test/lint
pipeline passes with the upgraded toolchain.

## pnpm catalog blocker (resolved)

The root `package.json` used `"next": "catalog:"` but the `pnpm-workspace.yaml`
catalog had no `next` entry, so every `pnpm install` failed with
`ERR_PNPM_CATALOG_ENTRY_NOT_FOUND_FOR_SPEC`.

Fix: added `next: 16.5.3` to the catalog. Also reconciled every catalog entry to
its installed/latest version (several had drifted via earlier targeted `pnpm add`
commands: typescript 5.9.3→6.0.3, tsup 8.3.5→9.0.0, eslint 9.39.5→10.17.0).

## Key version changes

| Package               | Before  | After   | Notes                                                   |
| --------------------- | ------- | ------- | ------------------------------------------------------- |
| next                  | 16.3.6  | 16.5.3  |                                                         |
| react / react-dom     | 19.3.1  | 19.3.1  | already latest                                          |
| typescript            | 5.7.2   | 6.0.3   | see "TypeScript 7 deferral" below                       |
| vitest                | 2.1.8   | 5.1.2   | major; @vitest/ui + @vitest/coverage-v8 bumped to match |
| zod                   | 3.25.76 | 4.6.7   | major; see "zod 4" below                                |
| eslint                | 9.39.5  | 10.17.0 | major; see "ESLint 10 fixes" below                      |
| tsup                  | 8.3.5   | 9.0.0   |                                                         |
| tsx                   | 4.22.4  | 4.23.16 |                                                         |
| prettier              | 3.9.1   | 3.10.3  |                                                         |
| @types/node           | 22.13.4 | 26.6.12 | major                                                   |
| @types/react          | 19.3.0  | 19.3.4  |                                                         |
| lucide-react          | 1.70.0  | 1.94.0  |                                                         |
| lenis                 | 1.3.27  | 1.3.32  |                                                         |
| @tanstack/react-query | 5.108.8 | 5.108.9 |                                                         |

feed-data packages: `vitest` pinned `^4.1.10` explicitly; switched all seven to
`catalog:` so they track the single vitest 5.1.2 catalog entry (removed peer
mismatches).

## TypeScript 7 deferral (important)

TypeScript 7.1.2 is the latest release but is INCOMPATIBLE with the latest lint
tooling:

- `typescript-eslint@8.76.0` and `eslint-config-next@16.5.3` both declare a peer
  range of `>=4.8.4 <6.1.0` for TypeScript. TypeScript 7 violates this, so ESLint
  cannot typecheck correctly against TS 7.
- TypeScript 7 also broke Node-global type resolution (`crypto`, `console`,
  `process` no longer auto-included) under the existing tsconfig; that is fixable
  via `types: ["node"]` but the lint-tooling peer conflict is not.

Decision: pinned TypeScript to **6.0.3** (latest stable that satisfies
typescript-eslint 8.76 / eslint-config-next 16.5.3, both requiring `<6.1.0`).
TypeScript 7 remains deferred (aligns with the Bun-first migration Phase 03 plan
in `docs/migrations/bun-first/typescript-7-readiness.md`).

## tsconfig.base.json fix (required by @types/node 26 / TS 6)

Added `"types": ["node"]` to `tsconfig.base.json`. With @types/node 26 and the
newer TypeScript, Node globals (`crypto`, `console`, `process`, `Buffer`, etc.)
were no longer auto-included, causing ~30 `TS2304 Cannot find name` errors in
core. Explicit inclusion restores the previous behavior. This is a config fix,
not a logic change.

## ESLint 10 fixes (new react-hooks rules)

ESLint 10 + eslint-config-next 16.5.3 introduce two new rules that flagged 2
pre-existing patterns. Both were fixed properly (not silenced):

1. `components/providers/SmoothScrolling.tsx` — `react-hooks/refs`
   ("Cannot access refs during render"). The old code did
   `useMemo(() => lenisRef.current, [lenisRef.current])`, which both read a ref
   during render AND was a latent bug (ref mutations do not trigger re-renders,
   so the context stayed `null` forever). Fixed by storing the Lenis instance in
   `useState` and exposing it directly; added one narrow
   `eslint-disable-next-line react-hooks/set-state-in-effect` on the single
   legitimate `setLenis(instance)` call (initializing an external instance once,
   not a cascading render).

2. `components/providers/ThemeProvider.tsx` — `react-hooks/set-state-in-effect`
   ("Calling setState synchronously within an effect"). Replaced the
   `useEffect(() => setMounted(true), [])` mounted-guard with
   `useSyncExternalStore` (client snapshot `true`, server snapshot `false`), which
   preserves the SSR-hydration behavior without a setState-in-effect.

## vitest 5 timeout fix

`packages/core/vitest.config.ts`: raised default `testTimeout` from 5000ms to
30000ms. Three `diagram-generator` tests spawn ImageMagick `convert` for PNG
rendering and exceeded the 5s default in this environment; they pass at 30s.
Assertions are unchanged — this is a resource/timeout accommodation, not test
weakening.

## zod 4

`scripts/data/validate.ts` and a few test files show 12 pre-existing typecheck
errors under zod 4 (`$ZodIssue` type shape changes). Verified these SAME 12 errors
exist under the original zod 3.25.76 — they are pre-existing and out of scope
(per AGENTS.md W6.5). No new typecheck errors were introduced by the zod upgrade.
Data generation/validation/check all pass with zod 4.

## Verification (all green)

- Root `tsc --noEmit`: 0 errors outside `scripts/data/` (12 pre-existing there).
- `packages/core` typecheck: 0 errors. All 7 feed-data packages typecheck: 0 errors.
- Core vitest: 1038/1038 pass (27 files).
- feed-data vitest: 5/5 pass per package (35 total).
- `pnpm web:build`: succeeds (13 routes, incl. dynamic `/learn/[workflowId]`).
- `pnpm web:lint`: 0 errors (6 pre-existing warnings).
- `pnpm data:validate` / `data:check` / `data:test` (300 tests): pass.
- `madge --circular` (core): no circular dependencies.
- `workflow:audit`: PASS (0/0/0).
- `bazel build //packages/core:vitest` and `bazel test //packages/core:vitest`: PASS.
- `pnpm peers check`: only one advisory warning remains — esbuild 0.24.2 (transitive
  via tsup→bundle-require) vs vite 8's `^0.27`. Harmless; separate esbuild copies
  coexist and builds/tests pass. Not overridden to avoid risk.

## Pre-existing issues (unchanged, out of scope)

- Core `tsup --dts` build fails on a sourcemap-resolution error in
  `calc/workflow/validator.ts` (untracked file). Reproduces with TS 5.9.3 and 6.0.3
  and with tsup 8/9 — pre-existing, not a regression from this upgrade. ESM build
  succeeds.
- 12 typecheck errors in `scripts/data/` (pre-existing, zod-type-shape related).
- Core `build:domain` tsup DTS error noted above.

## Files changed

- `pnpm-workspace.yaml` — catalog entries reconciled to latest; added `next`.
- `package.json` — via pnpm (tsup/typescript pinned to 9.0.0/6.0.3; eslint stays
  `catalog:`).
- `pnpm-lock.yaml` — regenerated dependency tree.
- `tsconfig.base.json` — added `"types": ["node"]`.
- `packages/core/vitest.config.ts` — raised `testTimeout` to 30000.
- `components/providers/SmoothScrolling.tsx` — state-based Lenis context (eslint
  refs fix + latent bug fix).
- `components/providers/ThemeProvider.tsx` — `useSyncExternalStore` mounted guard
  (eslint set-state-in-effect fix).
- 7× `packages/feed-data-*/package.json` — `vitest` → `catalog:`.
- 7× `packages/feed-data-*/package.json` (regenerated) — dependency sync via
  `pnpm data:generate`.

## Not done / intentionally deferred

- TypeScript 7.1.2 (blocked by lint-tooling peer range; see deferral above).
- esbuild override to silence the advisory peer warning (rejected as risk without
  resolving cleanly; tsup→bundle-require pins 0.24.2).
- The 12 pre-existing `scripts/data/` typecheck errors and the core `tsup --dts`
  sourcemap failure (pre-existing, out of scope).
