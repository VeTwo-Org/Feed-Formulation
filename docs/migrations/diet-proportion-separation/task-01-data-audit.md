# Task 01 — Existing Data Audit

## Canonical source

- data/horse/dry-matter-basis.json (nested: DMbasis100, DMbasis90 → state records)

## Proportion fields

- conc, hay (only diet proportion fields). Sums to 100 in all states.

## Consumers

- No core consumers read conc/hay directly (grep). feed-data-horse exposes generated package.

## Generator

- scripts/data/generator/species.ts registers dryMatterBasis dataset.
- Next prompt registers dietProportion dataset + exports.

## Files expected to change in Task 02

- data/horse/diet-proportion.json (new)
- data/horse/dry-matter-basis.json (remove conc, hay)
