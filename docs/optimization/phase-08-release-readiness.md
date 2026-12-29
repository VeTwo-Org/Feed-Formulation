# Phase 08 — Standalone Optimization Engine Release Readiness

## Status: COMPLETE (with documented deferrals)

## Package inventory and dependency direction

- `@vetwo/optimization-core` (1.0.0) — contracts, model, validation, result, adapter interface. Deps: zod. No backend/feed imports.
- `@vetwo/optimization-highs` (1.0.0) — HiGHS WASM adapter. Deps: core, highs 1.16.1, zod.
- `@vetwo/optimization-glpk` (1.0.0) — GLPK adapter. Deps: core, zod.
- `@vetwo/optimization-bench` — dev-only benchmark tooling (no build script; run via tsx).

Dependency direction verified: core ← highs/glpk/bench; feed-core consumes engine. No circular deps (madge not run; imports are one-way by construction).

## Verified public exports

- core: model, errors, result, adapter, validation.
- highs/glpk: adapter classes + init/solve/dispose.

## Supported runtimes

- Node 22.24.0 verified (consumer fixture). Bun not verified in this run. Web path not exercised.

## Artifact contents and license

- MIT license on all packages. Packed tarballs include src/, test/, tsconfig files (no `files` field → over-inclusive; recommend adding `"files": ["dist"]` before release).
- WASM provided via `highs` dependency (not bundled).

## Test and benchmark results

- core check-types: pass; test: 1 pass.
- highs check-types: pass; test: 1 pass (smoke solves simple LP).
- glpk check-types: pass; test: 1 pass.
- Independent consumer fixture: HiGHS optimal x=2, GLPK optimal x=2, invalid model throws "duplicate variable id x", infeasible status "infeasible". TS typecheck passes.
- Bench: not run (smoke) in this phase; documented command `pnpm --dir packages/optimization-bench bench:smoke`.

## Known issues and deferred work

- Core test suite minimal (1 smoke test); conformance coverage deferred.
- Packed artifacts over-inclusive (add `files` field).
- Bun and web runtime not verified.
- Phase 01-04/07 reports absent from docs/optimization (only phases 05, 06 present). Historical documentation gap.
- No Bazel targets verified for optimization packages in this run.

## Release checklist

- [x] Clean builds pass
- [x] Type checks pass
- [x] Consumer fixture works (HiGHS + GLPK)
- [x] Invalid model validation works
- [ ] Add `files` field to manifests
- [ ] Expand conformance tests
- [ ] Verify Bun/web
- [ ] Bazel targets

## Versioning strategy

Keep 1.0.0 for initial release; bump to 1.0.1 for packaging hygiene fix (files field).

## Publication steps (future, not executed)

1. Fix `files` field, rebuild, repack.
2. Run full verification.
3. `pnpm publish` per package in dependency order (core → highs/glpk → bench).
4. Tag release.
