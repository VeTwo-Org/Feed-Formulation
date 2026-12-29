# Phase 05 — GLPK Backend

Status: COMPLETE (with licensing note)

## GLPK version & license

- Package: glpk.js@5.0.0, license GPL-3.0. Redistribution implications for paid/education editions must be reviewed; HiGHS remains default.

## Package

- `@vetwo/optimization-glpk` implements `SolverAdapter` (id "glpk", version 5.0.0, capabilities lp+mip).
- Constants resolved at runtime from the GLPK instance (values differ from naive assumptions; GLP_FR=1, GLP_LO=2, GLP_UP=3, GLP_DB=4, GLP_FX=5, GLP_OPT=5).
- Lazy singleton init; mutex for concurrency; init failures separated from math results via status normalization.

## Verification

- `pnpm --dir packages/optimization-glpk check-types` PASS
- `pnpm --dir packages/optimization-glpk build` PASS
- `pnpm --dir packages/optimization-glpk test` PASS (smoke LP solves to optimal)
- HiGHS remains default; no feed formulation changes.
