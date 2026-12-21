# Animal Status — Decision Flow

## Mermaid Flowchart

```mermaid
flowchart TD
    %% Start
    A[/Six-Field Input:<br/>age, sex, season,<br/>weightKg, species, working/] --> B

    %% Step 1: Generic input validation
    B{Validate generic inputs<br/>species, season, weightKg}
    B -->|Invalid| B1[/Error: INVALID_PARAMETERS/]
    B -->|Valid| C

    %% Step 1b: Six-field contract validation
    C{Validate age, sex, working<br/>six-field contract}
    C -->|Invalid| C1[/Error: INVALID_PARAMETERS/]
    C -->|Valid| D

    %% Step 2: Species lookup
    D[Lookup species resolver<br/>speciesResolverRegistry.get(species)]
    D -->|Not found| D1[/Error: UNREGISTERED_SPECIES/]
    D -->|Found| F

    %% Step 2b: Parameter normalization and shared minimum-age validation
    F[Normalize age → ageInMonths<br/>six-field → internal]
    F --> F1{AgeInMonths ≥ 0<br/>AND < 4 months?}
    F1 -->|Yes| F2[/Error: AGE_BELOW_FORMULATION_MINIMUM<br/>no status assigned/]
    F1 -->|No| E

    %% Step 3: Load definitions
    E[Load authoritative definitions<br/>resolver.loadDefinitions()]
    E -->|Empty/malformed| E1[/Error: MISSING_DEFINITIONS<br/>or MALFORMED_DEFINITIONS/]
    E -->|Valid| G

    %% Step 4: Validate species parameters
    G{Validate parameters against<br/>species schema}
    G -->|Invalid| G1[/Error: INVALID_PARAMETERS/]
    G -->|Valid| H

    %% Step 6: Derive productionCategory from working (adults only)
    H{Age > 24 AND<br/>productionCategory not set?}
    H -->|Yes| H1[Derive productionCategory from working:<br/>true → 'worker', false → 'maintained']
    H -->|No| I
    H1 --> I

    %% Step 7: Age classification
    I{Age classification<br/>ageInMonths <= 24?}
    I -->|Yes| J[Growing Pathway]
    I -->|No| K[Adult Pathway]

    %% Growing pathway
    J --> J1{Age <= 4?}
    J1 -->|Yes| J2[statusId: growing_4m]
    J1 -->|No| J3{Age <= 6?}
    J3 -->|Yes| J4[statusId: growing_6m]
    J3 -->|No| J5{Age <= 12?}
    J5 -->|Yes| J6[statusId: growing_12m]
    J5 -->|No| J7{Age <= 18?}
    J7 -->|Yes| J8{workIntensity provided?}
    J8 -->|Yes| J9{workIntensity: light\|moderate?}
    J9 -->|light| J10[statusId: growing_18m_light]
    J9 -->|moderate| J11[statusId: growing_18m_moderate]
    J9 -->|other| J12[/Error: INVALID_STATUS_RESULT/]
    J8 -->|No| J13[/Error: INSUFFICIENT_INFORMATION<br/>workIntensity required/]
    J7 -->|No| J14{Age === 24?}
    J14 -->|Yes| J15[statusId: growing_24m]
    J14 -->|No| J16{Age 19-23}
    J16 --> J17{workIntensity provided?}
    J17 -->|Yes| J18{workIntensity: light\|moderate\|heavy\|very_heavy?}
    J18 -->|light| J19[statusId: growing_24m_light]
    J18 -->|moderate| J20[statusId: growing_24m_moderate]
    J18 -->|heavy| J21[statusId: growing_24m_heavy]
    J18 -->|very_heavy| J22[statusId: growing_24m_very_heavy]
    J17 -->|No| J23[/Error: INSUFFICIENT_INFORMATION<br/>workIntensity required/]

    %% Adult pathway
    K --> K1{productionCategory<br/>worker \| maintained \| breeder}
    K1 -->|worker| K2[Working Pathway]
    K1 -->|maintained| K3[Maintained Pathway]
    K1 -->|breeder| K4[Breeder Pathway]
    K1 -->|undefined| K5[/Error: INSUFFICIENT_INFORMATION<br/>productionCategory required/]

    %% Working pathway
    K2 --> K6{workIntensity provided?}
    K6 -->|Yes| K7[statusId: working_<workIntensity>]
    K6 -->|No| K8[/Error: INSUFFICIENT_INFORMATION<br/>workIntensity required/]

    %% Maintained pathway
    K3 --> K9{maintenanceLevel provided?}
    K9 -->|Yes| K10[statusId: adult_<maintenanceLevel>]
    K9 -->|No| K11[/Error: INSUFFICIENT_INFORMATION<br/>maintenanceLevel required/]

    %% Breeder pathway
    K4 --> K12{sex: male \| female}
    K12 -->|male| K13{isBreeding provided?}
    K13 -->|Yes| K14[statusId: stallions_breeding<br/>or stallions_nonbreeding]
    K13 -->|No| K15[/Error: INSUFFICIENT_INFORMATION<br/>isBreeding required/]
    K12 -->|female| K16{pregnantMonth\|lactatingMonth<br/>provided?}
    K16 -->|pregnantMonth| K17[statusId: pregnant_<month>m]
    K16 -->|lactatingMonth| K18[statusId: lactating_<month>m]
    K16 -->|neither| K19[/Error: INSUFFICIENT_INFORMATION<br/>reproductive month required/]
    K12 -->|gelding| K20[/Error: INVALID_STATUS_RESULT<br/>geldings cannot be breeders/]

    %% Step 8: Verify statusId in definitions
    J2 --> L[Verify statusId in definitions]
    J4 --> L
    J6 --> L
    J10 --> L
    J11 --> L
    J15 --> L
    J19 --> L
    J20 --> L
    J21 --> L
    J22 --> L
    K7 --> L
    K10 --> L
    K14 --> L
    K17 --> L
    K18 --> L
    L -->|Not found| L1[/Error: INVALID_STATUS_RESULT<br/>calculated status not in definitions/]
    L -->|Found| M

    %% Step 9: Return result
    M[/Success:<br/>success: true,<br/>statusId,<br/>statusDefinition,<br/>parametersUsed,<br/>metadata/]

    %% Styling
    classDef error fill:#ffcccc,stroke:#ff0000,stroke-width:2px
    classDef success fill:#ccffcc,stroke:#00aa00,stroke-width:2px
    classDef process fill:#ccccff,stroke:#0000ff,stroke-width:1px
    classDef decision fill:#ffffcc,stroke:#ffaa00,stroke-width:1px

    class B1,C1,D1,E1,F2,G1,J12,J13,J23,K5,K8,K11,K15,K19,K20,L1 error
    class M success
    class B,C,D,E,F,G,H,I,J1,J3,J5,J7,J8,J9,J14,F1,J16,J17,J18,K1,K2,K3,K4,K6,K9,K12,K13,K16 decision
    class A,J2,J4,J6,J10,J11,J15,J19,J20,J21,J22,K7,K10,K14,K17,K18,L,M,F process
```

## Decision Flow Description

### Step 1 — Generic Input Validation

Validates `species` (non-empty string), `season` (`summer` or `winter`), and `weightKg` (finite, > 0). Rejects with `INVALID_PARAMETERS`.

### Step 1b — Six-Field Contract Validation

When `age` is provided (six-field contract style), validates `age` (non-negative finite number), `sex` (`male` or `female`), and `working` (boolean). Rejects with `INVALID_PARAMETERS`.

### Step 2 — Species Resolver Lookup

Looks up the registered resolver for the given species. Only `horse` is currently registered. All other species return `UNREGISTERED_SPECIES` — no horse rules are applied to other species.

### Step 2b — Parameter Normalization and Minimum-Age Validation

Maps the universal field name `age` to the internal parameter name `ageInMonths`. Before any species-specific resolver hook (`loadDefinitions` or `resolveStatusId`) is called, the shared engine rejects any animal with `0 <= ageInMonths < 4` using `AGE_BELOW_FORMULATION_MINIMUM`. The error includes the received age, the 4-month minimum, and a reason explaining that animals younger than 4 months are not eligible for feed formulation. Rejected inputs receive no status ID or status definition. The age is compared exactly — never rounded or modified.

### Step 3 — Load Authoritative Definitions

Loads the species' authoritative status ID → definition map. For horse, this comes from `@vetwo/feed-data-horse/requirements.json`.

### Step 4 — Species Parameter Validation

Validates species-specific parameters against the species' Zod schema. For horse, this includes `ageInMonths`, `sex`, `working`, `productionCategory`, `workIntensity`, `maintenanceLevel`, etc.

### Step 5 — Production Category Derivation

For adult animals (age > 24), if `productionCategory` is not explicitly provided but `working` is, derives `productionCategory`:

- `working: true` → `productionCategory: 'worker'`
- `working: false` → `productionCategory: 'maintained'`

Growing animals do not use `productionCategory`.

### Step 6 — Age Classification

#### Growing Pathway (age ≤ 24 months)

Ages below 4 months are rejected before this step by `AGE_BELOW_FORMULATION_MINIMUM`.

| Age Range         | Required Params                                      | Status ID                                                                                     |
| ----------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Exactly 4 months  | none                                                 | `growing_4m`                                                                                  |
| 5–6 months        | none                                                 | `growing_6m`                                                                                  |
| 7–12 months       | none                                                 | `growing_12m`                                                                                 |
| 13–18 months      | `workIntensity` (light\|moderate)                    | `growing_18m_light` / `growing_18m_moderate`                                                  |
| 19–23 months      | `workIntensity` (light\|moderate\|heavy\|very_heavy) | `growing_24m_light` / `growing_24m_moderate` / `growing_24m_heavy` / `growing_24m_very_heavy` |
| Exactly 24 months | none (workIntensity rejected)                        | `growing_24m`                                                                                 |

#### Adult Pathway (age > 24 months)

| Production Category | Required Params                                   | Status IDs                                                                 |
| ------------------- | ------------------------------------------------- | -------------------------------------------------------------------------- |
| worker              | `workIntensity`                                   | `working_light`, `working_moderate`, `working_heavy`, `working_very_heavy` |
| maintained          | `maintenanceLevel`                                | `adult_minimum`, `adult_average`, `adult_high`                             |
| breeder (male)      | `isBreeding`                                      | `stallions_breeding`, `stallions_nonbreeding`                              |
| breeder (female)    | `pregnancyMonth` (1–11) or `lactationMonth` (1–6) | `pregnant_1m`–`pregnant_11m`, `lactating_1m`–`lactating_6m`                |

### Step 7 — Definition Verification

The calculated `statusId` is verified against the species' authoritative definitions. If not found, returns `INVALID_STATUS_RESULT`.

### Step 8 — Standardized Result

Returns `{ success: true, species, statusId, statusDefinition, parametersUsed, metadata? }`.

## Implemented vs Not Implemented

| Branch                              | Status          | Notes                                                                                          |
| ----------------------------------- | --------------- | ---------------------------------------------------------------------------------------------- |
| Generic validation                  | Implemented     | Six-field contract validated                                                                   |
| Minimum age validation (< 4 months) | Implemented     | Shared rule for all registered species; returns `AGE_BELOW_FORMULATION_MINIMUM` with no status |
| Species lookup                      | Implemented     | Only horse registered                                                                          |
| Growing 4–12 months                 | Implemented     | No extra params needed                                                                         |
| Growing exactly 24 months           | Implemented     | No extra params needed                                                                         |
| Growing 13–23 months                | Blocked         | Requires `workIntensity` (not in 6 fields)                                                     |
| Adult worker                        | Blocked         | Requires `workIntensity` (not in 6 fields)                                                     |
| Adult maintained                    | Blocked         | Requires `maintenanceLevel` (not in 6 fields)                                                  |
| Adult breeder                       | Blocked         | Requires `productionCategory=breeder` + breeding info                                          |
| All other species                   | Not implemented | Returns `UNREGISTERED_SPECIES`                                                                 |
