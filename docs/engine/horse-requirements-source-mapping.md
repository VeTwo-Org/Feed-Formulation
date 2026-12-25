# Formulation Engine — Horse Requirements / DFI Source Mapping (Phase 03)

This document records the actual upstream APIs and fields used by
`packages/core/calc/formulation/horseRequirements.ts`, the CP/DE source-unit
nuance, the DFI percent/kg/day mapping, units/bases, semantics evidence, and
unresolved limitations. It is an audit document: it does not invent values or
formulas.

## 1. Upstream entry points

### 1.1 `resolveAnimalStatus()`

- Signature: `resolveAnimalStatus(input: unknown, traceContext?: TraceContext): AnimalStatusResult`.
- Input (horse): `species: "horse"`, `season`, `weightKg`, `ageInMonths` (or
  `age`, normalized), plus optional species fields (`sex`,
  `productionCategory`, `workIntensity`, `maintenanceLevel`, `breedingStatus`,
  `pregnantMonth`, `lactatingMonth`, etc.).
- Success: `{ success: true, species, statusId, statusDefinition, parametersUsed,
metadata? }`. It does **not** return `weightKg`; the caller supplies weight to
  requirements/DFI.
- Failure: `{ success: false, code, message, species?, field?, parameterDetails? }`.
- Shared engine enforces the 4-month minimum formulation age before the horse
  resolver runs; ages below 4 months receive no status.
- Horse is registered by the public barrel; Horse is the only species with a
  built-in resolver. This engine is horse-only.

Example used in tests (500 kg adult maintenance):

```text
resolveAnimalStatus({
  species: "horse",
  season: "summer",
  weightKg: 500,
  ageInMonths: 60,
  sex: "female",
  productionCategory: "maintained",
  maintenanceLevel: "average",
}) -> { success: true, statusId: "adult_average", ... }
```

### 1.2 `nutrientRequirement()`

- Signature:
  `nutrientRequirement(input: { species; status; weightKg }, provider?, traceContext?): NutrientRequirementOutput`.
- Success: `{ ok: true, result: { species, status, weightKg, requirements: Map<string, NutrientRequirementEntry>, source, warnings } }`.
- Failure: `{ ok: false, code, message, details }`.
- Entry fields: `key`, `value`, `unit`, `quantity`, optional `sourceValue`,
  `sourceUnit`, `identity`, `basis`, `context`, `targetUnit`.

Critical normalization nuance (verified against the real API at 500 kg,
`adult_average`):

| Nutrient | Reported `value` / `unit` | `sourceValue` / `sourceUnit` | `targetUnit` | `identity` | `basis`   |
| -------- | ------------------------- | ---------------------------- | ------------ | ---------- | --------- |
| CP       | `0.63` / `kg`             | `630` / `g`                  | `kg`         | `cp`       | undefined |
| DE       | `0.0334` / `Mcal/kg`      | `16.7` / `Mcal/day`          | `Mcal/kg`    | `de`       | undefined |

- CP is reported in **kg** (source `g`/`g`), i.e. the daily total is preserved
  from `sourceValue`/`sourceUnit` while the reported value is divided by 1000.
- DE is reported as **Mcal/kg** by dividing the daily `Mcal/day` source value by
  animal weight (`16.7 / 500 = 0.0334`), while the source remains
  `16.7` / `Mcal/day`.
- The adapter must preserve both the original and the normalized reporting
  values and must not treat the normalized value as the original daily total.
  The snapshot's CP/DE are the **daily totals** (`630 g/day`, `16.7 Mcal/day`);
  the observation records the reported normalized values separately.
- Real horse CP/DE are single daily totals with **minimum** semantics (project
  audit Q2). The entry `basis` is undefined; the daily time basis comes from
  the domain contract, not from `basis`.
- Missing CP/DE, unsupported species/status/weight, invalid units/bases, and
  unsupported rabbit-like basis cases return `ok: false` or throw according to
  the resolver path. The adapter maps these without inventing values.

### 1.3 `dailyFeedIntake()`

- Signature:
  `dailyFeedIntake(input: { species: "horse"; status: string; weightKg: number }, traceContext?): DailyFeedIntakeResult`.
- It **throws** on unsupported species/unknown status/invalid weight/invalid
  range; it does not return a result union.
- Output: `consumptionRange` (`lowEnd`, `highEnd`, unit `"%"`, source percent of
  body weight, unconverted) and `dailyFeedIntake`
  (`lowEnd`, `highEnd`, unit `"kg/day"`, as-fed).
- Per Q1, the source is percent body weight → `kg/day` **as-fed**, not DM. The
  adapter preserves both the percent range and the kg/day bounds and labels the
  basis with evidence; it does not relabel as kg DM/day or perform an independent
  percentage-to-mass formula.
- Equal bounds are allowed. Zero is allowed by the calculator but is not
  physiologically validated without evidence. Lower > upper, negative,
  NaN/Infinity, wrong units/bases, and unknown statuses are errors (thrown).

Example (500 kg, `adult_average`):

```text
consumptionRange:     { lowEnd: 1.5, highEnd: 2, unit: "%" }
dailyFeedIntake:      { lowEnd: 7.5, highEnd: 10, unit: "kg/day" }
```

## 2. Audit table

| Concept            | Actual API / field                             | Unit                                                          | Basis                                       | Semantic meaning                      | Evidence                                                        | Unresolved / notes                                                                                                    |
| ------------------ | ---------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------- | ------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Animal status      | `resolveAnimalStatus().statusId`               | n/a                                                           | n/a                                         | Resolved life-stage/production status | `calc/animal-status/engine.ts`, `horse/resolver.ts`             | No weight returned; caller supplies `weightKg`.                                                                       |
| CP requirement     | `nutrientRequirement().requirements.get("cp")` | reported `kg`; source `g`; daily total `g/day`                | entry `basis` undefined; daily total per Q2 | Minimum daily total (Q2)              | `calc/requirements/resolver.ts`; `data/horse/requirements.json` | Reported unit is normalized (`kg`); source unit is `g` (not `g/day`). Target/range/maximum not supplied by real data. |
| DE requirement     | `nutrientRequirement().requirements.get("de")` | reported `Mcal/kg`; source `Mcal/day`; daily total `Mcal/day` | entry `basis` undefined; daily total per Q2 | Minimum daily total (Q2)              | same as CP                                                      | Reported value is a concentration (`Mcal/kg`); must not be used as the daily total. ME/GE/NE not accepted as DE.      |
| DFI lower          | `dailyFeedIntake().dailyFeedIntake.lowEnd`     | `kg/day` as-fed                                               | as-fed (Q1)                                 | Minimum                               | `calc/consumption/workflow.ts`, `calculator.ts`                 | Equal bounds allowed; zero structurally allowed but not physiologically validated.                                    |
| DFI upper          | `dailyFeedIntake().dailyFeedIntake.highEnd`    | `kg/day` as-fed                                               | as-fed (Q1)                                 | Maximum                               | same                                                            | Same caveats as lower.                                                                                                |
| DFI percent source | `dailyFeedIntake().consumptionRange`           | `%` body weight                                               | n/a (source percentage)                     | Source range, unconverted             | `calc/consumption/types.ts`                                     | Preserved for provenance; not used as the formulation quantity.                                                       |
| Horse context      | `{ species, statusId, weightKg }`              | kg                                                            | n/a                                         | Resolved animal + weight              | Adapter input                                                   | No duplicate status resolution in the default path.                                                                   |

## 3. CP `sourceUnit: "g"` vs declared `g/day`

The real CP entry has `sourceUnit: "g"` and reported `unit: "kg"`, while the
domain contract (Q2) is a daily total `g/day`. The adapter therefore:

1. Uses `sourceValue`/`sourceUnit` when present as the original daily total.
2. Maps a bare mass source unit for CP (`g` → `g/day`, `kg` → `kg/day`) using
   the domain fact that horse CP is a daily total, not a unit-string guess.
3. Rejects concentration source units (`g/kg`, `g/kg DM`, `%`) as
   `INCOMPATIBLE_UNIT_CONVERSION`.
4. Records `reportedValue`/`reportedUnit` (e.g. `0.63`/`kg`) and a
   `normalization` explanation, without recomputing the daily total.

The same principle applies to DE: source `Mcal/day` is the daily total; the
reported `Mcal/kg` is the normalized concentration and is never used as the
daily total.

## 4. DFI mapping

- `consumptionRange` is preserved as `%` body weight (source values, unconverted).
- `dailyFeedIntake` is `kg/day` as-fed, produced by
  `calculateDailyFeedIntake()` via `(consumption / 100) * weightKg`.
- The adapter labels `basis: "asFed"` with
  `basisEvidence: "Q1: ... no DM conversion."`
- No DM conversion, no rounding, no clamping, no independent percentage-to-mass
  formula. Equal bounds are allowed; zero is preserved as a valid bound
  (structurally allowed by the calculator), not treated as missing.

## 5. Semantics evidence

- Real horse CP/DE: **minimum** only (Q2: requirements that must be met at
  minimum). The adapter defaults to `minimum` with evidence
  `"Horse CP/DE are single daily totals with minimum semantics (project audit Q2)."`
- `target`, `range`, and `maximum` are represented and tested only with
  explicitly labeled synthetic fixtures/overrides. The adapter never infers
  them for real data.
- Unknown semantics resolve to `unresolved` and are rejected with
  `UNKNOWN_REQUIREMENT_SEMANTICS` rather than guessed.

## 6. Real-data examples (verified)

| Status          | Weight | CP snapshot | DE snapshot   | DFI percent | DFI kg/day as-fed |
| --------------- | ------ | ----------- | ------------- | ----------- | ----------------- |
| `adult_average` | 500    | 630 g/day   | 16.7 Mcal/day | 1.5–2 %     | 7.5–10            |
| `adult_high`    | 500    | 720 g/day   | 18.2 Mcal/day | 1.75–2.25 % | 8.75–11.25        |
| `adult_minimum` | 500    | 540 g/day   | 15.2 Mcal/day | 1.5–1.75 %  | 7.5–8.75          |
| `working_heavy` | 500    | 862 g/day   | 26.6 Mcal/day | 2–3 %       | 10–15             |
| `growing_12m`   | 500    | 846 g/day   | 18.8 Mcal/day | 2–3 %       | 10–15             |

Floating-point note: 400 kg `adult_high` DFI lower is
`7.000000000000001` upstream; the adapter preserves it exactly and does not
round.

## 7. Unresolved limitations / explicitly not supported

- Real horse CP/DE supply only `minimum` daily totals; target/range/maximum are
  synthetic/test-only.
- CP/DE entry `basis` is undefined in real data; the daily time basis comes from
  the domain contract (Q2), not from `basis`.
- The CP source unit is `g` (not `g/day`); the adapter maps it using the Q2
  daily-total contract and documents the nuance.
- DE is reported normalized as `Mcal/kg`; the original `Mcal/day` is preserved
  in `sourceValue`/`sourceUnit` and in the snapshot daily total.
- ME/GE/NE energy systems are not accepted as DE; unsupported energy systems
  produce distinct diagnostics.
- Other species (dairy/beef/goat/sheep/rabbit/poultry) are out of scope; the
  adapter is horse-only. Known production gaps for other species are unchanged
  and not masked here.
- DFI missing bounds cannot occur from the real API (it returns both bounds or
  throws); missing/reversed/invalid bounds are represented by upstream failure
  diagnostics or by the pure `validateDfiBounds()` helper, never by zero-filling.
- Zero DFI is structurally allowed by the calculator but is not physiologically
  validated without evidence; the adapter preserves it rather than rejecting it.
