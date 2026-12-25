# 04 Current & Future Calculation Flows

Mermaid diagrams are derived from verified source reading (legacy) and current
new-component APIs. They describe observed/implemented flows only; proposed
future composition is explicitly marked.

## 1. Current Legacy End-to-End Flow

Source: `packages/core/calc/main.ts` and stage files.

```mermaid
flowchart TD
  A["DietFormulationInput<br/>(species, feeds, minerals, ratios, animal reqs)"] --> B["validateDietInput<br/>Zod schema"]
  B --> C["prepareContext<br/>cpTolerancePct default 2<br/>range intake → max<br/>auto-include minerals<br/>build VarEntry"]
  C --> D["validateBusinessRules<br/>Feeds → Animal → Selections → Ratios → Limits → Impossible cases"]
  D --> E["buildObjective<br/>forced: cp_dev_pos + cp_dev_neg<br/>soft: + 0.000001 per feed"]
  E --> F["buildLPModel<br/>LP text string<br/>trimNumber toFixed(8)<br/>drop |coef| ≤ 1e-9"]
  F --> G["solveModel<br/>getHighs() singleton WASM<br/>status /optimal/i"]
  G --> H["extractSolution<br/>columns → kg DM<br/>zero if abs < 1e-6"]
  H --> I["sumNutrients<br/>CP kg, DE Mcal, Ca/P g, dm_kg"]
  I --> J["buildWarnings<br/>limit thresholds + DE < 98% req"]
  J --> K["buildResult<br/>rows, mineral kg→g, meta fractions"]
```

### 1.1 Legacy validation failure flow

```mermaid
flowchart TD
  A["DietFormulationInput"] --> B["Zod schema"]
  B -- invalid --> X["Schema error / throw"]
  B -- valid --> C["validateBusinessRules"]
  C -- "FEED_NOT_FOUND / WRONG_FEED_GROUP / DUPLICATE_FEED" --> X
  C -- "CONSTRAINT_CONTRADICTION / RATIO_LOCK_* / ROUGHAGE_RATIO_*" --> X
  C -- "CP/DE/CA/P_REQUIREMENT_* unreachable (computeNutrientBounds)" --> X
  C -- valid --> D["Continue to LP build"]
```

## 2. Current New-Architecture Flows (implemented pieces, not yet wired into `formulate()`)

### 2.1 Animal status resolution

```mermaid
flowchart TD
  A["AnimalStatusInput<br/>(species, status, age, sex, parameters)"] --> B["SharedInputSchema"]
  B -- "age < 4 months" --> X["AGE_BELOW_FORMULATION_MINIMUM"]
  B -- valid --> C["speciesResolverRegistry"]
  C -- missing --> Y["Unsupported species error"]
  C -- Horse --> D["Horse resolver<br/>37 status IDs"]
  D --> E["AnimalStatusResult"]
```

### 2.2 Nutrient requirements resolution

```mermaid
flowchart TD
  A["Animal status + parameters"] --> B["resolveNutrientRequirements"]
  B --> C["animalStatus stage"]
  C --> D["nutrientRequirements stage"]
  D --> E["RequirementsProvider<br/>7 generated data packages"]
  E --> F["Normalize nutrients<br/>units via @vetwo/units + @vetwo/nutrition-units"]
  F --> G["complete stage<br/>CP in kg; Horse DE Mcal/kg from Mcal/day + weight<br/>original source values/units attached"]
```

### 2.3 Horse DFI / consumption

```mermaid
flowchart TD
  A["{species, status, weightKg}"] --> B["dailyFeedIntake workflow"]
  B -- "species != horse" --> X["UNSUPPORTED_CONSUMPTION_SPECIES"]
  B --> C["HorseConsumptionProvider<br/>canonical consumption.json"]
  C --> D["resolveConsumptionRange"]
  D --> E["calculateDailyFeedIntake<br/>Quantity.of(value, '%').toBase().value * weightKg"]
  E --> F["kg/day low/high range"]
```

### 2.4 Business-input validation pipeline (Horse implemented)

```mermaid
flowchart TD
  A["Species + statusId + parameters + feedIds"] --> B["classifySpecies"]
  B -- "beef / poultry" --> X["no selectable statuses"]
  B --> C["validateAnimalInput<br/>required / optional / conditional / forbidden rules"]
  C --> D["evaluateCandidateFeeds<br/>feed eligibility"]
  D --> E["validateBusinessInput"]
  E --> F["{species, statusId, parameters,<br/>eligibleFeeds, disabledFeeds, feedResults}"]
  F --> G["guarded: validateAndCalculateDailyFeedIntake / validateAndFormulate"]
```

### 2.5 Guided feed (Horse data)

```mermaid
flowchart TD
  A["diet-proportion.json<br/>concentrate % + hay %"] --> B["GuidedFeed"]
  B -- "conc + hay != 100%" --> X["invalid proportion"]
  B --> C["lowEndDFI"]
  C --> D["concKg = conc/100 * lowEndDFI"]
  C --> E["hayKg = hay/100 * lowEndDFI"]
```

### 2.6 Optimization engine (standalone, not wired to formulation)

```mermaid
flowchart TD
  A["OptimizationModel<br/>variables, objective, constraints"] --> B["validateModel<br/>ids, bounds, finite coefficients"]
  B --> C["SolverAdapter.solve (HiGHS or GLPK)"]
  C --> D["SolveResult<br/>status, objective, variable values"]
```

## 3. Future Target Composition (Proposed — Phase 06+)

This is a design target, **not** current runtime behavior.

```mermaid
flowchart TD
  A["UI / CLI / API inputs"] --> B["Business-input validation<br/>species-agnostic pipeline + per-species rules"]
  B --> C["Animal status resolver<br/>registered species resolvers"]
  C --> D["Requirements resolver<br/>canonical 7-species provider"]
  C --> E["Consumption / DFI resolver<br/>(species-supported datasets only)"]
  D --> F["Canonical units normalization<br/>@vetwo/units + @vetwo/nutrition-units"]
  E --> F
  F --> G["Feed-data package lookup<br/>composition + constraints"]
  G --> H["Feed formulation domain layer<br/>build OptimizationModel"]
  H --> I["optimization-core validateModel"]
  I --> J["SolverAdapter<br/>HiGHS / GLPK"]
  J --> K["Result normalization<br/>nutrient totals, units, warnings"]
  K --> L["Formulation result / UI tables / educational trace"]
```

## 4. Flow-Level Migration Notes

1. The legacy flow mixes validation, domain lookup, LP string construction, and
   result shaping in tightly coupled stages; the target separates them.
2. New domain layers are implemented but not composed into `formulate()`.
3. Non-horse flows are constrained by data availability (species-specific
   requirements kits, consumption, minerals, empty poultry data) and must
   surface explicit unavailable/empty states rather than invented values.
4. The new optimization stack has no feed formulation translator yet; Phase 06
   will create it without changing scientific formulas.
