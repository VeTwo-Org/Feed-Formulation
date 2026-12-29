# Task 01 — Feed Display Name Mapping

**Phase:** Feed Display Name Standardization
**Status:** COMPLETE
**Date:** 2026-12-24

## Scope

Add human-readable display names to 107 canonical feed materials across 7 species:

- **66 shared feeds** (`data/shared/feeds.json`) — referenced by beef, dairy, goat, sheep, rabbit
- **41 Horse-specific feeds** (`data/horse/feeds.json`) — equine analyses not present in shared catalog
- **Poultry**: empty feed catalog (0 feeds); its 66 constraint keys reference shared IDs only

Total: **107 feed entries**, **437 constraint entries** (7 species × ~60), **371 species feed records** (junction rows).

## Mapping Criteria

A display name was marked **Ready** when:

1. The source ID was a simple `snake_case` token (no typo, no suffix ambiguity)
2. The display name was a direct Title Case conversion with no scientific adjustment needed
3. The name was unambiguous — no near-miss sibling with a similar analysis

A display name was marked **Needs review** when:

1. The source ID contained a suspected typo (e.g., `calcium_arbonate` → `Calcium Carbonate`)
2. The ID had a suffix that changes meaning (`_horse`, `_60`, `_analog86_ca`)
3. The name involved a unit or qualifier that needs domain expertise (e.g., low-fat meal number)

## Ready vs Needs Review

- **89 Ready** — direct, unambiguous display names
- **18 Needs review** — flagged for domain-expert confirmation, safe plain labels applied provisionally

### Review Flags (18)

| Feed ID                     | Reason                                      |
| --------------------------- | ------------------------------------------- |
| `lime_stone`                | Suspected typo for `limestone`              |
| `oystershell`               | Compound term; may be `oyster_shell_ground` |
| `corn_stove`                | Ambiguous; may be `corn_stover`             |
| `dl_methionine_analog86_ca` | Contains spec grade and Ca form             |
| `alfalfa_meal_40_cp`        | CP percentage qualifier                     |
| `alfalfa_meal_15_cp`        | CP percentage qualifier                     |
| `alfalfa_meal_17_cp`        | CP percentage qualifier                     |
| `alfalfa_meal_19_cp`        | CP percentage qualifier                     |
| `alfalfa_meal_22_cp`        | CP percentage qualifier                     |
| `alfalfa_meal_24_cp`        | CP percentage qualifier                     |
| `alfalfa_meal_26_cp`        | CP percentage qualifier                     |
| `alfalfa_meal_28_cp`        | CP percentage qualifier                     |
| `alfalfa_meal_30_cp`        | CP percentage qualifier                     |
| `alfalfa_meal_32_cp`        | CP percentage qualifier                     |
| `alfalfa_meal_34_cp`        | CP percentage qualifier                     |
| `alfalfa_meal_36_cp`        | CP percentage qualifier                     |
| `alfalfa_meal_38_cp`        | CP percentage qualifier                     |
| `alfalfa_meal_42_cp`        | CP percentage qualifier                     |

The `alfalfa_meal_*_cp` series has a gap at 40 (covered by `alfalfa_meal_40_cp` above).

## Non-Modification Guarantees

- **No feed IDs were changed** — all 107 IDs remain as-is (lowercase `snake_case`)
- **No scientific values were altered** — nutrient analyses, constraints, and units untouched
- **No source typos corrected** — `calcium_arbonate` and `lime_stone` preserved as-is; display-name review flags them
- **No production IDs, units, or constraints altered**

## Artifacts

- `/tmp/display-name-mapping.json` — canonical 107-entry mapping (Ready/Needs review status)
- `data/shared/feeds.json` — 66 feed records with `displayName`
- `data/horse/feeds.json` — 41 feed records with `displayName`

## Verification

- `pnpm data:test` — 317/317 pass (includes 12 display-name-specific tests)
- `pnpm data:validate` — passes (7 species)
- `pnpm data:check` — passes (packages synchronized with data/)
- `pnpm --dir packages/core run check-types` — passes
- `pnpm --dir packages/core run test` — 1038/1038 pass
- `pnpm --dir packages/core workflow:audit` — PASS (0/0/0)
