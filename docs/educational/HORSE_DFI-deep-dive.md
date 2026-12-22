# Horse Daily Feed Intake

**Workflow ID:** `HORSE_DFI` | **Domain:** consumption | **Level:** deep-dive

**Diagram:** [HORSE_DFI workflow diagram](docs/diagrams/HORSE_DFI.svg)

---

## Introduction

The Horse Daily Feed Intake (DFI) workflow calculates how much feed a horse should eat each day, expressed as a range in kilograms per day. It takes a resolved horse status, the horse's weight, and a consumption range (percentage of body weight) from the canonical horse consumption data, then applies a unit conversion and multiplication to produce the daily feed intake range.

## Learning Objectives

- Explain what daily feed intake (DFI) means and why it matters.

- Describe how the consumption range is retrieved from horse consumption data.

- Explain how percentage values are converted to fractions using @vetwo/units.

- Calculate the low-end and high-end DFI from a consumption range and weight.

- Interpret the DFI result as a range in kg/day.

## Prerequisites

- Understanding of percentages and their conversion to fractions.

- Basic multiplication and unit handling (kg, %).

- Familiarity with the concept of body-weight-relative feed intake.

## Workflow Overview

The workflow has four steps: (1) validate that the species is horse, (2) look up the total consumption range for the resolved horse status from canonical consumption data, (3) calculate the DFI range from the consumption range and the horse's weight using a percentage-to-fraction conversion, and (4) construct and return the DFI result. The workflow does not resolve animal status itself — it expects a resolved status ID as input.

### Steps at a Glance

**Step 1 (`HORSE_DFI-01`):** Validate species

**Step 2 (`HORSE_DFI-02`):** Resolve consumption range

**Step 3 (`HORSE_DFI-03`):** Calculate daily feed intake

**Step 4 (`HORSE_DFI-04`):** Return DFI result

## Workflow Inputs

The following inputs are accepted at the workflow entry point:

- `species` — Species Identifier (string, required: true) — Species string from the caller.

## Step-by-Step Explanation

### Step 1: Validate species

**Step ID:** `HORSE_DFI-01`

**Purpose:** Confirm that the caller is requesting a horse DFI calculation. The DFI workflow is horse-specific and cannot be applied to other species.

**Why this step is necessary:** DFI calculations are species-specific. Different species have different metabolism, digestive systems, and feed intake patterns. Running a horse DFI formula on a non-horse would produce scientifically invalid results.

**Learning objective:** Understand why species validation is the first step and what happens when it fails.

### Inputs

#### Species Identifier (`species`)

- **Meaning:** The species of the animal for which DFI is being calculated.
- **Type:** `string`
- **Required:** true
- **Source:** user
- **Usage:** Compared against the literal string 'horse'. If it does not match, the workflow rejects with UNSUPPORTED_SPECIES and stops.
- **Validation:** Must equal 'horse'
- **Origin:** Provided directly by the caller as a function argument.

### How It Works

The workflow receives a species string from the caller and checks whether it exactly equals 'horse'. This is a gatekeeping step: all subsequent steps assume horse-specific data and formulas. If the species is not 'horse', the workflow returns an error immediately without accessing any consumption data or performing calculations.

### Validation Rules

- species must equal 'horse'

### Failure Conditions

- Species is not 'horse' → UNSUPPORTED_SPECIES error, workflow stops.

### Common Mistakes

- Assuming the workflow works for all species — it is horse-only.

- Passing species as a number or object instead of a string.

**Next step:** If validation passes, the species value 'horse' is passed to HORSE_DFI-02 to look up horse-specific consumption data.

---

### Step 2: Resolve consumption range

**Step ID:** `HORSE_DFI-02`

**Purpose:** Look up the total consumption range (percentage of body weight) for the resolved horse status from the canonical horse consumption dataset.

**Why this step is necessary:** The DFI calculation needs to know what percentage of body weight a horse of a given status typically eats. This percentage comes from authoritative consumption data, not from the caller.

**Learning objective:** Understand how consumption data is retrieved from canonical sources and what the total range represents.

### Inputs

#### Species Identifier (`species`)

- **Meaning:** Confirmed species from HORSE_DFI-01.
- **Type:** `string`
- **Required:** true
- **Source:** previous-step
- **Usage:** Confirms the lookup is for horse data.
- **Validation:** Must equal 'horse'
- **Origin:** species: output from HORSE_DFI-01.

#### Resolved Status ID (`status`)

- **Meaning:** The horse status identifier resolved by resolveAnimalStatus() (a separate workflow called by the caller before this one).
- **Type:** `string`
- **Required:** true
- **Source:** user
- **Usage:** Used as the key to look up the consumption range in the canonical horse consumption dataset.
- **Validation:** Must exist in Horse consumption data
- **Origin:** status: provided by the caller (resolved externally by resolveAnimalStatus()).

### How It Works

The workflow looks up the resolved status ID in the canonical horse consumption dataset (data/horse/consumption.json). It retrieves the 'total' consumption range — a low and high percentage of body weight. The 'forage' and 'concentrate' ranges are intentionally ignored; only the total range is used for DFI. If the status ID is not found in the dataset, the workflow rejects with HORSE_STATUS_NOT_FOUND.

### Data Source

- **Category:** canonical
- **Source:** data/horse/consumption.json (`data/horse/consumption.json`)
- **Description:** Canonical Horse consumption dataset (37 statuses).

**Retrieval process:** The status ID is used as a key into the consumption dataset. For example, the status 'adult_average' maps to a total range of [1.5, 2] percent. The lookup returns both endpoints of the range as a { lowEnd, highEnd, unit: '%' } structure.

### Output

The consumption range is a low-to-high percentage of body weight (e.g. 1.5–2% means the horse eats 1.5% to 2% of its body weight daily).

### Validation Rules

- Species must be 'horse' (UNSUPPORTED_SPECIES).

- Status must exist in provider data (HORSE_STATUS_NOT_FOUND).

- Range must be well-formed (two finite non-negative numbers, low ≤ high).

### Failure Conditions

- Status not found in consumption data → HORSE_STATUS_NOT_FOUND error.

- Range malformed → INVALID_CONSUMPTION_RANGE error.

### Common Mistakes

- Confusing 'total' with 'forage' or 'concentrate' — only total is used.

- Assuming the status ID can be any string — it must match a dataset key.

**Next step:** The consumption range and its unit ('%') are passed to HORSE_DFI-03 for the DFI calculation.

---

### Step 3: Calculate daily feed intake

**Step ID:** `HORSE_DFI-03`

**Purpose:** Calculate the daily feed intake range in kg/day from the consumption range and the horse's actual weight.

**Why this step is necessary:** The consumption range is a percentage of body weight. To get the actual feed amount in kilograms, the percentage must be converted to a fraction and multiplied by the horse's weight.

**Learning objective:** Understand how percentage values are converted to fractions and how the DFI range is calculated from consumption and weight.

### Inputs

#### Consumption Range (`consumption-range`)

- **Meaning:** Total consumption range { lowEnd, highEnd, unit: '%' } from HORSE_DFI-02.
- **Type:** `ConsumptionRange`
- **Unit:** `%`
- **Required:** true
- **Source:** previous-step
- **Usage:** Each endpoint is converted from percentage to fraction, then multiplied by the weight to produce the DFI range in kg/day.
- **Validation:** Endpoints finite, non-negative, low ≤ high, unit '%'
- **Origin:** consumption-range: output from HORSE_DFI-02.

#### Animal Weight (`weightKg`)

- **Meaning:** The horse's actual weight in kilograms.
- **Type:** `number`
- **Unit:** `kg`
- **Required:** true
- **Source:** user
- **Usage:** Multiplied by each consumption fraction endpoint to produce the low-end and high-end DFI in kg/day.
- **Validation:** Must be finite and > 0
- **Origin:** weightKg: provided directly by the caller as a function argument.

### How It Works

The workflow applies the DFI formula to both endpoints of the consumption range. Each percentage endpoint is converted to a fraction (divided by 100) using @vetwo/units '%' unit handling (toBaseFactor 0.01), then multiplied by the weight. This preserves the range as a low-to-high pair in kg/day.

### Formula

- **Name:** Daily Feed Intake Formula
- **Purpose:** Convert a consumption percentage of body weight into a daily feed intake mass in kg/day.
- **General expression:** `DFI = (consumption / 100) × weight`

**Symbol definitions:**

- `DFI`: Daily feed intake (unit: `kg/day`)

- `consumption`: Consumption percentage of body weight (unit: `%`)

- `weight`: Animal weight (unit: `kg`)

**Input values:**

- `consumption` = `1.5–2 (example, % of body weight)` (source: Example from canonical adult_average status total range)

- `weight` = `400 (example, kg)` (source: Synthetic example value — not from runtime execution)

**Substitution:**

```
DFI_low = (1.5 / 100) × 400 = 6 kg/day
DFI_high = (2.0 / 100) × 400 = 8 kg/day
```

**Intermediate calculations:**

- Convert low end: 1.5% → 0.015 = `0.015` `fraction`

- Convert high end: 2.0% → 0.020 = `0.020` `fraction`

- Calculate low-end DFI: 0.015 × 400 kg = `6` `kg/day`

- Calculate high-end DFI: 0.020 × 400 kg = `8` `kg/day`

**Final result:** `6–8` `kg/day`

**Interpretation:** A 400 kg horse with adult_average status eats between 6 and 8 kg of feed per day. The result is a range because the consumption data provides a low-to-high range, not a single value.

**Precision:** Full precision preserved; no rounding applied. The division by 100 is performed through @vetwo/units '%' unit (toBaseFactor 0.01).

**Ranges:** 1.5–2% consumption, 6–8 kg/day DFI (example)

### Output

The DFI result is a range in kg/day, representing the minimum and maximum daily feed intake for the horse at the given status and weight.

### Validation Rules

- Weight must be finite and > 0 (INVALID_CONSUMPTION_WEIGHT).

- Range endpoints must be finite and non-negative (INVALID_CONSUMPTION_RANGE).

- Low end must not exceed high end (INVALID_CONSUMPTION_RANGE).

- Range unit must be '%' (INVALID_CONSUMPTION_RANGE).

### Failure Conditions

- Weight ≤ 0 or non-finite → INVALID_CONSUMPTION_WEIGHT error.

- Range endpoints invalid → INVALID_CONSUMPTION_RANGE error.

### Common Mistakes

- Forgetting to convert percentage to fraction before multiplying.

- Treating the range as a single average value instead of low-to-high.

- Assuming the example weight (400 kg) is a required or default value.

**Next step:** The DFI calculation result is passed to HORSE_DFI-04 to construct the final DFI result object.

---

### Step 4: Return DFI result

**Step ID:** `HORSE_DFI-04`

**Purpose:** Construct and return the DailyFeedIntakeResult with all relevant information: species, status ID, weight, consumption range, and DFI range.

**Why this step is necessary:** The caller needs a structured result that includes not just the DFI range but also the context (species, status, weight, consumption range) needed to interpret and use the result downstream.

**Learning objective:** Understand how the final DFI result is structured and returned to the caller.

### Inputs

#### Species Identifier (`species`)

- **Meaning:** Original caller input.
- **Type:** `string`
- **Required:** true
- **Source:** user
- **Usage:** Included in the result for caller reference.
- **Validation:** Equals 'horse'
- **Origin:** species, status, weightKg: original caller inputs.

#### Resolved Status ID (`status`)

- **Meaning:** Original caller input (resolved externally).
- **Type:** `string`
- **Required:** true
- **Source:** user
- **Usage:** Included in the result for caller reference.
- **Validation:** Non-empty string
- **Origin:** consumption-range: output from HORSE_DFI-02.

#### Animal Weight (`weightKg`)

- **Meaning:** Original caller input.
- **Type:** `number`
- **Unit:** `kg`
- **Required:** true
- **Source:** user
- **Usage:** Included in the result for caller reference.
- **Validation:** Finite and > 0
- **Origin:** dfi-calculation: output from HORSE_DFI-03.

#### Consumption Range (`consumption-range`)

- **Meaning:** Output from HORSE_DFI-02.
- **Type:** `ConsumptionRange`
- **Unit:** `%`
- **Required:** true
- **Source:** previous-step
- **Usage:** Included in the result for caller reference.
- **Validation:** Valid range
- **Origin:** not specified

#### DFI Calculation (`dfi-calculation`)

- **Meaning:** Output from HORSE_DFI-03.
- **Type:** `DailyFeedIntakeCalculation`
- **Unit:** `kg/day`
- **Required:** true
- **Source:** previous-step
- **Usage:** The daily feed intake range in kg/day.
- **Validation:** Valid calculation
- **Origin:** not specified

### How It Works

The workflow constructs a DailyFeedIntakeResult object containing the species, status ID, weight, consumption range, and DFI range. The result is Object.freeze()d to prevent mutation. Errors from HORSE_DFI-02 or HORSE_DFI-03 propagate with their original error codes.

### Output

The final DailyFeedIntakeResult contains all information needed to interpret the DFI: the horse's species, status, weight, the consumption range used, and the calculated DFI range in kg/day.

### Validation Rules

- Result is Object.freeze()d.

- Errors from HORSE_DFI-02/HORSE_DFI-03 propagate with original codes.

### Failure Conditions

- Errors from previous steps propagate unchanged.

### Common Mistakes

- Assuming this step recalculates DFI — it only assembles the result.

- Expecting this step to resolve animal status — it does not.

**Next step:** Terminal step — no next step. The result is returned to the caller.

---

## Data Sources and Provenance

- **canonical**: steps using canonical data sources

## Summary

The Horse Daily Feed Intake workflow takes a resolved horse status, the horse's weight, and looks up the consumption range from canonical data. It converts the consumption percentage to a fraction, multiplies by weight, and returns the DFI range in kg/day. The result is a range because consumption data provides low-to-high endpoints.

## Glossary

- **DFI**: Daily Feed Intake — the amount of feed an animal eats per day, in kg/day.
- **Consumption range**: A low-to-high percentage of body weight that an animal of a given status typically eats.
- **Resolved status ID**: A status identifier resolved by resolveAnimalStatus() from the Animal Status workflow.
- **toBaseFactor**: @vetwo/units conversion factor; for '%', 0.01 converts percentage points to a fraction.

## Related Workflows

- `ANIMAL_STATUS`

## References

- data/horse/consumption.json — Canonical horse consumption dataset.

- @vetwo/units — Unit handling library for percentage-to-fraction conversion.
