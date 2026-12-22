# Phase W5 — Runtime Execution Trace

Stable workflow identifier: `W5-TRACE`

## A. Executive Summary

Phase W5 implements the runtime execution trace system for Feed Formulation workflows. It records actual execution traces from test runs and production invocations, capturing input values, lookup keys, formulas, intermediate/final outputs, and error stages — all while remaining opt-in and non-invasive to domain code.

The trace module is observational only: when no `TraceContext` is supplied, domain operations behave exactly as before with zero trace overhead. Trace failures are isolated from domain results (lenient integrity by default) so tracing never changes production behavior.

## B. Trace Module Implementation

### B.1 Module Layout

**Module root:** `packages/core/calc/workflow/trace/`

**Barrel export:** `packages/core/calc/workflow/trace/index.ts`

| File                           | Purpose                                                                                                                                                                                                           |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `trace-event.ts`               | Zod schemas and types for `TraceEvent`, `TraceValue`, `LineageLink`, `ExecutionTrace`, `ErrorInfo`, `ProvenanceRef`, `TraceStatus`, `TraceEventCategory`, `TraceEventType`, `TraceStatusResult`                   |
| `trace-context.ts`             | `TraceContext`, `TraceRecordingPolicy`, `DEFAULT_RECORDING_POLICY`, `createTraceContext()`, `createChildContext()`, `redactValue()`, `isTracingEnabled()` type guard                                              |
| `trace-collector.ts`           | `TraceCollector`, `TraceEventInput` — bounded ordered event store with truncation, value/lineage/instrumentation-error tracking, assembly, serialization                                                          |
| `trace-provenance.ts`          | `recordProvenanceValue()`, `canonicalProvenance()`, `generatedProvenance()`, `runtimeProvenance()`, `derivedProvenance()`, `incompleteProvenance()` — four-way provenance classification                          |
| `trace-calculation.ts`         | `recordCalculation()`, `recordCalculationFailure()` — records actual mathematical operations: operands, substitutions, intermediate results, final results, provenance, lineage                                   |
| `trace-lineage.ts`             | `recordLineage()`, `recordLineageChain()` — records lineage links between traced values (source → retrieved → validated → operand → derived → output)                                                             |
| `trace-validator.ts`           | `TraceValidator` — validates assembled traces: identity, step references, sequence, event type/category pairing, lifecycle transitions, provenance completeness, value references, completion/failure consistency |
| `trace-serializer.ts`          | `serializeEvent()`, `serializeTrace()`, `traceToJson()` — JSON-safe serialization with placeholder for non-serializable values                                                                                    |
| `educational-trace-adapter.ts` | `EducationalTraceAdapter` — converts `ExecutionTrace` to presentation model (`TraceWorkflowPresentation`, `TraceStepPresentation`, etc.) for W6/W7 rendering                                                      |
| `index.ts`                     | Public API barrel exports                                                                                                                                                                                         |

### B.2 Core Design Principles

**Opt-in tracing:** `TraceContext` is an optional parameter on all instrumented domain functions. When omitted or `enabled: false`, domain behavior is identical to untraced code. `isTracingEnabled()` is a type guard that narrows `TraceContext \| undefined` to `TraceContext`.

**Lenient integrity:** `TraceRecordingPolicy.strictIntegrity` defaults to `false`. Trace collection errors (collector full, serialization failure, etc.) are recorded as instrumentation errors but never throw or alter domain results.

**Four-way provenance:** Every traced value carries a `ProvenanceRef` classified as `canonical`, `generated`, `runtime`, or `derived` (W1 classification). Values are never fabricated; all provenance references real data sources.

**Observational only:** `recordCalculation` records operands, substitutions, and results produced by the real domain calculation. It never independently recalculates or presents a second result as the production result.

### B.3 Instrumented Domain Files

The following domain files were instrumented with optional `traceContext` parameters:

| File                                                 | Function(s)                     | Trace Steps                                                                                          |
| ---------------------------------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `packages/core/calc/consumption/calculator.ts`       | `calculateDailyFeedIntake()`    | `HORSE_DFI-03` — calculation recording                                                               |
| `packages/core/calc/consumption/resolver.ts`         | `resolveConsumptionRange()`     | `HORSE_DFI-02` — provenance recording                                                                |
| `packages/core/calc/consumption/workflow.ts`         | `dailyFeedIntake()`             | `HORSE_DFI-01` through `HORSE_DFI-04` — step events                                                  |
| `packages/core/calc/requirements/resolver.ts`        | `nutrientRequirement()`         | `NUTRIENT_REQUIREMENTS-02` — provenance recording                                                    |
| `packages/core/calc/requirements/workflow.ts`        | `resolveNutrientRequirements()` | `NUTRIENT_REQUIREMENTS-01` through `NUTRIENT_REQUIREMENTS-03` — step events, child execution context |
| `packages/core/calc/animal-status/engine.ts`         | `resolveAnimalStatus()`         | `ANIMAL_STATUS-01` through `ANIMAL_STATUS-07` — step events, calculations, provenance                |
| `packages/core/calc/animal-status/horse/resolver.ts` | `resolveHorseStatus()`          | `ANIMAL_STATUS-06` — calculation recording                                                           |

## C. Public API

Exported from `@vetwo/feed-core` via `./calc/workflow/trace`:

```ts
// Event schemas & types
TraceEventSchema, TraceEventCategorySchema, TraceEventTypeSchema,
TraceStatusSchema, ProvenanceRefSchema, ErrorInfoSchema,
TraceValueSchema, LineageLinkSchema, ExecutionTraceSchema,
validateTraceEvent,
type TraceEvent, type TraceEventCategory, type TraceEventType,
type TraceStatus, type ProvenanceRef, type ErrorInfo,
type TraceValue, type LineageLink, type ExecutionTrace,
type TraceStatusResult,

// Context & recording policy
createTraceContext, createChildContext, DEFAULT_RECORDING_POLICY,
redactValue, isTracingEnabled,
type TraceContext, type TraceRecordingPolicy,

// Collector
TraceCollector, type TraceCollectorOptions, type TraceEventInput,

// Provenance
recordProvenanceValue, canonicalProvenance, generatedProvenance,
runtimeProvenance, derivedProvenance, incompleteProvenance,

// Calculation recording
recordCalculation, recordCalculationFailure,

// Lineage
recordLineage, recordLineageChain,

// Validation
TraceValidator, validateExecutionTrace,
type TraceValidationError, type TraceValidationResult,

// Serialization
serializeEvent, serializeTrace, traceToJson,

// Educational adapter
EducationalTraceAdapter,
type TraceWorkflowPresentation, type TraceStepPresentation,
type TraceEventPresentation, type TraceValuePresentation,
type TraceErrorPresentation, type TraceLineagePresentation,
```

## D. Trace Context Lifecycle

1. **Create:** `createTraceContext({ workflowId, recordingPolicy })` — generates `traceId` and `executionId`, creates a `TraceCollector` bound to the context.
2. **Child context:** `createChildContext(parent, childWorkflowId)` — shares `traceId` and `collector`, assigns new `executionId`, records `parentExecutionId` link. Used by `resolveNutrientRequirements` for the nested Animal Status workflow.
3. **Record:** `collector.add(event)`, `collector.addValue(value)`, `collector.addLineage(link)`, `collector.addInstrumentationError(error)`.
4. **Assemble:** `collector.assembleTrace({ traceId, workflowId, executionId, status })` — produces a serializable `ExecutionTrace` snapshot.
5. **Validate:** `TraceValidator.validate(trace)` — returns `TraceValidationResult` with errors, warnings, status.
6. **Serialize:** `serializeTrace(trace)` / `traceToJson(trace)` — JSON-safe output.

## E. Educational Trace Adapter

`EducationalTraceAdapter.toPresentation(trace, workflowName?)` converts an `ExecutionTrace` into a presentation model suitable for W6/W7 rendering:

- `TraceWorkflowPresentation` — trace identity, status, steps, values, lineage, instrumentation errors
- `TraceStepPresentation` — per-step: step ID, number, title, category, status, events, inputs, outputs, actual values, errors
- `TraceEventPresentation` — flattened event fields
- `TraceValuePresentation` — traced value with provenance and presentation metadata
- `TraceLineagePresentation` — lineage link with resolved from/to value presentations

`lineageChainFor(trace, finalValueId)` walks backward from a final value following incoming lineage links, returning an origin-to-final chain suitable for worked-example rendering.

## F. Verification

| Check                      | Result                                                                                    |
| -------------------------- | ----------------------------------------------------------------------------------------- |
| Typecheck (`tsc --noEmit`) | Pass                                                                                      |
| Tests (vitest)             | 33 new trace tests pass; 1005/1005 total core tests pass                                  |
| Trace validation           | Well-formed traces validate; missing traceId rejected; truncation warnings reported       |
| Backward compatibility     | All existing domain tests pass unchanged; opt-in tracing adds zero overhead when disabled |
| Prettier format check      | Pass (new files)                                                                          |
| `git diff --check`         | Clean (no trailing whitespace in new files)                                               |

## G. Files Created

| File                                                             | Purpose                                                                                           |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `packages/core/calc/workflow/trace/trace-event.ts`               | Event schemas and types                                                                           |
| `packages/core/calc/workflow/trace/trace-context.ts`             | Trace context, recording policy, factory, redaction, type guard                                   |
| `packages/core/calc/workflow/trace/trace-collector.ts`           | Bounded event collector with truncation, assembly, serialization                                  |
| `packages/core/calc/workflow/trace/trace-provenance.ts`          | Four-way provenance helpers and value recorder                                                    |
| `packages/core/calc/workflow/trace/trace-calculation.ts`         | Calculation recording (operands, substitutions, intermediates, final results)                     |
| `packages/core/calc/workflow/trace/trace-lineage.ts`             | Lineage link and chain recording                                                                  |
| `packages/core/calc/workflow/trace/trace-validator.ts`           | Trace validation: identity, steps, sequence, transitions, provenance                              |
| `packages/core/calc/workflow/trace/trace-serializer.ts`          | JSON-safe trace serialization                                                                     |
| `packages/core/calc/workflow/trace/educational-trace-adapter.ts` | Trace → presentation model adapter                                                                |
| `packages/core/calc/workflow/trace/index.ts`                     | Public API barrel exports                                                                         |
| `packages/core/test/trace.test.ts`                               | 33 tests: context, collector, validator, calculation, lineage, provenance, adapter, serialization |
| `packages/core/calc/consumption/calculator.ts`                   | Instrumented with `recordCalculation` (modified)                                                  |
| `packages/core/calc/consumption/resolver.ts`                     | Instrumented with provenance recording (modified)                                                 |
| `packages/core/calc/consumption/workflow.ts`                     | Instrumented with step events (modified)                                                          |
| `packages/core/calc/requirements/resolver.ts`                    | Instrumented with provenance recording (modified)                                                 |
| `packages/core/calc/requirements/workflow.ts`                    | Instrumented with step events + child context (modified)                                          |
| `packages/core/calc/animal-status/engine.ts`                     | Instrumented with step events + calculations (modified)                                           |
| `packages/core/calc/animal-status/horse/resolver.ts`             | Instrumented with calculation recording (modified)                                                |

## H. Next Phases

- **W6 Web/PDF** — Web-based workflow representations and PDF study guides using the `EducationalTraceAdapter` presentation model.
- **W7 Integration/Migration** — Synchronize documentation across AGENTS.md, ROADMAP.md, workflow docs, and generated artifacts; resolve inconsistencies.
