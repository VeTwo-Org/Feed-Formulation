# Horse Daily Feed Intake

**Workflow ID:** `HORSE_DFI` | **Domain:** consumption | **Level:** overview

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

## Step-by-Step Explanation

### Step 1: Validate species

**Step ID:** `HORSE_DFI-01`

**Purpose:** Confirm that the caller is requesting a horse DFI calculation. The DFI workflow is horse-specific and cannot be applied to other species.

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

**Next step:** If validation passes, the species value 'horse' is passed to HORSE_DFI-02 to look up horse-specific consumption data.

---

### Step 2: Resolve consumption range

**Step ID:** `HORSE_DFI-02`

**Purpose:** Look up the total consumption range (percentage of body weight) for the resolved horse status from the canonical horse consumption dataset.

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

### Output

The consumption range is a low-to-high percentage of body weight (e.g. 1.5–2% means the horse eats 1.5% to 2% of its body weight daily).

### Validation Rules

- Species must be 'horse' (UNSUPPORTED_SPECIES).

- Status must exist in provider data (HORSE_STATUS_NOT_FOUND).

- Range must be well-formed (two finite non-negative numbers, low ≤ high).

### Failure Conditions

- Status not found in consumption data → HORSE_STATUS_NOT_FOUND error.

- Range malformed → INVALID_CONSUMPTION_RANGE error.

**Next step:** The consumption range and its unit ('%') are passed to HORSE_DFI-03 for the DFI calculation.

---

### Step 3: Calculate daily feed intake

**Step ID:** `HORSE_DFI-03`

**Purpose:** Calculate the daily feed intake range in kg/day from the consumption range and the horse's actual weight.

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

**Next step:** The DFI calculation result is passed to HORSE_DFI-04 to construct the final DFI result object.

---

### Step 4: Return DFI result

**Step ID:** `HORSE_DFI-04`

**Purpose:** Construct and return the DailyFeedIntakeResult with all relevant information: species, status ID, weight, consumption range, and DFI range.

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

**Next step:** Terminal step — no next step. The result is returned to the caller.

---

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
