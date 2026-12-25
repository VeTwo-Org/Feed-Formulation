// calc/consumption/errors.ts
var ConsumptionError = class extends Error {
  code;
  details;
  constructor(code, message, details = {}) {
    super(message);
    this.name = "ConsumptionError";
    this.code = code;
    this.details = details;
  }
  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      details: this.details
    };
  }
};
var InvalidConsumptionDataError = class extends ConsumptionError {
  constructor(species, field, reason, value) {
    super(
      "INVALID_CONSUMPTION_DATA",
      `Invalid consumption data for species "${species}" at field "${field}": ${reason}`,
      { species, field, reason, value }
    );
  }
};
var UnknownHorseStatusError = class extends ConsumptionError {
  constructor(statusId, availableStatuses) {
    super(
      "HORSE_STATUS_NOT_FOUND",
      `Horse status "${statusId}" is not supported. Available statuses: ${availableStatuses.join(", ")}`,
      { statusId, availableStatuses }
    );
  }
};
var MissingTotalConsumptionError = class extends ConsumptionError {
  constructor(statusId) {
    super(
      "MISSING_TOTAL_CONSUMPTION",
      `Missing "total" consumption range for horse status "${statusId}"`,
      { statusId }
    );
  }
};
var InvalidConsumptionRangeError = class extends ConsumptionError {
  constructor(statusId, field, reason, value) {
    super(
      "INVALID_CONSUMPTION_RANGE",
      `Invalid consumption range for horse status "${statusId}" at field "${field}": ${reason}`,
      { statusId, field, reason, value }
    );
  }
};
var ConsumptionDataLoadError = class extends ConsumptionError {
  constructor(message, details = {}, cause) {
    super("CONSUMPTION_DATA_LOAD_ERROR", message, { ...details, cause });
  }
};
var UnsupportedConsumptionSpeciesError = class extends ConsumptionError {
  constructor(species, supported) {
    super(
      "UNSUPPORTED_SPECIES",
      `Species "${species}" is not supported for consumption. Supported species: ${supported.join(", ")}`,
      { species, supported }
    );
  }
};
var InvalidConsumptionWeightError = class extends ConsumptionError {
  constructor(field, reason, value) {
    super(
      "INVALID_CONSUMPTION_WEIGHT",
      `Invalid weight at field "${field}": ${reason}`,
      { field, reason, value }
    );
  }
};

// ../feed-data-horse/dist/index.js
var consumption = {
  "adult_average": {
    "concentrate": [
      0,
      0.5
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.5,
      2
    ]
  },
  "adult_high": {
    "concentrate": [
      0.25,
      0.75
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.75,
      2.25
    ]
  },
  "adult_minimum": {
    "concentrate": [
      0,
      0
    ],
    "forage": [
      1.5,
      1.75
    ],
    "total": [
      1.5,
      1.75
    ]
  },
  "growing_12m": {
    "concentrate": [
      1,
      2
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      2,
      3
    ]
  },
  "growing_18m": {
    "concentrate": [
      1,
      1.5
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      2,
      2.5
    ]
  },
  "growing_18m_light": {
    "concentrate": [
      1,
      1.75
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      2,
      2.75
    ]
  },
  "growing_18m_moderate": {
    "concentrate": [
      1.25,
      2
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      2.25,
      3
    ]
  },
  "growing_24m": {
    "concentrate": [
      1,
      1.5
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      1.75,
      2.5
    ]
  },
  "growing_24m_heavy": {
    "concentrate": [
      1.25,
      2
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      2.25,
      3
    ]
  },
  "growing_24m_light": {
    "concentrate": [
      1,
      1.5
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      2,
      2.5
    ]
  },
  "growing_24m_moderate": {
    "concentrate": [
      1,
      1.75
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      2,
      2.75
    ]
  },
  "growing_24m_very_heavy": {
    "concentrate": [
      1.5,
      2.25
    ],
    "forage": [
      0.75,
      1.25
    ],
    "total": [
      2.25,
      3.25
    ]
  },
  "growing_4m": {
    "concentrate": [
      2,
      3
    ],
    "forage": [
      0.5,
      1
    ],
    "total": [
      2.5,
      3.5
    ]
  },
  "growing_6m": {
    "concentrate": [
      1.5,
      3
    ],
    "forage": [
      0.5,
      1
    ],
    "total": [
      2,
      3.5
    ]
  },
  "lactating_1m": {
    "concentrate": [
      1,
      2
    ],
    "forage": [
      1,
      2
    ],
    "total": [
      2,
      3.25
    ]
  },
  "lactating_2m": {
    "concentrate": [
      1,
      2
    ],
    "forage": [
      1,
      2
    ],
    "total": [
      2,
      3.25
    ]
  },
  "lactating_3m": {
    "concentrate": [
      0.5,
      1.5
    ],
    "forage": [
      1,
      2
    ],
    "total": [
      2,
      2.75
    ]
  },
  "lactating_4m": {
    "concentrate": [
      0.25,
      1.25
    ],
    "forage": [
      1.25,
      2
    ],
    "total": [
      1.75,
      2.5
    ]
  },
  "lactating_5m": {
    "concentrate": [
      0.25,
      1
    ],
    "forage": [
      1.25,
      2
    ],
    "total": [
      1.75,
      2.25
    ]
  },
  "lactating_6m": {
    "concentrate": [
      0,
      0.75
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.5,
      2.25
    ]
  },
  "pregnant_10m": {
    "concentrate": [
      0.5,
      1
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      1.5,
      2
    ]
  },
  "pregnant_11m": {
    "concentrate": [
      0.75,
      1.25
    ],
    "forage": [
      1,
      1.25
    ],
    "total": [
      1.75,
      2.25
    ]
  },
  "pregnant_1m": {
    "concentrate": [
      0,
      0.5
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.5,
      2
    ]
  },
  "pregnant_2m": {
    "concentrate": [
      0,
      0.5
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.5,
      2
    ]
  },
  "pregnant_3m": {
    "concentrate": [
      0,
      0.5
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.5,
      2
    ]
  },
  "pregnant_4m": {
    "concentrate": [
      0,
      0.5
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.5,
      2
    ]
  },
  "pregnant_5m": {
    "concentrate": [
      0.25,
      0.5
    ],
    "forage": [
      1.25,
      1.75
    ],
    "total": [
      1.5,
      2
    ]
  },
  "pregnant_6m": {
    "concentrate": [
      0.25,
      0.5
    ],
    "forage": [
      1.25,
      1.75
    ],
    "total": [
      1.5,
      2
    ]
  },
  "pregnant_7m": {
    "concentrate": [
      0.25,
      0.75
    ],
    "forage": [
      1.25,
      1.75
    ],
    "total": [
      1.75,
      2.25
    ]
  },
  "pregnant_8m": {
    "concentrate": [
      0.25,
      0.75
    ],
    "forage": [
      1.25,
      1.75
    ],
    "total": [
      1.75,
      2.25
    ]
  },
  "pregnant_9m": {
    "concentrate": [
      0.5,
      1
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      1.5,
      2
    ]
  },
  "stallions_breeding": {
    "concentrate": [
      0.5,
      1.25
    ],
    "forage": [
      1.25,
      2
    ],
    "total": [
      1.75,
      2.5
    ]
  },
  "stallions_nonbreeding": {
    "concentrate": [
      0,
      0.5
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.5,
      2
    ]
  },
  "working_heavy": {
    "concentrate": [
      1,
      2
    ],
    "forage": [
      0.75,
      1.5
    ],
    "total": [
      2,
      3
    ]
  },
  "working_light": {
    "concentrate": [
      0.5,
      1
    ],
    "forage": [
      1,
      2
    ],
    "total": [
      1.5,
      2.5
    ]
  },
  "working_moderate": {
    "concentrate": [
      0.75,
      1.5
    ],
    "forage": [
      1,
      2
    ],
    "total": [
      1.75,
      2.5
    ]
  },
  "working_very_heavy": {
    "concentrate": [
      1.5,
      2.25
    ],
    "forage": [
      0.75,
      1.25
    ],
    "total": [
      2.25,
      3.25
    ]
  }
};

// calc/consumption/provider.ts
var SPECIES = "horse";
function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function validateRange(statusId, field, range) {
  if (!Array.isArray(range)) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `expected an array of two numbers, received ${JSON.stringify(range)}`,
      range
    );
  }
  if (range.length !== 2) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `expected exactly two values, received ${range.length}`,
      range
    );
  }
  const [lowEnd, highEnd] = range;
  if (!isFiniteNumber(lowEnd)) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `low-end value must be a finite number, received ${JSON.stringify(lowEnd)}`,
      lowEnd
    );
  }
  if (!isFiniteNumber(highEnd)) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `high-end value must be a finite number, received ${JSON.stringify(highEnd)}`,
      highEnd
    );
  }
  if (lowEnd < 0) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `low-end value must be non-negative, received ${lowEnd}`,
      lowEnd
    );
  }
  if (highEnd < 0) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `high-end value must be non-negative, received ${highEnd}`,
      highEnd
    );
  }
  if (lowEnd > highEnd) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `low-end ${lowEnd} exceeds high-end ${highEnd} (reversed range)`,
      range
    );
  }
  return [lowEnd, highEnd];
}
function validateEntry(statusId, entry) {
  if (!isPlainObject(entry)) {
    throw new InvalidConsumptionDataError(
      SPECIES,
      `$.${statusId}`,
      "expected an object with forage/concentrate/total ranges",
      entry
    );
  }
  const raw = entry;
  if (!("total" in raw)) {
    throw new MissingTotalConsumptionError(statusId);
  }
  const forage = validateRange(statusId, "forage", raw.forage);
  const concentrate = validateRange(statusId, "concentrate", raw.concentrate);
  const [lowEnd, highEnd] = validateRange(statusId, "total", raw.total);
  const total = [lowEnd, highEnd];
  return Object.freeze({
    forage,
    concentrate,
    total
  });
}
function validateHorseConsumptionData(raw) {
  if (!isPlainObject(raw)) {
    throw new InvalidConsumptionDataError(
      SPECIES,
      "$",
      "expected an object of Horse statuses",
      raw
    );
  }
  const data = /* @__PURE__ */ new Map();
  for (const [statusId, entry] of Object.entries(raw)) {
    if (typeof statusId !== "string" || statusId.length === 0) {
      throw new InvalidConsumptionDataError(
        SPECIES,
        `$["${String(statusId)}"]`,
        "status id must be a non-empty string",
        statusId
      );
    }
    if (data.has(statusId)) {
      throw new InvalidConsumptionDataError(
        SPECIES,
        `$.${statusId}`,
        "duplicate status entry",
        entry
      );
    }
    data.set(statusId, validateEntry(statusId, entry));
  }
  if (data.size === 0) {
    throw new InvalidConsumptionDataError(
      SPECIES,
      "$",
      "dataset contains no Horse statuses",
      raw
    );
  }
  return Object.freeze(data);
}
function loadCanonicalHorseConsumption() {
  try {
    const data = validateHorseConsumptionData(consumption);
    const plain = {};
    for (const [key, value] of data) {
      plain[key] = value;
    }
    return Object.freeze(plain);
  } catch (error) {
    if (error instanceof ConsumptionError) {
      throw error;
    }
    throw new ConsumptionDataLoadError(
      `Failed to load canonical Horse Consumption data: ${String(error)}`,
      {},
      error
    );
  }
}
var HorseConsumptionProvider = class _HorseConsumptionProvider {
  data;
  constructor(raw) {
    this.data = validateHorseConsumptionData(raw);
  }
  /** Build a provider pre-populated with the canonical Horse Consumption
   *  dataset from @vetwo/feed-data-horse. */
  static fromCanonical() {
    return new _HorseConsumptionProvider(loadCanonicalHorseConsumption());
  }
  /** List all supported Horse status identifiers, sorted. */
  listHorseStatuses() {
    return [...this.data.keys()].sort();
  }
  /** Check whether a Horse status id is supported. */
  hasHorseStatus(statusId) {
    return this.data.has(statusId);
  }
  /** Retrieve the total consumption range for a Horse status.
   *
   *  Returns the source values exactly as stored (percent of body weight).
   *  No division by 100 or other conversion is applied; that belongs to the
   *  future DFI calculation layer.
   *
   *  @param statusId — Horse status id (e.g. "adult_average")
   *  @returns { lowEnd, highEnd } consumption percentages of body weight
   *  @throws UnknownHorseStatusError when the status id is not supported
   */
  getTotalConsumption(statusId) {
    if (typeof statusId !== "string" || statusId.length === 0) {
      throw new UnknownHorseStatusError(statusId, this.listHorseStatuses());
    }
    const entry = this.data.get(statusId);
    if (!entry) {
      throw new UnknownHorseStatusError(statusId, this.listHorseStatuses());
    }
    return { lowEnd: entry.total[0], highEnd: entry.total[1] };
  }
};

// calc/workflow/trace/trace-context.ts
function redactValue(policy, key, value) {
  if (policy.redactFields.has(key)) {
    return "[REDACTED]";
  }
  if (policy.redactValues && !policy.allowScientificInputs) {
    return "[REDACTED]";
  }
  return value;
}
function isTracingEnabled(context) {
  return !!context && context.enabled === true;
}

// calc/workflow/trace/trace-provenance.ts
function recordProvenanceValue(options) {
  const { context } = options;
  if (!context.enabled) {
    return false;
  }
  const safeValue = redactValue(
    context.recordingPolicy,
    options.key ?? options.valueId,
    options.actualValue
  );
  const value = {
    valueId: options.valueId,
    actualValue: safeValue,
    type: options.type,
    unit: options.unit,
    provenance: options.provenance,
    producingStepId: options.producingStepId,
    consumingStepIds: options.consumingStepIds ? Array.from(options.consumingStepIds) : []
  };
  return context.collector.addValue(value);
}
function generatedProvenance(fields) {
  return {
    category: "generated",
    sourceName: fields.sourceName,
    sourcePath: fields.sourcePath,
    datasetId: fields.datasetId,
    provider: fields.provider,
    lookupKey: fields.lookupKey,
    field: fields.field,
    recordId: fields.recordId,
    species: fields.species,
    status: fields.status,
    unit: fields.unit
  };
}
function runtimeProvenance(fields) {
  return {
    category: "runtime",
    sourceName: fields.sourceName,
    sourcePath: fields.sourcePath,
    lookupKey: fields.lookupKey,
    field: fields.field,
    recordId: fields.recordId,
    species: fields.species,
    status: fields.status,
    unit: fields.unit
  };
}

// calc/workflow/trace/trace-calculation.ts
function recordCalculation(options) {
  const { context } = options;
  if (!context.enabled) {
    return false;
  }
  const operandsData = {};
  const operandUnitsData = {};
  const substitutedData = {};
  const operandValueIds = [];
  for (const [symbol, value] of options.operands) {
    const valueId = `calc:${options.formulaId}:operand:${symbol}`;
    operandsData[symbol] = value;
    if (options.operandUnits?.has(symbol)) {
      operandUnitsData[symbol] = options.operandUnits.get(symbol);
    }
    substitutedData[symbol] = redactValue(
      context.recordingPolicy,
      valueId,
      options.substitutedValues.get(symbol) ?? value
    );
    operandValueIds.push(valueId);
    context.collector.addValue({
      valueId,
      actualValue: redactValue(context.recordingPolicy, valueId, value),
      type: typeof value,
      unit: options.operandUnits?.get(symbol),
      provenance: {
        category: "runtime",
        sourceName: "domain-calculation-operand",
        field: symbol
      },
      producingStepId: options.stepId,
      consumingStepIds: [options.stepId].filter(Boolean)
    });
  }
  const intermediateResultsData = options.intermediateResults?.map((ir, idx) => {
    const valueId = `calc:${options.formulaId}:intermediate:${idx}`;
    context.collector.addValue({
      valueId,
      actualValue: redactValue(context.recordingPolicy, valueId, ir.result),
      type: typeof ir.result,
      unit: ir.unit,
      provenance: {
        category: "derived",
        sourceName: `calculation:${options.formulaId}`,
        field: ir.label
      },
      producingStepId: options.stepId,
      consumingStepIds: [options.stepId].filter(Boolean)
    });
    return {
      label: ir.label,
      expression: ir.expression,
      result: redactValue(context.recordingPolicy, valueId, ir.result),
      unit: ir.unit
    };
  });
  const finalValueId = `calc:${options.formulaId}:result`;
  context.collector.addValue({
    valueId: finalValueId,
    actualValue: redactValue(context.recordingPolicy, finalValueId, options.finalResult),
    type: typeof options.finalResult,
    unit: options.outputUnit,
    provenance: {
      category: "derived",
      sourceName: `calculation:${options.formulaId}`,
      field: "result"
    },
    producingStepId: options.stepId,
    consumingStepIds: [options.stepId].filter(Boolean)
  });
  const data = {
    formulaId: options.formulaId,
    expression: options.expression,
    operands: operandsData,
    operandUnits: operandUnitsData,
    substitutedValues: substitutedData,
    intermediateResults: intermediateResultsData ?? [],
    finalResult: redactValue(
      context.recordingPolicy,
      finalValueId,
      options.finalResult
    ),
    outputUnit: options.outputUnit
  };
  return context.collector.add({
    eventId: crypto.randomUUID(),
    traceId: context.traceId,
    executionId: context.executionId,
    parentExecutionId: context.parentExecutionId,
    stepId: options.stepId,
    sequence: context.collector.getEventCount(),
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    category: "calculation",
    type: "calculation.completed",
    status: "completed",
    data,
    values: [],
    lineage: []
  });
}

// calc/consumption/resolver.ts
var SUPPORTED_SPECIES = ["horse"];
function resolveConsumptionRange(input, provider = HorseConsumptionProvider.fromCanonical(), traceContext) {
  const { species, status } = input;
  const enabled = isTracingEnabled(traceContext);
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "HORSE_DFI-02",
        title: "Resolve consumption range",
        operation: "resolveConsumptionRange"
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "dfi:input:species",
      actualValue: species,
      type: "string",
      key: "species",
      provenance: runtimeProvenance({
        sourceName: "caller input",
        field: "species"
      }),
      producingStepId: "HORSE_DFI-02"
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "dfi:input:status",
      actualValue: status,
      type: "string",
      key: "status",
      provenance: runtimeProvenance({
        sourceName: "caller input (resolved by resolveAnimalStatus)",
        field: "status"
      }),
      producingStepId: "HORSE_DFI-02"
    });
  }
  if (typeof species !== "string" || !SUPPORTED_SPECIES.includes(species)) {
    throw new UnsupportedConsumptionSpeciesError(species, SUPPORTED_SPECIES);
  }
  const { lowEnd, highEnd } = provider.getTotalConsumption(status);
  if (enabled) {
    recordProvenanceValue({
      context: traceContext,
      valueId: "dfi:lookup:totalRange",
      actualValue: { lowEnd, highEnd, unit: "%" },
      type: "object",
      key: "consumptionRange",
      provenance: generatedProvenance({
        sourceName: "@vetwo/feed-data-horse/consumption.json",
        sourcePath: "packages/feed-data-horse/consumption.json",
        provider: "HorseConsumptionProvider.fromCanonical",
        lookupKey: status,
        recordId: status,
        species: "horse",
        unit: "%"
      }),
      producingStepId: "HORSE_DFI-02",
      consumingStepIds: ["HORSE_DFI-03"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "HORSE_DFI-02",
        output: { lowEnd, highEnd, unit: "%" }
      }
    });
  }
  return Object.freeze({ lowEnd, highEnd, unit: "%" });
}

// calc/consumption/calculator.ts
import { Quantity } from "@vetwo/units";
function isFiniteNumber2(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function validateWeight(weightKg) {
  if (!isFiniteNumber2(weightKg)) {
    throw new InvalidConsumptionWeightError(
      "weightKg",
      `expected a finite number, received ${JSON.stringify(weightKg)}`,
      weightKg
    );
  }
  if (weightKg <= 0) {
    throw new InvalidConsumptionWeightError(
      "weightKg",
      `must be greater than zero, received ${weightKg}`,
      weightKg
    );
  }
  return weightKg;
}
function validateRange2(range) {
  if (range === null || typeof range !== "object" || Array.isArray(range)) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range",
      "expected a consumption range object",
      range
    );
  }
  const r = range;
  if (!isFiniteNumber2(r.lowEnd)) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.lowEnd",
      `expected a finite number, received ${JSON.stringify(r.lowEnd)}`,
      r.lowEnd
    );
  }
  if (!isFiniteNumber2(r.highEnd)) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.highEnd",
      `expected a finite number, received ${JSON.stringify(r.highEnd)}`,
      r.highEnd
    );
  }
  if (r.lowEnd < 0) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.lowEnd",
      `must be non-negative, received ${r.lowEnd}`,
      r.lowEnd
    );
  }
  if (r.highEnd < 0) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.highEnd",
      `must be non-negative, received ${r.highEnd}`,
      r.highEnd
    );
  }
  if (r.lowEnd > r.highEnd) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range",
      `low-end ${r.lowEnd} exceeds high-end ${r.highEnd} (reversed range)`,
      [r.lowEnd, r.highEnd]
    );
  }
  if (r.unit !== "%") {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.unit",
      `expected "%", received ${JSON.stringify(r.unit)}`,
      r.unit
    );
  }
  return Object.freeze({
    lowEnd: r.lowEnd,
    highEnd: r.highEnd,
    unit: "%"
  });
}
function calculateDailyFeedIntake(input, traceContext) {
  const enabled = isTracingEnabled(traceContext);
  const weightKg = validateWeight(input.weightKg);
  const range = validateRange2(input.range);
  if (enabled) {
    recordCalculation({
      context: traceContext,
      stepId: "HORSE_DFI-03",
      formulaId: "HORSE_DFI-FORMULA-01",
      expression: "DFI = (consumption / 100) \xD7 weight",
      operands: /* @__PURE__ */ new Map([
        ["consumptionLow", range.lowEnd],
        ["consumptionHigh", range.highEnd],
        ["weightKg", weightKg]
      ]),
      operandUnits: /* @__PURE__ */ new Map([
        ["consumptionLow", "%"],
        ["consumptionHigh", "%"],
        ["weightKg", "kg"]
      ]),
      substitutedValues: /* @__PURE__ */ new Map([
        ["consumptionLow", range.lowEnd],
        ["consumptionHigh", range.highEnd],
        ["weightKg", weightKg]
      ]),
      intermediateResults: [
        {
          label: "lowEndFraction",
          expression: "Quantity.of(consumptionLow, '%').toBase().value",
          result: Quantity.of(range.lowEnd, "%").toBase().value,
          unit: "fraction"
        },
        {
          label: "highEndFraction",
          expression: "Quantity.of(consumptionHigh, '%').toBase().value",
          result: Quantity.of(range.highEnd, "%").toBase().value,
          unit: "fraction"
        },
        {
          label: "lowEndDFI",
          expression: "lowEndFraction * weightKg",
          result: Quantity.of(range.lowEnd, "%").toBase().value * weightKg,
          unit: "kg/day"
        },
        {
          label: "highEndDFI",
          expression: "highEndFraction * weightKg",
          result: Quantity.of(range.highEnd, "%").toBase().value * weightKg,
          unit: "kg/day"
        }
      ],
      finalResult: {
        lowEnd: Quantity.of(range.lowEnd, "%").toBase().value * weightKg,
        highEnd: Quantity.of(range.highEnd, "%").toBase().value * weightKg,
        unit: "kg/day"
      },
      outputUnit: "kg/day",
      producingStepId: "HORSE_DFI-03"
    });
  }
  const lowFraction = Quantity.of(range.lowEnd, "%").toBase().value;
  const highFraction = Quantity.of(range.highEnd, "%").toBase().value;
  return Object.freeze({
    lowEnd: lowFraction * weightKg,
    highEnd: highFraction * weightKg,
    unit: "kg/day"
  });
}

// calc/consumption/workflow.ts
function dailyFeedIntake(input, traceContext) {
  const { species, status, weightKg } = input;
  const enabled = isTracingEnabled(traceContext);
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "workflow",
      type: "workflow.started",
      status: "started",
      data: {
        workflowId: "HORSE_DFI",
        title: "Horse Daily Feed Intake",
        inputs: { species, status, weightKg }
      }
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: { stepId: "HORSE_DFI-01", title: "Validate species" }
    });
  }
  if (typeof species !== "string" || species !== "horse") {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "HORSE_DFI-01",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: { stepId: "HORSE_DFI-01", reason: "unsupported species", species },
        error: {
          category: "validation",
          code: "UNSUPPORTED_SPECIES",
          message: `Species "${species}" is not supported for consumption. Supported species: horse`,
          stepId: "HORSE_DFI-01",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    throw new UnsupportedConsumptionSpeciesError(species, ["horse"]);
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: { stepId: "HORSE_DFI-01", result: "species cleared: horse" }
    });
  }
  const consumptionRange = resolveConsumptionRange({ species, status }, void 0, traceContext);
  const dfi = calculateDailyFeedIntake({ range: consumptionRange, weightKg }, traceContext);
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-04",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "HORSE_DFI-04",
        result: {
          species,
          statusId: status,
          weightKg,
          consumptionRange,
          dailyFeedIntake: dfi
        }
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "workflow",
      type: "workflow.completed",
      status: "completed",
      data: {
        workflowId: "HORSE_DFI",
        output: {
          species,
          statusId: status,
          weightKg,
          consumptionRange,
          dailyFeedIntake: dfi
        }
      }
    });
  }
  return Object.freeze({
    species,
    statusId: status,
    weightKg,
    consumptionRange,
    dailyFeedIntake: dfi
  });
}
export {
  ConsumptionDataLoadError,
  ConsumptionError,
  HorseConsumptionProvider,
  InvalidConsumptionDataError,
  InvalidConsumptionRangeError,
  InvalidConsumptionWeightError,
  MissingTotalConsumptionError,
  UnknownHorseStatusError,
  UnsupportedConsumptionSpeciesError,
  calculateDailyFeedIntake,
  dailyFeedIntake,
  loadCanonicalHorseConsumption,
  resolveConsumptionRange
};
//# sourceMappingURL=index.js.map