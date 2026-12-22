# Animal Status Resolution

**Workflow ID:** `ANIMAL_STATUS` | **Domain:** animal-status | **Level:** deep-dive

**Diagram:** [ANIMAL_STATUS workflow diagram](docs/diagrams/ANIMAL_STATUS.svg)

---

## Introduction

The Animal Status Resolution workflow determines a standardized feed-formulation status for an animal. It validates the animal's input, enforces a minimum formulation age, looks up the species resolver, loads authoritative status definitions, delegates to the species-specific resolver, and verifies the result. The workflow is species-agnostic in its core pipeline but delegates species-specific calculations to registered resolvers.

## Learning Objectives

- Explain why animal status resolution is required before feed formulation.

- Describe the species-agnostic validation pipeline.

- Explain the minimum formulation age rule and its rationale.

- Describe how species resolvers are registered and looked up.

- Understand how the final standardized status result is produced.

## Prerequisites

- Understanding of animal attributes: species, age, sex, weight, season.

- Familiarity with the concept of feed formulation status (e.g. growing, adult, senior).

- Basic understanding of validation pipelines and error handling.

## Workflow Overview

The workflow has seven steps: (1) validate the generic input structure, (2) validate six-field contract fields if present, (3) look up the species resolver in the registry, (4) enforce the minimum formulation age of 4 months, (5) load authoritative status definitions, (6) delegate to the species resolver to calculate the status ID, and (7) verify the status and return the result. Only Horse has a built-in resolver; other species reject with UNREGISTERED_SPECIES.

### Steps at a Glance

**Step 1 (`ANIMAL_STATUS-01`):** Validate generic input structure

**Step 2 (`ANIMAL_STATUS-02`):** Validate six-field contract fields

**Step 3 (`ANIMAL_STATUS-03`):** Lookup species registration

**Step 4 (`ANIMAL_STATUS-04`):** Enforce minimum formulation age

**Step 5 (`ANIMAL_STATUS-05`):** Load authoritative definitions

**Step 6 (`ANIMAL_STATUS-06`):** Delegate to species resolver

**Step 7 (`ANIMAL_STATUS-07`):** Verify status and return result

## Workflow Inputs

The following inputs are accepted at the workflow entry point:

- `animal-input` — Animal Status Input (AnimalStatusInput, required: true) — Raw animal input (species, season, weightKg, plus species-specific params).

## Step-by-Step Explanation

### Step 1: Validate generic input structure

**Step ID:** `ANIMAL_STATUS-01`

**Purpose:** Validate the incoming AnimalStatusInput against the shared Zod schema (species, season, weightKg).

**Why this step is necessary:** All downstream steps depend on well-formed input. Validating at the entry point fails fast with INVALID_PARAMETERS instead of propagating malformed data through the pipeline.

**Learning objective:** Understand what input the Animal Status workflow accepts and how it is validated.

### Inputs

#### Animal Status Input (`animal-input`)

- **Meaning:** Raw animal data including species, season, weightKg, and species-specific parameters.
- **Type:** `AnimalStatusInput`
- **Required:** true
- **Source:** user
- **Usage:** Validated against the Zod schema; if invalid, rejected with INVALID_PARAMETERS.
- **Validation:** SharedInputSchema (Zod): species non-empty string, season 'summer' or 'winter', weightKg finite > 0
- **Origin:** Provided directly by the caller as a function argument.

### How It Works

The workflow receives an AnimalStatusInput object and validates it against SharedInputSchema using Zod. This schema checks that species is a non-empty string, season is 'summer' or 'winter', and weightKg is a finite number greater than zero. Species-specific parameters are passed through without validation at this stage — they are validated later by the species resolver.

### Validation Rules

- species must be a non-empty string

- season must be 'summer' or 'winter'

- weightKg must be a finite number greater than zero

### Failure Conditions

- Malformed input → INVALID_PARAMETERS error, workflow stops.

### Common Mistakes

- Passing weightKg as a string instead of a number.

- Using an invalid season value (e.g. 'spring' instead of 'summer'/'winter').

**Next step:** Validated input is passed to ANIMAL_STATUS-02 for six-field contract validation.

---

### Step 2: Validate six-field contract fields

**Step ID:** `ANIMAL_STATUS-02`

**Purpose:** When the six-field user contract is used (age, sex, working are present), validate age as a non-negative finite number, sex as 'male' or 'female', and working as boolean.

**Why this step is necessary:** The six-field contract is an optional, simplified input format. When used, its fields must be validated before being passed to the species resolver to prevent invalid parameter values.

**Learning objective:** Understand the optional six-field user contract (age, sex, working) and how it is validated.

### Inputs

#### Validated Animal Input (`validated-input`)

- **Meaning:** Output from ANIMAL_STATUS-01 that passed generic schema validation.
- **Type:** `AnimalStatusInput`
- **Required:** true
- **Source:** previous-step
- **Usage:** Age, sex, and working fields are validated if present.
- **Validation:** Six-field contract validation
- **Origin:** Output from ANIMAL_STATUS-01.

### How It Works

If the six-field contract fields (age, sex, working) are present in the input, they are validated: age must be a non-negative finite number, sex must be 'male' or 'female', and working must be boolean. Missing fields are acceptable — only present fields are validated.

### Validation Rules

- age must be non-negative finite number when present

- sex must be 'male' or 'female' when present

- working must be boolean when present

### Failure Conditions

- Invalid six-field field → validation error, workflow stops.

### Common Mistakes

- Assuming all six fields are required — they are optional.

- Passing age as a negative number.

**Next step:** Species-specific parameters (including age, sex, working) are passed to ANIMAL_STATUS-03 for species resolver lookup.

---

### Step 3: Lookup species registration

**Step ID:** `ANIMAL_STATUS-03`

**Purpose:** Look up the species resolver in the SpeciesResolverRegistry. Reject with UNREGISTERED_SPECIES if no resolver is registered.

**Why this step is necessary:** Each species has its own resolver with species-specific logic. The workflow must find the correct resolver before it can calculate the status. Unregistered species cannot be processed.

**Learning objective:** Understand how species resolvers are registered and looked up, and why unregistered species are rejected.

### Inputs

#### Species Identifier (`species`)

- **Meaning:** Species string from the validated input.
- **Type:** `string`
- **Required:** true
- **Source:** user
- **Usage:** Used as the key to look up the species resolver in the registry.
- **Validation:** Must match a registered species
- **Origin:** Extracted from the validated input (output from ANIMAL_STATUS-01).

### How It Works

The workflow looks up the species in the SpeciesResolverRegistry. The registry maps species names to resolver configurations. Horse is registered explicitly via registerHorseResolver(). If the species is not registered, the workflow rejects with UNREGISTERED_SPECIES.

### Data Source

- **Category:** canonical
- **Source:** speciesResolverRegistry (`packages/core/calc/animal-status/registry.ts`)
- **Description:** Registry of species resolvers; Horse is registered explicitly via registerHorseResolver(). The provider is SpeciesResolverRegistry.

**Retrieval process:** The species string is used as a key into the registry. For 'horse', the lookup returns the HorseResolverConfig with its parameterSchema, loadDefinitions, and resolveStatusId method.

### Validation Rules

- Species must have a registered resolver

### Failure Conditions

- Species not in registry → UNREGISTERED_SPECIES error.

### Common Mistakes

- Assuming all species are supported — only Horse has a built-in resolver.

- Passing a misspelled species name.

**Next step:** The resolver is passed to ANIMAL_STATUS-04 (age enforcement) and ANIMAL_STATUS-05 (load definitions).

---

### Step 4: Enforce minimum formulation age

**Step ID:** `ANIMAL_STATUS-04`

**Purpose:** Reject animals younger than 4 months (AGE_BELOW_FORMULATION_MINIMUM) before any species-specific resolver hook runs. Age is never rounded.

**Why this step is necessary:** Feed formulation for animals below 4 months may not be scientifically valid. The minimum age protects against formulating rations for animals too young for the standard status categories.

**Learning objective:** Understand the 4-month minimum formulation age rule and why age is never rounded.

### Inputs

#### Age in Months (`ageInMonths`)

- **Meaning:** Animal age extracted from species-specific parameters.
- **Type:** `number | undefined`
- **Unit:** `months`
- **Required:** false
- **Source:** previous-step
- **Usage:** Compared against the threshold of 4 months.
- **Validation:** Must be >= 4 if present and numeric
- **Origin:** Extracted from species parameters (output from ANIMAL_STATUS-02).

### How It Works

The workflow extracts the animal's age in months from the species parameters. If age is present and less than 4 months, the workflow rejects with AGE_BELOW_FORMULATION_MINIMUM. Age exactly 4 months is accepted. Age is never rounded or modified — the raw value is used.

### Validation Rules

- ageInMonths < 4 → reject with AGE_BELOW_FORMULATION_MINIMUM

- age exactly 4 → accepted

- Age is never rounded or modified

### Failure Conditions

- Age < 4 months → AGE_BELOW_FORMULATION_MINIMUM error.

### Common Mistakes

- Assuming age is rounded up to 4 months — it is not.

- Assuming animals under 4 months get a default status — they are rejected.

**Next step:** If age passes, the workflow proceeds to ANIMAL_STATUS-05 to load authoritative status definitions.

---

### Step 5: Load authoritative definitions

**Step ID:** `ANIMAL_STATUS-05`

**Purpose:** Load the species-specific authoritative status definitions via the resolver's loadDefinitions() method. Reject if definitions are missing or malformed.

**Why this step is necessary:** The workflow needs to know all valid status IDs for the species to verify the resolver's output later. Authoritative definitions are the source of truth for valid statuses.

**Learning objective:** Understand where authoritative status definitions come from and how they are loaded.

### Inputs

#### Species Resolver (`resolver`)

- **Meaning:** Registered species resolver from ANIMAL_STATUS-03.
- **Type:** `SpeciesResolverConfig`
- **Required:** true
- **Source:** previous-step
- **Usage:** Called to load the species-specific status definitions.
- **Validation:** Must have loadDefinitions method
- **Origin:** Output from ANIMAL_STATUS-03 (species resolver lookup).

### How It Works

The workflow calls the resolver's loadDefinitions() method to retrieve a flat map of status ID → definition for the species. For Horse, this returns 37 status IDs. The definitions must be a non-empty object where each status ID maps to a definition.

### Data Source

- **Category:** canonical
- **Source:** Horse status definitions (`packages/core/calc/animal-status/horse/definitions.ts`)
- **Description:** Authoritative Horse status definitions (37 status IDs). The provider is loadHorseStatusDefinitions.

**Retrieval process:** The resolver's loadDefinitions() method returns all valid status IDs for the species. These are stored and used in ANIMAL_STATUS-07 to verify the resolver's output.

### Validation Rules

- Definitions must be a non-empty object

- Each status ID must map to a definition

### Failure Conditions

- Definitions missing or malformed → validation error.

### Common Mistakes

- Assuming definitions are loaded from a database — they are hardcoded in the resolver.

- Assuming all species share the same status IDs — each species has its own.

**Next step:** Definitions are passed to ANIMAL_STATUS-07 for status verification.

---

### Step 6: Delegate to species resolver

**Step ID:** `ANIMAL_STATUS-06`

**Purpose:** Validate species-specific parameters against the resolver's Zod schema, then call resolveStatusId() to calculate the status ID.

**Why this step is necessary:** Each species has unique parameters and calculation logic. The resolver encapsulates this species-specific behavior behind a common interface.

**Learning objective:** Understand how species-specific parameters are validated and how the status ID is calculated.

### Inputs

#### Species Parameters (`species-params`)

- **Meaning:** Extracted species-specific parameters (age, sex, working, etc.).
- **Type:** `Record<string, unknown>`
- **Required:** true
- **Source:** previous-step
- **Usage:** Validated against the resolver's Zod schema, then passed to resolveStatusId().
- **Validation:** Must pass resolver parameterSchema
- **Origin:** Output from ANIMAL_STATUS-02 (six-field contract validation).

### How It Works

The workflow validates the species-specific parameters against the resolver's Zod parameterSchema. If valid, it calls the resolver's resolveStatusId() method to calculate the status ID. For Horse, this uses age, sex, working, weight, season, and species to determine the appropriate status (e.g. growing, adult, senior).

### Validation Rules

- All required parameters must be present

- Parameters must pass the resolver's Zod schema

- Calculated status ID must exist in authoritative definitions

### Failure Conditions

- Parameters fail Zod schema → validation error.

- Calculated status ID not in definitions → INVALID_STATUS_RESULT.

### Common Mistakes

- Assuming all species use the same parameters — each species has its own schema.

- Expecting the workflow to calculate the status itself — it delegates to the resolver.

**Next step:** The calculated status ID and optional metadata are passed to ANIMAL_STATUS-07 for verification.

---

### Step 7: Verify status and return result

**Step ID:** `ANIMAL_STATUS-07`

**Purpose:** Verify the calculated status ID exists in authoritative definitions and return a standardized success or error result.

**Why this step is necessary:** The resolver's output must be validated against the authoritative definitions before being returned. This ensures the status ID is legitimate for the species.

**Learning objective:** Understand how the calculated status is verified and how the final result is structured.

### Inputs

#### Resolved Status ID (`status-id`)

- **Meaning:** Calculated status identifier from the species resolver.
- **Type:** `string`
- **Required:** true
- **Source:** previous-step
- **Usage:** Checked against the definitions loaded in ANIMAL_STATUS-05.
- **Validation:** Must exist in authoritative definitions
- **Origin:** status-id: output from ANIMAL_STATUS-06.

#### Authoritative Definitions (`definitions`)

- **Meaning:** Flat map of status ID → definition from ANIMAL_STATUS-05.
- **Type:** `Record<string, unknown>`
- **Required:** true
- **Source:** previous-step
- **Usage:** Used to verify the status ID exists.
- **Validation:** Must contain the status ID
- **Origin:** definitions: output from ANIMAL_STATUS-05.

### How It Works

The workflow checks that the calculated status ID exists in the authoritative definitions loaded in ANIMAL_STATUS-05. If it exists, the workflow returns a standardized success result with the status ID. If not, it returns an error result with INVALID_STATUS_RESULT.

### Output

The result is a standardized AnimalStatusResult — either success (with status ID) or error (with error code). Callers inspect the success flag to decide whether to proceed.

### Validation Rules

- Status ID must exist in definitions (INVALID_STATUS_RESULT if not)

- Return AnimalStatusResultSuccess or AnimalStatusResultError

### Failure Conditions

- Status ID not in definitions → INVALID_STATUS_RESULT error.

### Common Mistakes

- Assuming any status ID from the resolver is valid — it must be verified.

- Expecting a plain string result — the result is a discriminated union.

**Next step:** Terminal step — result is returned to the caller. Downstream workflows (e.g. Nutrient Requirements) use the resolved status ID.

---

## Data Sources and Provenance

- **canonical**: steps using canonical data sources

## Summary

The Animal Status Resolution workflow validates animal input, enforces a 4-month minimum formulation age, looks up the species resolver, loads authoritative definitions, delegates to the species resolver, and returns a standardized status result. Only Horse has a built-in resolver.

## Glossary

- **Animal Status**: A standardized feed-formulation status for an animal (e.g. growing, adult, senior).
- **Species Resolver**: A species-specific component that calculates status IDs from animal parameters.
- **Minimum Formulation Age**: The minimum age (4 months) below which feed formulation is not performed.
- **Authoritative Definitions**: The source of truth for valid status IDs for a species.

## Related Workflows

- `NUTRIENT_REQUIREMENTS`

## References

- packages/core/calc/animal-status/engine.ts — resolveAnimalStatus implementation.

- packages/core/calc/animal-status/registry.ts — SpeciesResolverRegistry.
