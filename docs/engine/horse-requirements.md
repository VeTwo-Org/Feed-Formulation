# Formulation Engine — Horse Requirements and Daily Feed Intake (Phase 03)

## 1. Phase responsibility

Phase 03 integrates the new, independent Feed Formulation Engine with the
authoritative horse domain APIs:

```text
resolveAnimalStatus() -> nutrientRequirement() -> dailyFeedIntake() -> HorseRequirementSnapshot
```

The adapter preserves CP/DE requirement semantics, original values/units/bases,
DFI lower/upper bounds and their basis, provenance, and structured diagnostics.
It does **not** implement normalization, LP constraints, the objective, or
solver logic.

**Species:** horse only. **Nutrients:** CP and DE. **Intake:** DFI lower/upper.

## 2. Integration flow

1. **Input:** a pre-resolved horse status (`AnimalStatusResultSuccess`) plus
   `weightKg`, or a raw horse status input for the one-shot wrapper.
2. **Status handling:** the default path consumes the already-resolved
   `statusId` and never calls `resolveAnimalStatus()` again. The raw wrapper
   (`adaptHorseRequirementsFromStatusInput`) resolves status **once** and
   delegates to the same adapter.
3. **CP/DE:** calls `nutrientRequirement({ species: "horse", status, weightKg })`
   and selects the exact `cp`/`de` entries (documented rule: exact key; otherwise
   a unique identity match with a non-blocking note; multiple identity matches
   are ambiguous; none is a missing-requirement diagnostic).
4. **DFI:** calls `dailyFeedIntake({ species: "horse", status, weightKg })` and
   preserves the `%` consumption range and the `kg/day` as-fed bounds.
5. **Result:** assembles a discriminated `HorseRequirementsAdapterResult`:
   `complete`, `partial`, or `failed`, with a `HorseRequirementSnapshot`,
   observations, and structured `FormulationErrorEntry[]` diagnostics.

The adapter is dependency-injected (`provider`, `nutrientRequirementFn`,
`dailyFeedIntakeFn`, `traceContext`) so upstream behavior can be replaced in
tests without changing the adapter logic.

## 3. Public API

```text
adaptHorseRequirements(
  input: { statusResult: AnimalStatusResultSuccess; weightKg: number },
  options?: HorseRequirementsAdapterOptions,
): HorseRequirementsAdapterResult

adaptHorseRequirementsFromStatusInput(
  input: HorseStatusInput,
  options?: HorseRequirementsAdapterOptions,
): HorseRequirementsAdapterResult
```

Options: `provider`, `nutrientRequirementFn`, `dailyFeedIntakeFn`,
`traceContext`, and `syntheticSemanticsOverride` (test-only target/range/maximum
fixtures; real integrations must omit it).

Pure helpers: `adaptRequirements`, `adaptRequirementEntry`, `adaptDfi`,
`selectRequirement`, `classifyRequirement`, `validateDfiBounds`.

Result states:

- `complete`: CP, DE, and both DFI bounds obtained and valid; usable for
  formulation.
- `partial`: at least one observation preserved, but a blocking diagnostic
  exists; explicitly not usable.
- `failed`: no usable observations; no snapshot (the horse reference is present
  when the weight/status are known).

`HorseRequirementSnapshot` keeps the Phase 01 fields (`horse`, `cp`, `de`,
`dfiLower`, `dfiUpper`, `source`) and adds optional `state`, `diagnostics`, and
`observations`. CP/DE/DFI bounds are `Requirement<number>` when available and
the explicit `Missing` sentinel otherwise; missing data is never replaced with
zero.

## 4. Contracts

### 4.1 `RequirementObservation`

| Field                            | Meaning                                                                     |
| -------------------------------- | --------------------------------------------------------------------------- |
| `nutrientKey`                    | `cp` or `de`.                                                               |
| `semantics`                      | `minimum`/`maximum`/`range`/`target`, or `unresolved` (never usable).       |
| `value` / `unit`                 | Original daily total (e.g. `630`, `g/day`).                                 |
| `reportedValue` / `reportedUnit` | Resolver-reported value/unit (may be normalized, e.g. `0.63`/`kg`).         |
| `sourceValue` / `sourceUnit`     | Source value/unit before reporting normalization (e.g. `630`/`g`).          |
| `normalization`                  | Human-readable provenance/normalization explanation.                        |
| `basis`                          | Optional reporting basis (`asFed`/`DM`); undefined in real data.            |
| `timeBasis`                      | `dailyTotal` or `unknown` (never silently assumed).                         |
| `semanticEvidence`               | Why the semantics were chosen (Q2 for real data; synthetic override label). |
| `identity`                       | Resolver `NutrientKey` when available.                                      |
| `source`                         | Provenance to the upstream call/source file.                                |
| `diagnostics`                    | Observation-level diagnostics.                                              |

### 4.2 `DfiObservation`

| Field                     | Meaning                                      |
| ------------------------- | -------------------------------------------- |
| `consumptionRange`        | Original `%` body-weight range, unconverted. |
| `dailyFeedIntake`         | `kg/day` as-fed bounds.                      |
| `basis` / `basisEvidence` | `asFed` with Q1 evidence (no DM conversion). |
| `statusId` / `weightKg`   | Resolved context used.                       |
| `diagnostics`             | Observation-level diagnostics.               |

### 4.3 Result and snapshot

`HorseRequirementsAdapterResult` is discriminated on `state`:

- `complete`/`partial` always include `horse` and `snapshot`; `failed` includes
  `horse?` and optional `snapshot?`.
- The snapshot includes `state`, `diagnostics`, and `observations` when built by
  the adapter.

## 5. Resolved-status handling

- The adapter does not resolve status itself in the default path.
- The raw wrapper accepts horse status fields (`ageInMonths`/`age`,
  `productionCategory`, `workIntensity`, `maintenanceLevel`, `sex`,
  `breedingStatus`, `pregnantMonth`, `lactatingMonth`, etc.) plus
  `species: "horse"`, `season`, and `weightKg`, resolves once, and delegates.
- Status failures produce `UPSTREAM_STATUS_FAILURE`; no status is guessed and no
  snapshot is produced.
- The shared engine enforces the 4-month minimum; below-4-month inputs fail
  before the horse resolver.

## 6. CP/DE extraction and semantics

- Real horse CP/DE are single daily totals with **minimum** semantics (Q2).
- CP: source `g`/`g` → snapshot daily total `g/day`; reported `kg` is preserved
  separately. DE: source `Mcal/day` → snapshot daily total `Mcal/day`; reported
  `Mcal/kg` (concentration) is preserved separately and never used as the daily
  total.
- Selection rule: exact `cp`/`de` key wins; otherwise a unique identity match is
  used with a `NON_CANONICAL_REQUIREMENT_KEY` warning; multiple identity matches
  are `AMBIGUOUS_REQUIREMENT_SELECTION`; none is
  `MISSING_CP_REQUIREMENT`/`MISSING_DE_REQUIREMENT`.
- Concentration source units are rejected (`INCOMPATIBLE_UNIT_CONVERSION`);
  non-finite/negative daily totals are rejected
  (`NON_FINITE_NUMERIC_VALUE`); missing source and a non-daily reported unit
  yield `UNRESOLVED_MEASUREMENT_BASIS`.
- `target`/`range`/`maximum` are supported only via the explicit
  `syntheticSemanticsOverride` (test-only). Unknown strings resolve to
  `unresolved` and are rejected with `UNKNOWN_REQUIREMENT_SEMANTICS`.
- Other protein fields (e.g. `lys`) are not mapped to CP.

## 7. DFI bounds

- `consumptionRange` (`%`) is preserved unconverted; `dailyFeedIntake`
  (`kg/day`) is as-fed per Q1.
- `basis: "asFed"` with `basisEvidence` citing Q1 and the absence of DM
  conversion.
- Equal bounds are allowed. Zero is preserved as a valid bound (not missing),
  though it is not physiologically validated without evidence.
- Reversed, negative, or non-finite bounds produce
  `DFI_LOWER_GT_UPPER`, `NEGATIVE_QUANTITY_OR_ANALYSIS`, or
  `NON_FINITE_NUMERIC_VALUE` and no DFI observation. The real API returns both
  bounds or throws; missing bounds are represented by upstream failure
  diagnostics, never zero-filling.
- No rounding, clamping, DM conversion, or independent percentage-to-mass
  formula. Upstream throws are mapped with the original code/message preserved.

## 8. Errors and partial results

Diagnostics are `FormulationErrorEntry[]` with stable codes, severity, field
paths, animal/feed context, `blocksProgression`, and source metadata. New codes
include `AMBIGUOUS_REQUIREMENT_SELECTION`, `NON_CANONICAL_REQUIREMENT_KEY`,
`UNKNOWN_REQUIREMENT_SEMANTICS`, `INVALID_REQUIREMENT_VALUE`,
`UNSUPPORTED_HORSE_SCENARIO`, `UNRESOLVED_MEASUREMENT_BASIS`,
`UPSTREAM_DOMAIN_FAILURE`, and `UPSTREAM_STATUS_FAILURE`.

- Missing CP/DE or a DFI bound yields `partial` (or `failed` if nothing usable)
  with a specific diagnostic; no zero/default fill.
- Partial results preserve successful observations but are not usable; Phase 04
  must treat `partial`/`failed` as not usable and carry all diagnostics.
- Unsupported nutrient/scenario, unknown unit/basis/semantics, non-finite/
  negative values, reversed DFI bounds, single-target DFI (not produced by the
  real API), and upstream failures each produce distinct diagnostics.

## 9. Non-goals

- No feed selection/classification changes; no full request assembly; no feed
  nutrient normalization; no as-fed→DM conversion; no LP variables/constraints/
  objective; no solver adapter/execution; no solution reconstruction; no
  presentation tables; no other species; no new scientific standards; no legacy
  formulation code.
- No canonical W2/W4 workflow/educational changes; no diagram/PDF/educational
  regeneration unless a workflow/educational definition changes.

## 10. Real-API examples

500 kg, `adult_average` (summer, 60 months, female, maintained/average):

```text
CP:  snapshot 630 g/day (minimum)
     reported 0.63 kg, source 630 g
DE:  snapshot 16.7 Mcal/day (minimum)
     reported 0.0334 Mcal/kg, source 16.7 Mcal/day
DFI: consumption 1.5–2 % body weight
     daily 7.5–10 kg/day as-fed
Result: complete, no diagnostics.
```

Additional verified matrix values (see
`horse-requirements-source-mapping.md`): `adult_high` 500 kg → 720 g/day,
18.2 Mcal/day, 1.75–2.25 % → 8.75–11.25 kg/day; `working_heavy` 500 kg →
862 g/day, 26.6 Mcal/day, 2–3 % → 10–15 kg/day; `growing_12m` 500 kg →
846 g/day, 18.8 Mcal/day, 2–3 % → 10–15 kg/day. The adapter preserves exact
upstream values (including floating-point artifacts such as 400 kg
`adult_high` DFI lower `7.000000000000001`) without rounding.

## 11. Phase 04 handoff

Phase 04 can assemble a formulation request by consuming:

- Phase 02 classified feed records → stable `FeedReference`s and CP/DE/DM
  analyses (no reclassification/name inference).
- Phase 03 snapshot → `HorseReference` (species/status/weight), CP/DE minimum
  daily totals with original and normalized values/units/bases/provenance, DFI
  lower/upper as-fed percent and kg/day bounds, diagnostics, and result state.
- Explicit Phase 04 decisions: quantity basis (as-fed vs DM), how
  minimum/target/range/maximum constraints are encoded, and whether normalized
  values are used; do not infer these in Phase 03.
- Carry all diagnostics; treat `partial`/`failed` as not usable; do not replace
  missing values with zero; do not convert DFI to DM or CP/DE to concentrations;
  do not build the LP or call a solver.

Phase 04 is now COMPLETE: `assembleFormulationRequest()` consumes these exact
supplies, adds a caller-supplied identity and explicit-only settings, validates
only structural identity/selection/source-identity/duplicate/completeness rules,
clones/freeze the result without zero-filling or converting units/bases, and
returns either a frozen `FormulationRequest` or `ok: false` with all diagnostics.
It does not interpret `objectivePolicy`, normalize units/bases, or solve. Phase 05
owns cross-field/feasibility validation; Phase 06 owns unit/basis normalization.
