# Formulation Engine — Request Assembly Source Mapping (Phase 04)

This document maps every populated `FormulationRequest` field to its actual Phase
02/03 source or caller input. It uses real field names, units, bases, and
provenance strings from the implementation. The assembled example at the end is a
condensed excerpt from a real run (500 kg `adult_average`, alfalfa + oats), not a
fabricated production record.

## Request field → source mapping

| Request field                                                                                           | Source phase      | Actual source field/API                                                                                                                                                         | Unit                                                                             | Basis                             | Provenance                                                                                       | Assembly behavior                                                                    |
| ------------------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `id`                                                                                                    | Caller            | `FormulationRequestIdentity.id`                                                                                                                                                 | —                                                                                | —                                 | Caller                                                                                           | Validated non-empty/control-free; copied verbatim; never generated                   |
| `schemaVersion`                                                                                         | Caller / contract | `FormulationRequestIdentity.schemaVersion`                                                                                                                                      | —                                                                                | —                                 | Caller                                                                                           | Must equal `"1.0"`; otherwise fatal `UNSUPPORTED_REQUEST_SCHEMA_VERSION`             |
| `correlationId`                                                                                         | Caller            | `FormulationRequestIdentity.correlationId`                                                                                                                                      | —                                                                                | —                                 | Caller                                                                                           | Copied when supplied; omitted when absent                                            |
| `horse`                                                                                                 | Phase 03          | `adaptHorseRequirements()` / `adaptHorseRequirementsFromStatusInput()` → `HorseRequirementsAdapterResult`                                                                       | Varies by sub-field                                                              | Varies                            | Adapter result (`source` fields, diagnostics)                                                    | Structural clone attached; no re-resolution/recalculation                            |
| `horse.horse.species` / `statusId` / `weightKg` / `source`                                              | Phase 03          | `HorseRequirementsAdapterResult.horse` (`HorseReference`)                                                                                                                       | `kg` for `weightKg`                                                              | —                                 | `resolveAnimalStatus()` / adapter                                                                | Preserved; non-horse is fatal `UNSUPPORTED_SPECIES`                                  |
| `horse.state`                                                                                           | Phase 03          | `HorseRequirementsAdapterResult.state`                                                                                                                                          | —                                                                                | —                                 | Adapter result                                                                                   | Preserved; non-complete adds `INCOMPLETE_HORSE_SNAPSHOT` and affects `completeness`  |
| `horse.snapshot.cp` / `.de`                                                                             | Phase 03          | `HorseRequirementSnapshot.cp/de` built from `nutrientRequirement()`; `RequirementObservation` for reported/source values                                                        | `g/day`, `Mcal/day` (snapshot); source `g`, `Mcal/day`; reported `kg`, `Mcal/kg` | Daily total; minimum (real data)  | `nutrientRequirement() [typescript horse/requirements.json]`; observation source/reported fields | Cloned; `Missing` preserved; no conversion or zero-fill                              |
| `horse.snapshot.dfiLower` / `.dfiUpper`                                                                 | Phase 03          | `HorseRequirementSnapshot` bounds built from `dailyFeedIntake()`                                                                                                                | `kg/day`                                                                         | Minimum / maximum; as-fed intake  | `dailyFeedIntake() [status …, … kg]`                                                             | Cloned; missing preserved; no recomputation                                          |
| `horse.snapshot.source` / `state` / `diagnostics` / `observations`                                      | Phase 03          | `HorseRequirementSnapshot` optional fields and `HorseRequirementsObservations`                                                                                                  | —                                                                                | —                                 | Adapter result                                                                                   | Cloned; diagnostics preserved                                                        |
| `horse.observations.cp` / `.de`                                                                         | Phase 03          | `RequirementObservation` (`nutrientKey`, value/unit, reportedValue/Unit, sourceValue/Unit, semantics, basis, timeBasis, identity, source, normalization, evidence, diagnostics) | Source `g`/`Mcal/day`; reported `kg`/`Mcal/kg`                                   | Daily total; basis from source    | Adapter observation                                                                              | Cloned; reported and source values kept separate                                     |
| `horse.observations.dfi`                                                                                | Phase 03          | `DfiObservation` (`consumptionRange`, `dailyFeedIntake`, `basis: "asFed"`, weight/status, evidence, diagnostics)                                                                | `%` and `kg/day`                                                                 | `% body weight` → `kg/day` as-fed | `dailyFeedIntake()` / adapter                                                                    | Cloned; no DM conversion                                                             |
| `selectedFeeds[].itemId`                                                                                | Caller            | `FormulationSelectedFeed.itemId`                                                                                                                                                | —                                                                                | —                                 | Caller                                                                                           | Validated non-empty/unique; copied; distinct from source feed id                     |
| `selectedFeeds[].feed.identity.feedId` / `displayName` / `speciesScope` / `sourceDataset` / `sourceRef` | Phase 02          | `ClassifiedFeedRecord.identity` (`FeedRecordIdentity`)                                                                                                                          | —                                                                                | —                                 | `data/horse/feeds.json` / classifier                                                             | Cloned; scoped identity = dataset + species scope + feed id; never slugified/indexed |
| `selectedFeeds[].feed.classification`                                                                   | Phase 02          | `ClassifiedFeedRecord.classification` (`FeedClassificationResult`: status, classification, conflictingValues, diagnostics)                                                      | —                                                                                | —                                 | Classifier over structured `type`                                                                | Cloned; known/unknown/missing/conflicting preserved                                  |
| `selectedFeeds[].feed.cp`                                                                               | Phase 02          | `ClassifiedFeedRecord.cp` (`NutrientSourceDescriptor`)                                                                                                                          | `%`                                                                              | as-fed                            | `data/horse/feeds.json`                                                                          | Cloned; status/value/unit/basis/fieldPath/source/diagnostic preserved                |
| `selectedFeeds[].feed.de`                                                                               | Phase 02          | `ClassifiedFeedRecord.de`                                                                                                                                                       | `Mcal/kg`                                                                        | as-fed                            | `data/horse/feeds.json`                                                                          | Cloned; no conversion                                                                |
| `selectedFeeds[].feed.dryMatter`                                                                        | Phase 02          | `ClassifiedFeedRecord.dryMatter` (source field `dm`)                                                                                                                            | `%`                                                                              | as-fed (DM % of as-fed weight)    | `data/horse/feeds.json`                                                                          | Cloned; missing/invalid/ambiguous preserved                                          |
| `selectedFeeds[].feed.inputUnmutated`                                                                   | Phase 02          | `ClassifiedFeedRecord.inputUnmutated`                                                                                                                                           | —                                                                                | —                                 | Classifier                                                                                       | Copied                                                                               |
| `settings.quantityBasis`                                                                                | Caller            | `FormulationSettings.quantityBasis`                                                                                                                                             | —                                                                                | Declared basis metadata only      | Caller                                                                                           | Copied when supplied; no default; not normalized                                     |
| `settings.objectivePolicy`                                                                              | Caller            | `FormulationSettings.objectivePolicy`                                                                                                                                           | —                                                                                | Metadata only, not executable     | Caller                                                                                           | Copied when supplied; no default; assembler does not interpret or add it             |
| `completeness`                                                                                          | Phase 04 derived  | Assembler logic from `horse.state` and feed classification/descriptor statuses                                                                                                  | —                                                                                | —                                 | Phase 04                                                                                         | `complete` or `partial`; partial when upstream unresolved                            |
| `diagnostics`                                                                                           | Phases 02/03/04   | Upstream horse/feed diagnostics preserved in attached objects; assembler diagnostics in the request                                                                             | —                                                                                | —                                 | Upstream sources / assembler                                                                     | Aggregated deterministically; fatal → `ok:false`; warnings → request diagnostics     |

## Assembly behavior notes

- The assembler never reads `data/horse/feeds.json` or raw requirement/consumption
  files. It consumes the classified records and adapter result supplied by the
  caller.
- No unit conversion, basis assignment, DM conversion, requirement recalculation,
  DFI calculation, or zero-fill occurs.
- Missing CP/DE/DM descriptor values remain missing; unresolved classifications
  remain unresolved; unknown units/bases remain unresolved. These produce warnings
  and `completeness: "partial"`, not silent completion.
- Repeated source selection with distinct item ids is preserved and warned; the
  same item id twice, conflicting scoped identities, missing/invalid source
  identities/source references, empty feed lists, non-horse species, and invalid
  settings are assembly failures.
- Objective metadata is not an executable objective. Q7 remains undecided; Phase
  11 must approve any executable objective.

## Real assembled request example (condensed excerpt)

Real run: 500 kg `adult_average`, summer, 60 months, female, maintained/average;
selected `alfalfa_hay_early_bloom` and `oats_grain`; settings
`{ quantityBasis: "kgAsFedPerDay" }`.

```ts
{
  id: "req-500-adult_average-001",
  schemaVersion: "1.0",
  correlationId: "trace-500-aa",
  horse: {
    state: "complete",
    horse: {
      species: "horse",
      statusId: "adult_average",
      weightKg: 500,
      source: "resolveAnimalStatus()",
    },
    snapshot: {
      cp: {
        semantics: "minimum",
        value: 630,
        unit: "g/day",
        basis: undefined,
        source: "nutrientRequirement() [typescript horse/requirements.json]",
      },
      de: {
        semantics: "minimum",
        value: 16.7,
        unit: "Mcal/day",
        basis: undefined,
        source: "nutrientRequirement() [typescript horse/requirements.json]",
      },
      dfiLower: {
        semantics: "minimum",
        value: 7.5,
        unit: "kg/day",
        source: "dailyFeedIntake() [status adult_average, 500 kg]",
      },
      dfiUpper: {
        semantics: "maximum",
        value: 10,
        unit: "kg/day",
        source: "dailyFeedIntake() [status adult_average, 500 kg]",
      },
      source: "horse-requirements adapter (nutrientRequirement + dailyFeedIntake)",
      state: "complete",
      diagnostics: [],
      observations: {
        cp: {
          nutrientKey: "cp",
          value: 630,
          unit: "g/day",
          reportedValue: 0.63,
          reportedUnit: "kg",
          sourceValue: 630,
          sourceUnit: "g",
          timeBasis: "dailyTotal",
          semantics: "minimum",
          basis: undefined,
          identity: "cp",
          source: "nutrientRequirement() [typescript horse/requirements.json]",
          diagnostics: [],
        },
        de: {
          nutrientKey: "de",
          value: 16.7,
          unit: "Mcal/day",
          reportedValue: 0.0334,
          reportedUnit: "Mcal/kg",
          sourceValue: 16.7,
          sourceUnit: "Mcal/day",
          timeBasis: "dailyTotal",
          semantics: "minimum",
          basis: undefined,
          identity: "de",
          source: "nutrientRequirement() [typescript horse/requirements.json]",
          diagnostics: [],
        },
        dfi: {
          species: "horse",
          statusId: "adult_average",
          weightKg: 500,
          consumptionRange: { lowEnd: 1.5, highEnd: 2, unit: "%" },
          dailyFeedIntake: { lowEnd: 7.5, highEnd: 10, unit: "kg/day" },
          basis: "asFed",
          basisEvidence:
            "Q1: horse DFI is % body weight -> kg/day as-fed; calculateDailyFeedIntake() performs no DM conversion.",
          source: "dailyFeedIntake() [status adult_average, 500 kg]",
          diagnostics: [],
        },
      },
    },
    observations: {
      cp: { /* same as snapshot.observations.cp */ },
      de: { /* same as snapshot.observations.de */ },
      dfi: { /* same as snapshot.observations.dfi */ },
    },
    diagnostics: [],
  },
  selectedFeeds: [
    {
      itemId: "item-0",
      feed: {
        identity: {
          feedId: "alfalfa_hay_early_bloom",
          displayName: "Alfalfa Hay, Early Bloom",
          speciesScope: "horse",
          sourceDataset: "data/horse/feeds.json",
          sourceRef: "data/horse/feeds.json",
        },
        classification: { status: "known", classification: "roughage", diagnostics: [] },
        cp: {
          status: "present",
          value: 18,
          unit: "%",
          basis: "asFed",
          fieldPath: "cp",
          source: "data/horse/feeds.json",
        },
        de: {
          status: "present",
          value: 2.24,
          unit: "Mcal/kg",
          basis: "asFed",
          fieldPath: "de",
          source: "data/horse/feeds.json",
        },
        dryMatter: {
          status: "present",
          value: 90.5,
          unit: "%",
          basis: "asFed",
          fieldPath: "dm",
          source: "data/horse/feeds.json",
        },
        inputUnmutated: true,
      },
    },
    {
      itemId: "item-1",
      feed: {
        identity: {
          feedId: "oats_grain",
          displayName: "Oats Grain",
          speciesScope: "horse",
          sourceDataset: "data/horse/feeds.json",
          sourceRef: "data/horse/feeds.json",
        },
        classification: { status: "known", classification: "energy", diagnostics: [] },
        cp: {
          status: "present",
          value: 11.8,
          unit: "%",
          basis: "asFed",
          fieldPath: "cp",
          source: "data/horse/feeds.json",
        },
        de: {
          status: "present",
          value: 2.85,
          unit: "Mcal/kg",
          basis: "asFed",
          fieldPath: "de",
          source: "data/horse/feeds.json",
        },
        dryMatter: {
          status: "present",
          value: 89.2,
          unit: "%",
          basis: "asFed",
          fieldPath: "dm",
          source: "data/horse/feeds.json",
        },
        inputUnmutated: true,
      },
    },
  ],
  settings: { quantityBasis: "kgAsFedPerDay" },
  completeness: "complete",
  diagnostics: [],
}
```

Note: the excerpt omits the full `observations`/`diagnostics` nesting inside the
cloned adapter result where it duplicates the snapshot observations; the actual
request contains them. Values and provenance strings above are from the real
run; no conversion or recomputation was applied.
