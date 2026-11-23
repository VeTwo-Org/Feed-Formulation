# Units ownership model

> Preview data architecture (no runtime resolver is implemented).

```
effective units for species
=
shared/units.json        — global schemas only
+
species/<species>-unit.json — units owned exclusively by that species
+
shared/feed-units.json   — feed-domain units (never duplicated per species)
```

Rules:

- Species-specific definitions take precedence if a future species
  definition intentionally overrides a shared definition.
- A species file must never duplicate a shared definition merely
  because the species uses it.
- Feed-domain units stay in the feed domain; a feed being consumed by a
  species does not make feed schema units species-specific.
- `goat/goat-unit.json` and `poultry/poultry-unit.json` are explicitly `{}`:
  no units exist for them, and none were invented or copied.
