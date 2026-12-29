# Formulation Engine — Units and Bases

## Verified facts (resolved Q1–Q6)

| Source field         | Unit                                                           | Basis                | Source                                |
| -------------------- | -------------------------------------------------------------- | -------------------- | ------------------------------------- |
| Horse CP requirement | `g/day` daily total (reported `kg`; source `g`)                | daily total, minimum | `data/shared/units.json` requirements |
| Horse DE requirement | `Mcal/day` daily total (reported `Mcal/kg`; source `Mcal/day`) | daily total, minimum | `data/shared/units.json` requirements |
| DFI lower/upper      | `% body weight` → `kg/day`                                     | intake quantity      | `data/horse/consumption.json`         |
| Feed CP analysis     | `%`                                                            | as-fed               | `data/shared/units.json` feed.asFed   |
| Feed DE analysis     | `Mcal/kg`                                                      | as-fed               | `data/shared/units.json` feed.asFed   |
| Feed dry matter      | `%`                                                            | % of as-fed weight   | `data/shared/units.json` feed.asFed   |

**Resolution summary:**

- **Q1 — DFI basis:** RESOLVED. Source values are `% body weight` (confirmed by
  `packages/core/calc/consumption/types.ts` and `ConsumptionRange.unit: "%"`).
  `calculateDailyFeedIntake()` converts to `kg/day` via
  `(consumption / 100) * Weight`. No DM basis involved.
- **Q2 — Requirement semantics:** RESOLVED. CP and DE are **daily totals**
  (`g/day` and `Mcal/day` per `data/shared/units.json` requirements), scaled
  linearly with body weight in `data/horse/requirements.json`. Semantics are
  **minimum** (requirements that must be met at minimum).
- **Q3 — Feed CP/DE basis:** RESOLVED. Feeds.json CP/DE are **as-fed basis**
  (`%` for CP, `Mcal/kg` for DE per `data/shared/units.json` feed.asFed).
  Verified against data: fresh alfalfa `cp=5.1` at `dm=23.2%` = 22% CP on DM
  (as-fed interpretation); 5.1% on DM would be implausibly low.
- **Q4 — Dry matter meaning:** RESOLVED. `dm` is a **percentage (%)** of
  as-fed weight that is dry matter (per `data/shared/units.json` feed.asFed:
  `"dm": "%"`).
- **Q5 — Unit conversion support:** RESOLVED. Yes. `@vetwo/units` provides
  `Quantity` with dimensional analysis, `toBase()`, and unit parsing (used by
  `calculateDailyFeedIntake()` via `Quantity.of(x, "%").toBase().value`).
- **Q6 — Nutrition-units conversion support:** RESOLVED. Yes.
  `@vetwo/nutrition-units` provides `BasisConverter.toDryMatterBasis()` /
  `toAsFed()`, `NutritionMath.calculate()`, `CoefficientResolver.getCoefficient()`,
  and `TargetUnitRegistry` (confirmed by type declarations).

## Recommended normalized basis for Phase 02

| Quantity                   | Unit       | Basis       | Rationale                                                              |
| -------------------------- | ---------- | ----------- | ---------------------------------------------------------------------- |
| Decision variable quantity | `kg/day`   | as-fed      | DFI source converts directly to kg/day as-fed; no DM conversion needed |
| CP coefficient             | `g/kg`     | as-fed      | Feed CP is `%` as-fed (= 10 g/kg as-fed per 1% CP)                     |
| DE coefficient             | `Mcal/kg`  | as-fed      | Feed DE is `Mcal/kg` as-fed directly                                   |
| DFI bounds                 | `kg/day`   | as-fed      | Direct output of `calculateDailyFeedIntake()`                          |
| CP requirement             | `g/day`    | daily total | Minimum, from `nutrientRequirement()`                                  |
| DE requirement             | `Mcal/day` | daily total | Minimum, from `nutrientRequirement()`                                  |

**Why kg/day as-fed (not kg DM/day):** The source data already expresses
everything on an as-fed or daily-total basis. Using kg/day as-fed avoids
DM-basis conversion entirely, eliminating Q3–Q4 as blockers. DM% remains
available as optional metadata for future DM-basis reporting.

Existing repo conventions: `@vetwo/units` `Quantity` type, `Unit.basis` for
measurement basis; `@vetwo/nutrition-units` `NutrientKey` (`cp`, `de`, …).

## Phase 03 — source vs normalized requirement values

The horse adapter preserves both the original daily total and the resolver-reported normalized value:

| Nutrient | Original daily total (snapshot)      | Source value/unit   | Reported normalized value/unit    |
| -------- | ------------------------------------ | ------------------- | --------------------------------- |
| CP       | `630 g/day` (500 kg `adult_average`) | `630` / `g`         | `0.63` / `kg`                     |
| DE       | `16.7 Mcal/day`                      | `16.7` / `Mcal/day` | `0.0334` / `Mcal/kg` (16.7 / 500) |

- The snapshot CP/DE are daily totals, not concentrations.
- The adapter records reported/source fields separately and never treats the
  normalized CP (`kg`) or DE (`Mcal/kg`) as the original daily total.
- CP source unit `g` is mapped to `g/day` using the Q2 daily-total contract; DE
  source `Mcal/day` is already daily. Concentration source units (`g/kg`,
  `Mcal/kg`) are rejected as `INCOMPATIBLE_UNIT_CONVERSION`.
- Real data is `minimum` only (Q2); `target`/`range`/`maximum` require an
  explicit synthetic override.
- DFI: percent body-weight source is preserved unconverted; the `kg/day` bounds
  are as-fed per Q1, with no DM conversion and no independent recomputation.

## Unit compatibility matrix

| Symbol       | Supported | Basis         | Notes                                          |
| ------------ | --------- | ------------- | ---------------------------------------------- |
| `kg`         | yes       | mass          |                                                |
| `kg/day`     | yes       | rate          | intake (decision variable, DFI bounds)         |
| `kg DM/day`  | yes       | rate          | DM intake (not used in Phase 02)               |
| `g`          | yes       | mass          |                                                |
| `g/day`      | yes       | rate          | CP daily total (requirement)                   |
| `g/kg`       | yes       | concentration | CP per kg as-fed (coefficient)                 |
| `g/kg DM`    | yes       | concentration | CP per kg DM (not used in Phase 02)            |
| `Mcal`       | yes       | energy        |                                                |
| `Mcal/day`   | yes       | rate          | DE daily total (requirement)                   |
| `Mcal/kg`    | yes       | concentration | DE per kg as-fed (coefficient)                 |
| `Mcal/kg DM` | yes       | concentration | DE per kg DM (not used in Phase 02)            |
| `%`          | yes       | fraction      | dry matter (feed `dm` field, CP concentration) |

## Dimensional rules

- Mass and energy are distinct dimensions; never equate without explicit conversion.
- A daily-total value (`g/day`, `Mcal/day`) is not interchangeable with a
  concentration value (`g/kg`, `Mcal/kg`, `g/kg DM`, `Mcal/kg DM`).
- Concentration values require a quantity basis to combine into daily totals.
- CP (`g` mass) and DE (`Mcal` energy) are distinct nutrient identities; same
  unit symbol does not imply interoperability across energy systems.
- `%` concentration means per-100 (e.g. 18% CP = 180 g CP per kg as-fed).

## Prohibited assumptions (must NOT do)

- Do not assume unlabeled percentage is a fraction (verify against source).
- Do not assume all feed analyses are DM basis (feeds.json is as-fed).
- Do not treat missing analysis as zero.
- Do not assume CP and DE share unit/basis.
- Do not infer DFI basis without checking source (it is % body weight).
- Do not infer daily energy from a per-kilogram value without a quantity.
- Do not convert `target` requirement semantics to `minimum`/`equality` without
  an explicit policy decision.
- Do not round source values during normalization.
- Do not treat a request setting as a converted quantity or an objective policy as a unit.

## Unresolved questions

| Id  | Question                                                                                        | Owner/Source                   | Blocks                                         | Status                                                                                                                             |
| --- | ----------------------------------------------------------------------------------------------- | ------------------------------ | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Q1  | Is horse DFI expressed as kg DM/day or kg as-fed/day in source?                                 | `data/horse/consumption.json`  | constraint construction                        | **RESOLVED** (% body weight → kg/day)                                                                                              |
| Q2  | Are horse CP/DE requirements daily totals or per-body-weight densities?                         | `data/horse/requirements.json` | constraint construction                        | **RESOLVED** (daily totals, g/day and Mcal/day)                                                                                    |
| Q3  | Are feed CP/DE values DM or as-fed basis?                                                       | `data/horse/feeds.json`        | normalization                                  | **RESOLVED** (as-fed)                                                                                                              |
| Q4  | Is feed dry matter a fraction (%) or absolute?                                                  | `data/horse/feeds.json`        | DM conversion                                  | **RESOLVED** (% of as-fed weight)                                                                                                  |
| Q5  | Can Unit.basis (`@vetwo/units`) convert across the needed bases?                                | `@vetwo/units` docs            | conversion support                             | **RESOLVED** (yes, via `Quantity`)                                                                                                 |
| Q6  | Does `@vetwo/nutrition-units` supply CP/DE/DFI conversion coefficients?                         | `@vetwo/nutrition-units` docs  | conversion support                             | **RESOLVED** (yes, via `BasisConverter`, `NutritionMath`, `CoefficientResolver`)                                                   |
| Q7  | What objective policy (feasibility vs cost) applies to the executable objective/Phase 11 model? | product decision               | executable objective / Phase 11 model assembly | **SCOPED DECISION (2026-12-27): feasibility-only for the first executable Horse web integration; least-cost deferred/unapproved.** |

Contract definitions proceed regardless. Q1–Q6 are resolved; Q7 has a scoped
decision: feasibility-only is approved for the first executable Horse web
integration, while least-cost/cost/price/currency remains deferred and
unapproved. The feasibility-only web integration is executable; Phase 11
remains blocked for a cost production objective. Phases 07–09 construct
coefficients, decision variables, and the structural DFI constraint without
choosing an objective; Phase 04 request assembly does not interpret or execute
an objective. Phase 11 implements structural model assembly plus a fail-closed
objective gate; it does not choose an objective. Phase 13 implements the HiGHS
adapter/result contract and real HiGHS integration for validated/test-only
models, but does not choose/default a production objective; cost remains
blocked without an approved contract.

## Phase 04 — request assembly does not convert or assign units/bases

Phase 04 preserves units, bases, semantics, and provenance from Phase 02/03.
Settings are metadata only:

- `quantityBasis` (`kgDMPerDay`/`kgAsFedPerDay`) is a declared basis label, not
  a converted quantity and not a default. The assembler never converts feed
  values or DFI to the declared basis.
- `objectivePolicy` (`feasibility`/`cost`/`undecided`) is metadata; it is not a
  unit and is never interpreted or executed. Q7 has a scoped decision:
  feasibility-only for the first executable Horse web integration (2026-12-27);
  least-cost remains deferred/unapproved.
- Feed descriptors remain `%` CP, `Mcal/kg` DE, `%` DM as-fed; DFI bounds remain
  `kg/day` as-fed. No DM conversion is performed.
- `Missing`/missing/ambiguous/unresolved units or bases remain unresolved and
  produce warning diagnostics plus `completeness: "partial"`; they are never
  zero-filled or assigned a default basis.

## Implementation status

- Units and bases documented in `guards.ts` (`SUPPORTED_UNITS`, `SUPPORTED_BASES`).
- Contract representation complete in `types.ts`.
- Feed source mapping documented in `feed-source-mapping.md` (Phase 02).
- Phase 03 adapter source/normalized preservation documented in
  `horse-requirements-source-mapping.md` and this file.
- Unit conversion algorithms NOT implemented in Phase 01 (referenced only);
  Phase 02 uses as-fed basis directly, avoiding DM conversion.
- Q1–Q6 resolved against source data; Q7 has a scoped decision:
  feasibility-only for the first executable Horse web integration (2026-12-27),
  with least-cost deferred/unapproved. Phases 07–09 artifact construction does
  not require an objective. Phase 13 adapter/contract/real-backend integration
  is complete for validated/test-only models; the feasibility-only web
  integration is executable, while a cost production objective remains blocked
  without an approved contract.
- Phase 04 preserves units/bases and treats settings/objective metadata as
  non-executable metadata; see `request-contract.md`.
