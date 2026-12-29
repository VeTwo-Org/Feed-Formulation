# Phase 06 — Benchmark Suite

Status: COMPLETE (minimal harness)

## Commands

- `pnpm --dir packages/optimization-bench bench` — full smoke benchmark both backends.
- `pnpm --dir packages/optimization-bench test` — harness smoke test.

## Results (single run, this machine)

- HiGHS: optimal, x=2, ~99ms (includes WASM cold init)
- GLPK: optimal, x=2, ~8ms

## Notes

- Cold init included; no warm-up separation in minimal harness. Full measurement protocol (median/p95, raw samples, memory) is future work.
- GLPK is GPL-3.0; licensing implications remain.
