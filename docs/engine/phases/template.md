# Formulation Engine — Phase [NN] — [Short title] ([YYYY-MM-DD])

**Status:** [COMPLETE / BLOCKED on <reason> / IN PROGRESS] (implementation +
tests + documentation).

## Objective

[One paragraph: what the phase implements, which upstream phases it consumes, and
what it must not do.]

## Scope and exclusions

- [In-scope species, nutrients, quantities, identities, and semantics.]
- [Explicit exclusions: no solver/objective/model work, no DM/unit conversion,
  no zero-filling, no changed upstream outputs, etc.]

## Implementation

- `calc/formulation/<phase>/types.ts` — [contracts, result unions, metadata.]
- `calc/formulation/<phase>/<module>.ts` — [public function(s), validation
  order, atomicity, failure semantics.]
- `calc/formulation/<phase>/index.ts` — [phase barrel exports.]
- `calc/formulation/index.ts` — [main barrel/subpath exports, if any.]
- `calc/formulation/errors.ts` / `validation/diagnostics.ts` — [new codes and
  blocking registration, or "reuses existing codes; no new codes."]
- Tests in `packages/core/test/formulation/<phase>/` — [file names and coverage
  themes; targeted count.]

## Behavior contracts

- [Canonical basis, units, quantity basis, and expression units.]
- [Identity/association rule (e.g. `selectedItemId`, never array position).]
- [Bound semantics, explicit zero handling, missing-data handling, and what is
  never zero-filled/defaulted.]
- [Ordering, determinism, purity/immutability, and frozen/cloned outputs.]
- [Atomic aggregate/result semantics; failure returns null collections + all
  diagnostics.]
- [IDs, metadata fields, and absence of solver/objective metadata.]

## Real-data evidence

[Real 500 kg `adult_average` example with feeds/status/weights; expected values
and units; integration through upstream phases; any negative/blocking case.
Label synthetic examples explicitly; never fabricate values.]

## Verification

- Targeted Phase [NN]: [X/Y] tests across [N] file(s) in
  `packages/core/test/formulation/<phase>/`.
- Full formulation suite at the time: [N/N] ([M] files). Current full suite:
  [N/N] ([M] files) after later phases.
- Typecheck: no `calc/formulation` errors; only pre-existing legacy missing-module
  errors remain (if applicable).
- Targeted formulation DTS build succeeds; no new build failure (if applicable).
- Prettier clean on new/changed files; `git diff --check` clean.
- Workflow audit PASS (0/0/0); `data:check`/`data:validate` PASS.
- Bazel `build //packages/core:vitest` / `test //packages/core:vitest` result
  (if applicable; note pre-existing legacy failures separately).

## Limitations

- [What is intentionally not implemented: global feasibility, optimality, solver
  execution, Phase 12, DM conversion, etc.]
- [API-surface notes, e.g. top-level barrel re-export follow-ups.]
- [Q7/D6 status and whether it blocks this phase.]

## Next phase

[What consumes this phase's output; whether the phase is COMPLETE or BLOCKED; any
explicit authorization required before the next phase.]

## Documentation gap reconciliation

[If this phase closes a previously reported documentation gap, name the reports
and state that no implementation changes are made. Otherwise state that the gap
does not apply.]
