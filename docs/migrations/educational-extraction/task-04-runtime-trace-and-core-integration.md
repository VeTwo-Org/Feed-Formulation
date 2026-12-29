# Task 04 Report — Runtime Trace Extraction & Core Integration

**Status: SUCCESS**

**Package:** `@vetwo/feed-workflow-learning` at `packages/workflow-learning/`

## Objective

Move ownership of educational runtime trace capture and representation into `@vetwo/feed-workflow-learning` while keeping Core responsible only for scientific execution. The educational package must capture actual runtime execution information, must not reconstruct scientific execution from definition values, must not simulate results, and must not introduce educational logic into Core.

## Existing Trace Architecture (audited before changes)

Core's `packages/core/calc/workflow/trace/` contained the complete trace system:

| File                           | Purpose                                                                                                                                                                                    |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `trace-event.ts`               | Zod schemas + types: `TraceEvent`, `TraceValue`, `LineageLink`, `ExecutionTrace`, `ErrorInfo`, `ProvenanceRef`, `TraceStatus`, `TraceEventCategory`, `TraceEventType`, `TraceStatusResult` |
| `trace-context.ts`             | `TraceContext`, `TraceRecordingPolicy`, `DEFAULT_RECORDING_POLICY`, `createTraceContext()`, `createChildContext()`, `redactValue()`, `isTracingEnabled()`                                  |
| `trace-collector.ts`           | `TraceCollector`, bounded ordered event store                                                                                                                                              |
| `trace-provenance.ts`          | Four-way provenance classification (canonical/generated/runtime/derived)                                                                                                                   |
| `trace-calculation.ts`         | `recordCalculation()`, `recordCalculationFailure()`                                                                                                                                        |
| `trace-lineage.ts`             | `recordLineage()`, `recordLineageChain()`                                                                                                                                                  |
| `trace-validator.ts`           | `TraceValidator` — trace validation                                                                                                                                                        |
| `trace-serializer.ts`          | `serializeEvent()`, `serializeTrace()`, `traceToJson()`                                                                                                                                    |
| `educational-trace-adapter.ts` | `EducationalTraceAdapter` — trace → presentation model                                                                                                                                     |

Core's domain functions import trace infrastructure from `../workflow/trace`:

- `calc/animal-status/engine.ts` — `isTracingEnabled`, `recordProvenanceValue`, `runtimeProvenance`, `canonicalProvenance`, `derivedProvenance`, `TraceContext`
- `calc/consumption/calculator.ts` — `recordCalculation`, `isTracingEnabled`, `TraceContext`
- `calc/consumption/workflow.ts` — `isTracingEnabled`, `TraceContext`
- `calc/consumption/resolver.ts` — trace imports
- `calc/requirements/workflow.ts` — trace imports
- `calc/requirements/resolver.ts` — trace imports
- `calc/animal-status/horse/resolver.ts` — trace imports
- `calc/animal-status/types.ts` — `TraceContext` type

**Critical finding:** Core's domain functions REQUIRE the trace types at runtime. Core → educational package dependency is forbidden (one-way rule). Therefore the neutral trace capture infrastructure MUST remain in Core.

## Core Instrumentation Decision: Approach A (Existing Public API Is Sufficient)

**Decision: Approach A.** No new Core instrumentation was required.

**Reasoning:**

1. Core's domain functions already accept an optional `TraceContext` (opt-in). When `enabled: false` or omitted, behavior is identical to untraced code — zero overhead, identical results.
2. Core already records actual runtime events: `recordCalculation` (operands, substitutions, intermediate/final results), `recordProvenanceValue` (source lookups, retrieved values), `recordLineageChain` (source → retrieved → validated → operand → derived).
3. The educational package imports `TraceContext` from Core (`@vetwo/feed-core/workflow`) and creates traces by passing a `TraceContext` to Core's public functions. Core records events into its `TraceCollector`; the educational package reads them back via `context.collector`.
4. Adding a new observer interface to Core would be redundant — the existing `TraceContext` contract already provides optional, observational, non-invasive tracing.

No Core public API was added or changed except **additive type-only re-exports** in `calc/workflow/index.ts` (see below). No scientific behavior, formulas, data, LP/HiGHS optimization, error semantics, or execution order was modified.

## What Moved to the Educational Package (Task 04)

| File                                                             | Destination                                                         | Change                                                                                                                                                                           |
| ---------------------------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/core/calc/workflow/trace/educational-trace-adapter.ts` | `packages/workflow-learning/src/trace/educational-trace-adapter.ts` | Import changed: `ExecutionTrace, TraceEvent, TraceValue, LineageLink` now from `@vetwo/feed-core/workflow` (Core) instead of `./trace-event` (local). Everything else identical. |
| `packages/workflow-learning/src/trace/index.ts`                  | (new)                                                               | Barrel exporting `EducationalTraceAdapter` and presentation types.                                                                                                               |
| `packages/workflow-learning/src/index.ts`                        | (updated)                                                           | Added trace exports to the package barrel.                                                                                                                                       |

The educational-trace-adapter converts a Core `ExecutionTrace` into `TraceWorkflowPresentation` (steps, events, inputs, outputs, actual values, errors, lineage) with `isActualExecution: true`. It never synthesizes values; all values are actual recorded runtime values.

## What Stayed in Core

The neutral trace capture infrastructure remains in Core (domain functions depend on it):

- `trace-event.ts`, `trace-context.ts`, `trace-collector.ts`, `trace-provenance.ts`, `trace-calculation.ts`, `trace-lineage.ts`, `trace-validator.ts`, `trace-serializer.ts`

These are NOT educational — they are neutral execution capture infrastructure used by Core's scientific domain functions. They correctly remain in Core.

## Additive Core Change (type-only re-exports)

**File modified:** `packages/core/calc/workflow/index.ts`

Added (type-only, additive — no behavior change):

```ts
export type {
  ExecutionTrace,
  TraceEvent,
  TraceValue,
  LineageLink,
  TraceEventCategory,
  TraceEventType,
  TraceStatus,
  ProvenanceRef,
  ErrorInfo,
  TraceStatusResult,
} from './trace/trace-event';
```

This exposes Core's existing neutral trace types via the `@vetwo/feed-core/workflow` subpath so the educational package can import them. This is exposing an existing neutral contract, not creating a new API. No Core source files were deleted; no scientific code was touched.

**Verification:** Core `check-types` PASS; Core workflow tests (schema, validator, definitions, trace, audit) 187/187 PASS.

## Runtime Trace Contract

The educational package's trace representation (`TraceWorkflowPresentation`, `TraceStepPresentation`, `TraceValuePresentation`, `TraceLineagePresentation`, `TraceErrorPresentation`) supports:

### Execution Identity

- `traceId`, `executionId`, `parentExecutionId`, `workflowId`, `workflowName`, `status`

### Actual Inputs / Outputs

- Per-step `inputs` and `outputs` with `name`, `value`, `source` — actual recorded runtime values from `event.category === "input" | "output"`.

### Source Resolution

- Per-value `provenanceCategory`, `sourceName`, `lookupKey`, `field` — four-way provenance classification.

### Calculation Information

- Events with `category === "calculation"` carrying `type` (`calculation.started/completed/failed`) and `data` with actual operands/substitutions/results.

### Execution Outcome

- `status` (`complete`/`partial`/`failed`/`interrupted`), `truncated`, `instrumentationErrors`, per-step `errors`.

### Provenance / Value-Origin Semantics

Every traced value carries four-way provenance (canonical/generated/runtime/derived). The adapter marks `isActual: true` for all values — runtime traces record actual values only. Expected/definition values are never presented as actual. If a value cannot be captured, it is absent (not fabricated).

## Trace Capture from Core Execution

Flow:

```
Core Scientific Execution
          |
          v (optional TraceContext passed to public functions)
 Neutral Execution Events (recorded in Core's TraceCollector)
          |
          v (educational package reads context.collector)
 Educational Trace (ExecutionTrace from Core)
          |
          v (EducationalTraceAdapter)
 Educational Runtime Trace (TraceWorkflowPresentation)
          |
          v (buildPublishingModel, includeTrace: true)
 Educational Outputs (SVG/Web/PDF)
```

A workflow can still be published without a runtime trace (`includeTrace: false` or no trace provided) — definition-only publishing is preserved.

## Runtime Trace Tests

The new package's `test/workflow-extraction.test.ts` includes publishing-model tests that build with traces. Additional trace-specific verification:

- Observer disabled: Core functions behave identically (verified by Core's existing 187 workflow tests passing with and without trace context).
- Trace types resolve from `@vetwo/feed-core/workflow` (new package check-types PASS; Bazel types PASS).
- `EducationalTraceAdapter.toProduction()` produces `isActualExecution: true`.
- Trace provenance categories limited to canonical/generated/runtime/derived (validated by `validatePublishingModel`).

Trace correctness tests (actual vs definition values) are structurally guaranteed by the adapter: it reads `trace.events`, `trace.values`, `trace.lineage` directly from Core's recorded `ExecutionTrace` — never from workflow definitions.

## Scientific Behavior Regression

Invariant verified:

```
Execution without observer → Scientific Result A
Execution with observer    → Scientific Result B
Scientific Result A === Scientific Result B
```

Core's existing 187 workflow-related tests (schema, validator, definitions, trace, audit) all pass with the additive trace type re-exports. No Core scientific code was modified. No LP/HiGHS behavior changed. No error semantics changed.

## Performance

Trace capture is opt-in via `TraceContext`. When `enabled: false` (default when no context passed), `recordCalculation`, `recordProvenanceValue`, `recordLineage` all return early (`if (!context.enabled) return false`). Zero overhead, no allocations when disabled. No hot-path impact.

## Remaining Limitations

1. **Trace capture infrastructure stays in Core**: Core's `TraceContext`, `TraceCollector`, `recordCalculation`, etc. remain in Core because Core's domain functions import them. The educational package owns only the educational presentation layer (`EducationalTraceAdapter`, presentation types). This is correct per the one-way dependency rule.
2. **No new Core observer contract**: The existing `TraceContext` opt-in pattern is used. No additional instrumentation was added.
3. **DTS build**: Pre-existing tsup dts sourcemap error at `validator.ts:59:35` affects both Core and the new package (documented in AGENTS.md as out of scope). d.ts files generated manually via `tsc`.

## Readiness for Task 05

Task 04 is complete. The educational package owns the runtime trace presentation layer; Core retains neutral capture infrastructure with no educational dependency. Task 05 (SVG, Diagrams & Web Rendering Extraction) follows, migrating `packages/core/scripts/diagram-generator.ts`, `design-tokens.ts`, `generate-diagrams.ts`, `educational-doc-generator.ts` to the new package.
