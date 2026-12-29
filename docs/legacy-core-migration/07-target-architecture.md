# 07 Target Architecture

## 1. Architectural Direction

Keep domain science, generic optimization, species data, and educational
publishing separated. `packages/core/calc` becomes orchestration plus
compatibility wrappers around verified new layers rather than a monolith that
mixes validation, LP text, solver calls, and result shaping.

```text
Canonical data/  ──►  generated @vetwo/feed-data-* packages
                              │
        ┌─────────────────────┼──────────────────────┐
        ▼                     ▼                      ▼
  animal-status/       requirements/           consumption/
  animal-condition/    (requirements provider)  (DFI)
        │                     │                      │
        └──────────┬──────────┴──────────────────────┘
                   ▼
          business-input validation
          (staged, species rules; guarded pipeline)
                   ▼
        Feed formulation domain layer
        (builds OptimizationModel; no solver/LP text)
                   ▼
        @vetwo/optimization-core
        (model validation, adapter contract, SolveResult)
             ▼                 ▼
   @vetwo/optimization-highs  @vetwo/optimization-glpk
                   ▼
        Result normalization / warnings / feed tables
                   ▼
        Public APIs (core wrappers), CLI, Web, workflow-learning
```

## 2. Component Responsibilities

| Layer                        | Responsibility                                                            | Exists today?                                                  | Boundary rules                                                                          |
| ---------------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Canonical data (`data/`)     | Authoritative species datasets                                            | Yes                                                            | Read-only during migration; never edited by docs                                        |
| Generated feed-data packages | Typed immutable data exports                                              | Yes (7)                                                        | Regenerated only via data pipeline; `data:check` must stay green                        |
| Animal status/condition      | Species-agnostic resolution via registered resolvers                      | Yes (Horse registered)                                         | Minimum 4-month formulation age enforced centrally; species schema/resolver per species |
| Requirements                 | Provider/resolver + unit normalization                                    | Yes (7-species data, gaps documented)                          | Requirement values preserve original units and attach source provenance                 |
| Consumption / DFI            | Intake range validation and `% → kg/day` conversion                       | Yes (Horse only)                                               | No invented intake formulas for species without data                                    |
| Business-input validation    | Structural, animal, feed eligibility, guarded pipeline                    | Partial (Horse implemented)                                    | Deterministic, non-throwing validation results; typed error codes                       |
| Formulation domain layer     | Translate validated domain inputs + feed data into `OptimizationModel`    | **No (Phase 06)**                                              | Must not emit solver-specific strings or call HiGHS directly                            |
| `@vetwo/optimization-core`   | Model types, validation, adapter contract, normalized result              | Yes                                                            | Zero domain/feed/solver dependencies                                                    |
| Solver adapters              | Protocol translation, singleton/mutex, time limit, disposal               | Yes (`highs`, `glpk`)                                          | Swap-able behind `SolverAdapter`; capabilities declared                                 |
| Result normalization         | Nutrient totals, unit outputs, mineral conversions, warnings, meta shares | Legacy only inside `buildResult`/`buildWarning` (**Phase 07**) | Must preserve verified legacy formulas/thresholds unless decision changes them          |
| Workflow-learning            | Educational definitions, diagrams, PDF/web, traces, audit                 | Yes (extracted package)                                        | One-way dependency on core; core must not import rendering                              |
| Compatibility wrappers       | Preserve current public subpaths during transition                        | Planned Phase 08/10                                            | Old APIs delegate to new paths; signatures/types preserved until retire decision        |

## 3. Target Public API Shape

- Existing subpaths remain stable through migration: `.`, `./force`, `./soft`,
  `./requirements`, `./consumption`, `./workflow`, `./animal-status`,
  `./validation`.
- New internal modules (formulation model builder, result mapper, species
  providers) may be added without breaking existing exports.
- Solver-specific code is absent from domain APIs; `@vetwo/optimization-highs`
  and `@vetwo/optimization-glpk` are optional backend packages consumed by the
  orchestration layer.
- `@vetwo/feed-workflow-learning` remains a separate package with core as a
  dependency, never the reverse.

## 4. Species Extensibility Rules

- Species-specific logic lives in registered resolvers/rules/data, never in
  shared engines (status engine, requirements provider, validation pipeline,
  optimization core).
- Missing species capability must produce an explicit structured
  error/unavailable state rather than a fallback formula or fabricated data.
- Current unsupported/empty cases (Poultry feeds/requirements empty; Beef/Goat
  requirement field gaps; Sheep unsupported unit; Rabbit ambiguous DE basis;
  non-horse consumption/minerals/statuses) remain explicit until canonical data
  or domain decisions arrive.
- UI features (including the pending per-species formulation-table subpage)
  must render canonical values or explicit unavailable states and preserve the
  monochrome token system.

## 5. Migration Boundary Principles

1. No scientific calculation changes during migration phases; parity first.
2. No dependency additions to `optimization-core` that pull in feed/domain
   packages.
3. No solver protocol strings outside adapter packages.
4. No legacy code removal before differential parity tests and matrix status
   updates (`REMOVE_AFTER_PARITY`).
5. Pre-existing toolchain failures tracked separately; migration must not mask
   them or introduce new ones.
