# Phase 03 — Nutrition Units Integration

Status: Complete
Date: 2026-12-19

## 1. Summary

This phase integrates `@vetwo/units` and `@vetwo/nutrition-units` into the
`nutrientRequirement()` output contract. The resolver output is now
unit-aware: each nutrient entry wraps its value and unit in a `@vetwo/units`
`Quantity`, carries an optional nutritional `identity` (matched against
`@vetwo/nutrition-units` `NutrientKey`), and references its canonical
`targetUnit` from `TargetUnitRegistry`. No requirement values are changed,
no unit conversions are performed, and no scientific data is altered.

## 2. Final Nutrient Output Contract

### NutrientRequirementEntry

Each entry in the `requirements` map has the following shape:

| Field         | Type                                     | Source               | Notes                                                                    |
| ------------- | ---------------------------------------- | -------------------- | ------------------------------------------------------------------------ |
| `key`         | `string`                                 | Source data          | Original nutrient key (e.g. `"cp"`, `"ca"`)                              |
| `value`       | `number`                                 | Source data          | Original requirement amount, unchanged                                   |
| `unit`        | `string`                                 | `shared/units.json`  | Original unit symbol (e.g. `"g/day"`, `"Mcal/day"`)                      |
| `quantity`    | `Quantity` (`@vetwo/units`)              | Constructed          | Wraps `value` + `unit`; no conversion performed                          |
| `identity?`   | `NutrientKey` (`@vetwo/nutrition-units`) | Key matching         | Set when `key` matches a known `NutrientKey`; `undefined` otherwise      |
| `basis?`      | `"asFed" \| "DM"`                        | Source data          | Undefined when source does not specify                                   |
| `context?`    | `string`                                 | Not in source        | Always `undefined` — not inferred from source                            |
| `targetUnit?` | `string`                                 | `TargetUnitRegistry` | Canonical reporting unit for known `NutrientKey`s; `undefined` otherwise |

### NutrientRequirementResult

| Field          | Type                                            | Notes                                                    |
| -------------- | ----------------------------------------------- | -------------------------------------------------------- |
| `species`      | `string`                                        | Species identifier                                       |
| `status`       | `string`                                        | Resolved status identifier                               |
| `weightKg`     | `number \| undefined`                           | Body weight; `undefined` for weightless species (rabbit) |
| `requirements` | `ReadonlyMap<string, NutrientRequirementEntry>` | All available nutrient requirements                      |
| `source`       | `RequirementsSource`                            | Format, species, weightKey, file, dataVersion            |
| `warnings`     | `ReadonlyArray<string>`                         | Non-blocking warnings                                    |

## 3. How `@vetwo/units` Is Used

### Quantity wrapping

Every nutrient value is wrapped in a `Quantity` via
`Quantity.of(value, unitSymbol)`. This preserves the original numeric value
and unit symbol while providing dimensional validation:

- `quantity.value` — the original requirement amount (unchanged)
- `quantity.unit.symbol` — the original unit symbol (unchanged)
- `quantity.toBase()` — converts to the dimension's base unit (for downstream calculations)
- `quantity.hasSameDimension(other)` — dimensional compatibility check

No unit conversion is performed on the stored values. `toBase()` is available
for consumers who need base-unit values, but the entry itself always retains
the original unit.

### Unit validation

Every unit symbol from `shared/units.json` requirements map is validated via
`parseUnit()` before being wrapped in a `Quantity`. If a unit symbol cannot
be parsed by the `@vetwo/units` dimensional engine, a structured
`UNSUPPORTED_UNIT` error is returned. All requirement units in the current
data (`Mcal/day`, `Kcal/day`, `g/day`, `mg/day`, `IU/day`, `kg/day`) are
parseable.

### Dimensional compatibility

`Quantity.hasSameDimension()` allows consumers to detect incompatible
dimensions (e.g. `g/day` mass/time vs `Mcal/day` energy/time) without
silently treating them as interchangeable.

## 4. How `@vetwo/nutrition-units` Is Used

### Nutrient identity (`NutrientKey`)

The `NutrientKey` type from `@vetwo/nutrition-units` defines the set of
nutrients with known nutritional identity:

```
cp, lys, methionine, metCys, ee, cf, ndf, adf, ash, starch, sugar, tdn,
ca, p, availableP, mg, k, na, cl, s, fe, mn, cu, zn, co, i, se,
vitA, vitD, vitE, de, me, nel, cost
```

At runtime, each nutrient key is checked against a `KNOWN_NUTRIENT_KEYS`
set derived from this type. When a key matches, `identity` is set to the
corresponding `NutrientKey` value. When it does not match (e.g. `"ne_l"`
instead of `"nel"`, `"vit_a"` instead of `"vitA"`, `"fiber"`, `"carotene"`),
`identity` is `undefined` — the absence is preserved explicitly, not
inferred.

### Canonical target unit (`TargetUnitRegistry`)

For nutrients with a known `identity`, `defaultTargetUnitRegistry.getTargetUnit(identity)`
provides the canonical reporting unit (e.g. `"cp"` → `"g/day"`, `"de"` →
`"Mcal/day"`, `"vitA"` → `"IU/day"`). This is reference metadata only — no
conversion to the target unit is performed.

### Not used (by design)

- `FeedSchemaLoader` — not used because the resolver already has the unit
  map per species from `shared/units.json`; creating a full `UnitSchema`
  would add unnecessary boilerplate
- `NutritionMath`, `CoefficientResolver`, `BasisConverter` — calculation
  facilities, not needed for the read-only requirements output contract

## 5. Unit Representation and Dimensional Validation

| Requirement                        | Implementation                                           |
| ---------------------------------- | -------------------------------------------------------- |
| Preserve original numeric value    | `Quantity.of(value, unitSymbol)` keeps `value` unchanged |
| Preserve original unit             | `quantity.unit.symbol` equals the source unit string     |
| No implicit conversion             | No `.to()` or `.toBase()` calls on stored values         |
| Unsupported unit rejected          | `parseUnit()` validation; `UNSUPPORTED_UNIT` error       |
| Invalid quantity rejected          | `assertValidQuantity()`; `INVALID_QUANTITY` error        |
| Incompatible dimensions detectable | `hasSameDimension()` available on `Quantity`             |
| No second unit system              | Only `@vetwo/units` `Quantity`/`Unit` types used         |

## 6. Nutritional Identity, Basis, and Context Handling

| Concern              | Handling                                                             |
| -------------------- | -------------------------------------------------------------------- |
| Nutrient identity    | `identity` set when key matches `NutrientKey`; `undefined` otherwise |
| Basis                | Preserved from source (`"asFed" \| "DM"`); `undefined` when absent   |
| Context              | Always `undefined` — not present in source data, not inferred        |
| Missing basis        | Preserved as `undefined` explicitly                                  |
| Unknown nutrient key | No identity, no targetUnit — entry still valid with value + unit     |

## 7. Provenance Preservation

Every result preserves:

- `source.format` — `"json" \| "typescript"` data format
- `source.species` — species identifier
- `source.weightKey` — weight key used (or `undefined` for weightless)
- `source.file` — source file path (e.g. `"horse/requirements.json"`)
- `source.dataVersion` — data version string
- `result.warnings` — non-blocking warnings (e.g. empty requirements)

The original `value` and `unit` on each entry are unchanged from source.
`Quantity` wrapping adds dimensional metadata without altering the source
values.

## 8. Unsupported or Missing Metadata Behavior

| Situation                                   | Behavior                                                                            |
| ------------------------------------------- | ----------------------------------------------------------------------------------- |
| Unit symbol not parseable by `@vetwo/units` | `UNSUPPORTED_UNIT` structured error                                                 |
| Value not a finite number                   | `INVALID_REQUIREMENTS_DATA` (at registration) or `INVALID_QUANTITY` (at resolution) |
| Basis not `"asFed"` or `"DM"`               | `INVALID_NUTRITIONAL_BASIS` structured error                                        |
| Nutrient key not in `NutrientKey`           | `identity: undefined`, `targetUnit: undefined` — entry still valid                  |
| Missing required metadata                   | `MISSING_REQUIRED_METADATA` structured error                                        |
| No requirements for species+status          | Empty `requirements` map + warning; or `STATUS_NOT_FOUND` error                     |

## 9. Tests and Validation Results

### Test file: `packages/core/test/requirements-nutrition-units.test.ts`

28 tests covering:

**A. Unit representation (8 tests):**

- Quantity wrapping preserves value and unit
- Numeric values unchanged (no normalization/scaling)
- Mcal/day, g/day, mg/day, IU/day units correctly mapped
- No implicit unit conversion
- Unsupported unit symbols rejected (`UNSUPPORTED_UNIT`)
- Invalid quantities rejected (`INVALID_REQUIREMENTS_DATA` at registration)
- Invalid nutritional basis rejected (`INVALID_NUTRITIONAL_BASIS`)

**B. Nutritional semantics (6 tests):**

- Identity set for known `NutrientKey`s (cp, ca, lys, de)
- Identity undefined for unknown keys (fiber, carotene, protein)
- `targetUnit` from `TargetUnitRegistry` for known keys
- `targetUnit` undefined for unknown keys
- Basis undefined when source doesn't specify
- Context undefined (not inferred)

**C. Species coverage (4 tests):**

- Horse: 10 nutrients, all with Quantity wrapping and identities
- Dairy: 8 nutrients, some without NutrientKey identity (ne_l, vit_a, vit_d)
- Rabbit: weightless, 15 nutrients, weightKg undefined
- Poultry: STATUS_NOT_FOUND error (empty placeholder)

**D. Regression (7 tests):**

- Existing `value`/`unit` fields still work
- All available requirements returned
- Source metadata preserved
- Existing error codes unchanged (UNREGISTERED_SPECIES, WEIGHT_NOT_FOUND, STATUS_NOT_FOUND, INVALID_PARAMETERS)
- Missing nutrients absent, not zero-filled
- Default provider works for all seven species

**E. Quantity operations (2 tests):**

- `toBase()` conversion works
- `hasSameDimension()` detects compatible/incompatible dimensions

### Full core suite: 503 tests passed (11 test files)

### Typecheck: Pass

### Build: Pass

### Format check: Pass

### `data:check`: Pass

### `data:validate`: Pass (7 species)

### `data:test`: Pass

## 10. Decisions and Rationale

| Decision                                   | Rationale                                                                                                           |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Use `Quantity` for value+unit              | `@vetwo/units` `Quantity` is the canonical value object; preserves value+unit with dimensional validation           |
| Keep `value` and `unit` as separate fields | Backward compatibility; convenient direct access without Quantity API                                               |
| `identity` from `NutrientKey` matching     | `NutrientKey` is a TypeScript type, not a runtime value; runtime `KNOWN_NUTRIENT_KEYS` set enables membership check |
| `targetUnit` from `TargetUnitRegistry`     | Reference metadata only; no conversion performed                                                                    |
| `context` always undefined                 | Source data does not provide per-nutrient context; not inferred per task rules                                      |
| `assertSupportedUnit` via `parseUnit()`    | Validates unit symbols against `@vetwo/units` atomic unit registry                                                  |
| `KNOWN_NUTRIENT_KEYS` set                  | Workaround for `NutrientKey` being a compile-time type only                                                         |

## 11. Remaining Limitations and Follow-up Work

1. **Nutrient key naming mismatches**: Source data uses `"ne_l"`, `"vit_a"`, `"vit_d"` while `NutrientKey` uses `"nel"`, `"vitA"`, `"vitD"`. These do not receive `identity` or `targetUnit`. A mapping table could be added if owners approve.

2. **`context` field**: Always `undefined`. If per-nutrient context becomes available in source data, the `context` field is ready to receive it.

3. **`FeedSchemaLoader` not used**: The resolver uses `Quantity.of()` directly with per-species unit maps. `FeedSchemaLoader` could be used if a full `UnitSchema` is constructed, but adds boilerplate without functional benefit for this read-only contract.

4. **No automatic basis derivation**: Basis tags are not derived from unit symbols or nutrient keys. If source data later includes basis information, it will be preserved through the existing `basis` field.
