# Species Formulation Draft

## Workflow: SPECIES_FORMULATION_DRAFT

This workflow describes the mock start page at `/{species}/formulation/start` for Horse, Dairy, Beef, Sheep, Goat, Poultry-Layer, Poultry-Broiler, and Rabbit. The home page exposes this route from each species card through `components/SpeciesCard.tsx`; the species detail and feed catalog pages also link to it. The draft is held in client component state for the current page session. It is not saved and does not calculate a ration.

### SPECIES_FORMULATION_DRAFT_LOAD — Load species feed choices

- **Order:** 1, during server rendering of the start page.
- **Implementation:** `components/SpeciesFormulationStartPage.tsx`, `SpeciesFormulationStartPage`; `lib/formulation.ts`, `getFormulationData()`.
- **Input:** the species record associated with the route and its `route` key.
- **Data source:** local generated feed JSON imported by `lib/formulation.ts` from `packages/feed-data-{horse,dairy,beef,goat,sheep,rabbit,poultry}/feeds.json`. Both poultry routes use the poultry feed catalog, following the existing formulation data map.
- **Operation:** retrieves that species route's feed database and passes only its feed names to the client form.
- **Output:** a species-specific feed picker. If no entries are available, the UI displays an empty-catalog message.
- **Failure path:** unknown or empty data yields no feed options; no feed values are invented.

### SPECIES_FORMULATION_DRAFT_INPUT — Enter animal details

- **Order:** 2; available after `SPECIES_FORMULATION_DRAFT_LOAD`.
- **Implementation:** `components/MockFormulationBuilder.tsx`, animal detail controls.
- **Inputs:** age in months, sex (`female`, `male`, or `unspecified`), and body weight in kg. These values are entered by the user at runtime.
- **Validation:** native numeric inputs require nonnegative age/weight when provided. No species threshold or biological validation is applied in this mock workflow.
- **Output:** editable local client state; values are not submitted to a backend.
- **Mathematics:** none.

### SPECIES_FORMULATION_DRAFT_ADD_FEED — Add a feed to the draft

- **Order:** 3; uses feed names from `SPECIES_FORMULATION_DRAFT_LOAD`.
- **Implementation:** `components/MockFormulationBuilder.tsx`, `addFeed()`.
- **Inputs:** selected feed name from the species catalog and a user-entered draft amount in kg/day.
- **Validation:** selected feed and amount are required; amount must be greater than zero. Duplicate feed rows are allowed as separate draft entries.
- **Output:** a local list entry containing the selected feed name and entered amount. The user can remove any entry with `removeFeed()`.
- **Failure path:** missing or nonpositive amount prevents adding the row. No nutrient values are looked up or summed.
- **Mathematics:** none; the entered amount is displayed verbatim as a draft value.

### SPECIES_FORMULATION_DRAFT_REVIEW — Display the mock draft

- **Order:** 4; updates after animal input or feed additions/removals.
- **Implementation:** `components/MockFormulationBuilder.tsx`, draft feed list.
- **Output:** current feed rows and item count. The page explicitly states that nutrient balancing, requirement validation, recommendations, and persistence are not performed.

## Data provenance

- **Canonical:** feed names from the repository's generated species feed JSON packages.
- **Runtime:** animal details and amounts entered by the user, plus the current draft list.
- **Generated/Derived:** no derived nutrient values, normalized outputs, or calculation results are produced.
- **Generated artifacts:** none; this is a UI mock workflow.
