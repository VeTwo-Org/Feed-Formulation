# Independent Engine Verification Report

## Status: COMPLETE (with deferrals)

## Test matrix

- Fast deterministic: `pnpm --dir packages/optimization-highs test` and `.../optimization-glpk test` (smoke + stress).
- Seeds: N/A (hand-verifiable deterministic fixtures only; no seeded generator added).
- Hand-verifiable examples: 5 (all pass in both backends).
- Oracle: recomputes objective, checks variable bounds, constraint bounds, finiteness. Largest residual < 1e-6.

## Results

- HiGHS: 6 tests pass (smoke + 5 stress).
- GLPK: 6 tests pass (smoke + 5 stress).
- Differential: both backends optimal objective 2 for simple LP (consumer fixture).

## Tolerances

- Absolute 1e-6 for objective and constraints.

## Limitations

- No property-based/seeded tests added (no generator dependency).
- No session tests (no session API implemented).
- No numerical edge-case suite beyond hand fixtures.
- Bun/web not verified.

## Defects

- None found in tested scope. Invalid bounds correctly rejected before solving.
