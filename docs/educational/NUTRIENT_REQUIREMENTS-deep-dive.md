# Nutrient Requirements Resolution

**Workflow ID:** `NUTRIENT_REQUIREMENTS` | **Domain:** nutrient-requirements | **Level:** deep-dive

**Diagram:** [NUTRIENT_REQUIREMENTS workflow diagram](docs/diagrams/NUTRIENT_REQUIREMENTS.svg)

---

## Introduction

The Nutrient Requirements Resolution workflow determines an animal's nutritional requirements. It resolves the animal's status (via the Animal Status workflow), looks up nutrient requirements for the species, status, and weight, and returns a combined result. The workflow supports all seven project species: horse, dairy, beef, goat, sheep, rabbit, and poultry.

## Learning Objectives

- Explain how nutrient requirements are resolved for different species.

- Describe the relationship between Animal Status and Nutrient Requirements workflows.

- Understand how CP (crude protein) is normalized to kg and DE (digestible energy) to Mcal/kg.

- Describe how requirements data is retrieved and structured.

- Understand what happens when data is missing or incompatible.

## Prerequisites

- Understanding of animal nutritional requirements (protein, energy).

- Familiarity with units: kg, Mcal, %, and unit conversion.

- Understanding of the Animal Status Resolution workflow output.

## Workflow Overview

The workflow has three steps: (1) Animal Status Resolution — delegates to resolveAnimalStatus() to get the resolved status, (2) Nutrient Requirements Lookup — looks up requirements for the species, status, and weight using the RequirementsProvider, normalizing CP to kg and DE to Mcal/kg where applicable, and (3) Result Construction — constructs the combined result or returns a structured error with the failing stage.

### Steps at a Glance

**Step 1 (`NUTRIENT_REQUIREMENTS-01`):** Animal Status Resolution

**Step 2 (`NUTRIENT_REQUIREMENTS-02`):** Nutrient Requirements Lookup

**Step 3 (`NUTRIENT_REQUIREMENTS-03`):** Result Construction

## Workflow Inputs

The following inputs are accepted at the workflow entry point:

- `animal-input` — Animal Status Input (AnimalStatusInput, required: true) — AnimalStatusInput (species, season, weightKg, plus species-specific params).

- `provider` — Requirements Provider (RequirementsProvider | undefined, required: false) — Optional custom RequirementsProvider (defaults to built-in provider with all seven species).

## Step-by-Step Explanation

### Step 1: Animal Status Resolution

**Step ID:** `NUTRIENT_REQUIREMENTS-01`

**Purpose:** Validate animal input and resolve the species-specific status using the registered species resolver. If this stage fails, the nutrient requirements stage is not called.

**Why this step is necessary:** Nutrient requirements are species- and status-specific. The workflow must resolve the animal's status before it can look up the correct requirements data.

**Learning objective:** Understand how animal status resolution fits into the nutrient requirements workflow.

### Inputs

#### Animal Status Input (`animal-input`)

- **Meaning:** AnimalStatusInput (species, season, weightKg, plus species-specific params).
- **Type:** `AnimalStatusInput`
- **Required:** true
- **Source:** user
- **Usage:** Passed to resolveAnimalStatus() to resolve the animal's status.
- **Validation:** Validated by resolveAnimalStatus shared input schema
- **Origin:** animal-input: provided directly by the caller.

#### Requirements Provider (`provider`)

- **Meaning:** Optional custom RequirementsProvider (defaults to built-in provider with all seven species).
- **Type:** `RequirementsProvider | undefined`
- **Required:** false
- **Source:** user
- **Usage:** Used to look up nutrient requirements in step 02.
- **Validation:** Must implement RequirementsProvider interface
- **Origin:** provider: optional caller input; defaults to built-in provider.

### How It Works

The workflow delegates to resolveAnimalStatus() from the Animal Status workflow. If animal status resolution fails (e.g. invalid input, unregistered species, age below 4 months), the nutrient requirements stage is not called and the error is propagated. If successful, the resolved status ID and species are used for the requirements lookup.

### Data Source

- **Category:** canonical
- **Source:** Animal Status Resolution (ANIMAL_STATUS workflow) (`packages/core/calc/animal-status/engine.ts`)
- **Description:** Species-agnostic status resolution pipeline. The provider is resolveAnimalStatus.

**Retrieval process:** resolveAnimalStatus() is called with the animal input. It returns a resolved status ID (e.g. 'adult_average' for horse) which is used as a lookup key in the next step.

### Output

The animal status result contains the resolved status ID, species, and other context needed for the requirements lookup.

### Validation Rules

- Animal input must be valid (validated by resolveAnimalStatus).

- Species must have a registered resolver.

### Failure Conditions

- Animal status resolution fails → error propagated, nutrient requirements not called.

### Common Mistakes

- Assuming nutrient requirements can be looked up without resolving status first.

- Expecting all species to have the same status logic.

**Next step:** The resolved status and species are passed to NUTRIENT_REQUIREMENTS-02 for nutrient requirements lookup.

---

### Step 2: Nutrient Requirements Lookup

**Step ID:** `NUTRIENT_REQUIREMENTS-02`

**Purpose:** Look up nutrient requirements for the resolved species, status, and weight using the RequirementsProvider. Normalizes CP to kg and DE to Mcal/kg where applicable. Preserves original source values.

**Why this step is necessary:** Different species store nutrient requirements in different units and formats. The lookup must normalize to a canonical contract so that downstream consumers can compare requirements across species.

**Learning objective:** Understand how nutrient requirements are retrieved, normalized, and structured for each species.

### Inputs

#### Species Identifier (`species`)

- **Meaning:** Species string from the resolved animal status.
- **Type:** `string`
- **Required:** true
- **Source:** previous-step
- **Usage:** Used to select the correct species requirements dataset.
- **Validation:** Must match a registered species
- **Origin:** species: output from NUTRIENT_REQUIREMENTS-01.

#### Status Identifier (`status`)

- **Meaning:** Resolved status ID from step 01.
- **Type:** `string`
- **Required:** true
- **Source:** previous-step
- **Usage:** Used to select the correct status-specific requirements.
- **Validation:** Must exist in species requirements data
- **Origin:** status: output from NUTRIENT_REQUIREMENTS-01.

#### Animal Weight (`weightKg`)

- **Meaning:** Animal weight in kilograms.
- **Type:** `number`
- **Unit:** `kg`
- **Required:** true
- **Source:** user
- **Usage:** Used for weight-dependent requirements (e.g. DE per kg).
- **Validation:** Finite and > 0
- **Origin:** weightKg: original caller input.

### How It Works

The workflow calls the RequirementsProvider to look up nutrient requirements for the species, status, and weight. The provider returns raw requirements data which is then normalized: CP is reported in kg, Horse DE is converted from Mcal/day to Mcal/kg using the actual animal weight, and original source values/units remain attached to each entry. Weightless species (rabbit) use status-only lookup. Some species/data combinations may be empty or unsupported (e.g. sheep dm_percent '% Body Weight' is unsupported, Beef/Goat cp/de absent, Poultry requirements empty).

### Data Source

- **Category:** canonical
- **Source:** @vetwo/feed-data-* packages (`packages/feed-data-*/requirements.json`)
- **Description:** JSON and TypeScript sources normalize to a canonical contract for all seven species. The provider is RequirementsProvider.

**Retrieval process:** The provider looks up requirements by species, status, and weight key. For example, horse requirements use exact weight keys from the canonical dataset. Retrieved values are normalized: CP → kg, Horse DE → Mcal/kg (from Mcal/day using actual weight). Original values and units are preserved alongside normalized values.

### Output

The nutrient requirements are returned as a structured set of entries, each with normalized values (CP in kg, Horse DE in Mcal/kg) and original source values/units preserved.

### Validation Rules

- Species must have requirements data.

- Status must exist in species requirements.

- Weight must be finite and > 0.

### Failure Conditions

- Species/Status not found → lookup error.

- Unsupported unit (e.g. sheep dm_percent '% Body Weight') → blocked lookup.

### Common Mistakes

- Assuming all species have complete requirements data.

- Expecting interpolated values between weight keys — exact keys only.

- Assuming rabbit requirements use weight — rabbit is weightless (status-only lookup).

**Next step:** The nutrient requirements are passed to NUTRIENT_REQUIREMENTS-03 for result construction.

---

### Step 3: Result Construction

**Step ID:** `NUTRIENT_REQUIREMENTS-03`

**Purpose:** Construct the combined success result with stage 'complete', or return a structured error with the failing stage ('animalStatus' or 'nutrientRequirements').

**Why this step is necessary:** The caller needs to know whether the complete workflow succeeded and, if not, which stage failed. The discriminated union result provides stage information for error propagation.

**Learning objective:** Understand how the final nutrient requirements result is constructed and how errors are represented.

### Inputs

#### Animal Status Result (`animal-status-result`)

- **Meaning:** Output from NUTRIENT_REQUIREMENTS-01.
- **Type:** `AnimalStatusResult`
- **Required:** true
- **Source:** previous-step
- **Usage:** If failed, returned as-is with stage 'animalStatus'.
- **Validation:** Valid status result
- **Origin:** animal-status-result: output from NUTRIENT_REQUIREMENTS-01.

#### Nutrient Requirements (`nutrient-requirements`)

- **Meaning:** Output from NUTRIENT_REQUIREMENTS-02.
- **Type:** `NutrientRequirementsResult`
- **Required:** true
- **Source:** previous-step
- **Usage:** Included in the success result with stage 'complete'.
- **Validation:** Valid requirements
- **Origin:** nutrient-requirements: output from NUTRIENT_REQUIREMENTS-02.

### How It Works

The workflow constructs a discriminated union result. If step 01 failed, the error is returned with stage 'animalStatus'. If step 02 failed, the error is returned with stage 'nutrientRequirements'. If both succeeded, a success result with stage 'complete' is returned containing the nutrient requirements.

### Output

The final result tells the caller whether nutrient requirements were successfully resolved and, if so, provides the normalized requirements data. If failed, the stage field identifies which step failed.

### Validation Rules

- Result is a discriminated union with stage information.

- Error propagation preserves original error codes.

### Failure Conditions

- Step 01 failed → error with stage 'animalStatus'.

- Step 02 failed → error with stage 'nutrientRequirements'.

### Common Mistakes

- Assuming the result is always success — stage field indicates success or failure.

- Expecting a flat structure — the result is a discriminated union.

**Next step:** Terminal step — result is returned to the caller.

---

## Data Sources and Provenance

- **canonical**: steps using canonical data sources

## Summary

The Nutrient Requirements Resolution workflow resolves animal status, looks up nutrient requirements for the species/status/weight, normalizes units (CP to kg, Horse DE to Mcal/kg), and returns a combined result with stage information for error propagation. Supports all seven species.

## Glossary

- **CP**: Crude Protein — a measure of protein content in feed.
- **DE**: Digestible Energy — the energy available to the animal after digestion.
- **RequirementsProvider**: Interface for looking up nutrient requirements by species, status, and weight.
- **Discriminated Union**: A result type that is either success or failure, distinguished by a 'stage' field.

## Related Workflows

- `ANIMAL_STATUS`

## References

- packages/core/calc/requirements/workflow.ts — resolveNutrientRequirements implementation.

- packages/feed-data-*/requirements.json — Canonical requirements data for all seven species.
