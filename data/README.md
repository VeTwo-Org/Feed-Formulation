# data — organized source model (READ THIS FIRST)

This directory is a **preview-only reorganization** produced by
`pnpm data:organize`. It is NOT production data and NOT generated packages.

- The real source of truth is `data/` and was **not modified**.
- `shared/` holds the single authoritative copy of truly shared data.
  `shared/units.json` is the consolidated units catalog (owned by
  `pnpm data:units`); species files rely on it instead of duplicating units.
- Each species directory (`horse/`, `dairy/`, …) holds only that
  species' data. Asymmetry is intentional: files exist only where the data
  exists — nothing was invented for visual symmetry.
- `transformation-map.json` traces every move/split/consolidation/removal
  back to its preview source (types: moved, split, consolidated,
  preserved, removed).
- `naming-report.md` lists naming inconsistencies for human review.
  Nothing was renamed.
- Feed identifiers are canonical `Word_Word` (Capitalized): every feed id in
  `feeds.json`/`feed-constraints.json` matches `^[A-Z][a-z0-9]*(_[A-Z][a-z0-9]*)*$`.
  The seven horse records whose names collide with _different_ shared
  records carry a `_Horse` suffix (distinct equine analyses, never merged).
- `report.json` / `report.md` are the earlier forensic findings and
  remain valid evidence.

## Regenerating / re-organizing

`pnpm data:organize`

Rebuilds this layout from the previous preview state. Deterministic.

## WARNING — do not re-run `pnpm data:analyze` afterwards

`data:analyze` wipes and recreates this directory from `data/` in the
_forensic_ layout (`proposed/` + mirrors). Re-running it destroys the
organized layout above (the consolidated units catalog is the only file
it preserves). Forensics and organization are mutually exclusive states
of this directory.

## Do NOT

- import this preview from application code,
- edit these files by hand (edit the real sources once migration is approved),
- mistake `review` entries in `transformation-map.json` for decisions.
