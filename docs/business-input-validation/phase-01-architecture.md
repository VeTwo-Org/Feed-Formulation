# Phase 01 Architecture — Business Input Validation

## Existing Flow

```
Animal Input
  │
  ▼
resolveAnimalStatus()  [packages/core/calc/animal-status/engine.ts]
  ├─ Validate generic input (species, season, weightKg)
  ├─ Enforce minimum formulation age (>= 4 months)
  ├─ Delegate to species resolver (Horse built-in)
  └─ Return statusId + authoritative definition
  │
  ▼
nutrientRequirement()  [packages/core/calc/requirements/resolver.ts]
  ├─ Lookup species/weight/status requirements
  └─ Normalize CP (kg), Horse DE (Mcal/kg)
  │
  ▼
resolveConsumptionRange()  [packages/core/calc/consumption/resolver.ts]
  └─ Return DFI consumption range (% body weight)
  │
  ▼
calculateDailyFeedIntake()  [packages/core/calc/consumption/calculator.ts]
  └─ Return DFI (kg/day)
  │
  ▼
GuidedFeed / LP Solver (future integration points)
```

## Proposed Module Location

`packages/core/calc/validation/business-input/`

```
business-input/
  types.ts          # Core validation result types
  codes.ts          # Stable machine-readable error codes
  result.ts         # Result builders (ok/fail/unsupported)
  species.ts        # Species-discriminated dispatch entry point
  requirements.ts   # Status input requirements exposure
  horse/
    index.ts        # Horse barrel export
    validator.ts    # Horse parameter validation
    rules.ts        # Horse business rule definitions (data)
```

## Separation of Concerns

| Concern                                | Location                             | Responsibility                                            |
| -------------------------------------- | ------------------------------------ | --------------------------------------------------------- |
| Input shape validation                 | `types.ts` + `species.ts`            | Validate species, statusId existence, parameter presence  |
| Status-specific parameter requirements | `requirements.ts` + `horse/rules.ts` | Required/optional/conditional fields per status           |
| Species-specific business rules        | `horse/validator.ts`                 | Cross-field constraints, bounds, type checking            |
| Calculation execution                  | NOT HERE                             | Delegates to existing resolvers/calculators; no execution |
| Presentation metadata                  | `displayNames.ts` (existing)         | Display names remain separate; never used for validation  |

## Source-of-Truth Ownership

| Asset                               | Owner              | Location                                                                     |
| ----------------------------------- | ------------------ | ---------------------------------------------------------------------------- |
| Horse status IDs                    | Canonical          | `packages/core/calc/animal-status/horse/definitions.ts` (`HORSE_STATUS_IDS`) |
| Horse parameter types/bounds        | Canonical          | `packages/core/calc/animal-status/horse/schema.ts` (`HorseParameterSchema`)  |
| Horse conditional/cross-field rules | Canonical          | `packages/core/calc/animal-status/horse/resolver.ts`                         |
| Horse display names                 | Generated metadata | `data/horse/display-names.json` → `@vetwo/feed-data-horse`                   |
| Feed material IDs                   | Canonical          | `data/{species}/feeds.json`                                                  |
| Diet proportions                    | Canonical          | `data/{species}/diet-proportion.json`                                        |

## Future Integration Boundaries

This validation layer plugs in before:

1. `resolveAnimalStatus()` — validates animal input before status resolution
2. `nutrientRequirement()` — validates statusId before nutrient lookup
3. `resolveConsumptionRange()` / `calculateDailyFeedIntake()` — validates status before DFI
4. GuidedFeed — validates feed eligibility before proportion calculation
5. LP solver — validates formulation input before solving

This task implements only items 1–2 (animal input validation). Feed eligibility (items 3–5) is Task 03.

## Design Constraints

- Independent of UI frameworks and LP solving
- Reusable by web app, mobile apps, CLI, core workflows
- Pure, deterministic functions; no network, filesystem writes, hidden mutable state
- Species-discriminated contract; do not force all species into Horse-specific shape
- No new validation framework; use existing zod
- Stable machine-readable error codes; field paths; human-readable messages
- Multiple independent errors collected; no successful value with blocking errors
- No silent coercion, defaulting, or mutation
- Distinguish invalid user input from missing/inconsistent canonical configuration
- Canonical IDs in machine-readable fields; display names only in messages
