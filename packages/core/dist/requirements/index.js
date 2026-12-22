// calc/requirements/types.ts
function recordKey(weightKg, statusId) {
  const w = weightKg === undefined ? "n/a" : String(weightKg);
  return `${w}|${statusId}`;
}
function parseRecordKey(key) {
  const pipe = key.indexOf("|");
  const w = key.slice(0, pipe);
  const statusId = key.slice(pipe + 1);
  return {
    weightKg: w === "n/a" ? undefined : Number(w),
    statusId
  };
}
// ../../node_modules/.pnpm/@vetwo+units@1.0.0/node_modules/@vetwo/units/dist/index.js
var UnitEngineError = class extends Error {
  constructor(message) {
    super(message);
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
};
var UnitMismatchError = class extends UnitEngineError {
  constructor(a, b) {
    super(`Unit mismatch: cannot combine "${a}" with "${b}" (different dimensions).`);
  }
};
var UnsupportedUnitError = class extends UnitEngineError {
  constructor(symbol) {
    super(`Unsupported or unknown unit: "${symbol}".`);
  }
};
var DimensionError = class extends UnitEngineError {
  constructor(expected, actual) {
    super(`Dimension error: expected "${expected}", got "${actual}".`);
  }
};
var ConversionError = class extends UnitEngineError {
  constructor(from, to, reason) {
    super(`Cannot convert "${from}" -> "${to}"${reason ? `: ${reason}` : ""}.`);
  }
};
var ImpossibleConversionError = class extends UnitEngineError {
  constructor(from, to) {
    super(`Impossible conversion: "${from}" and "${to}" do not share a dimension and no calculation rule bridges them.`);
  }
};
var RuleNotFoundError = class extends UnitEngineError {
  constructor(ruleKey) {
    super(`No calculation rule registered for "${ruleKey}".`);
  }
};
var InvalidDimensionError = class extends UnitEngineError {
  constructor(reason) {
    super(`Invalid dimension: ${reason}.`);
  }
};
var InvalidUnitError = class extends UnitEngineError {
  constructor(reason) {
    super(`Invalid unit: ${reason}.`);
  }
};
var DivisionByZeroError = class extends UnitEngineError {
  constructor(message) {
    super(message ?? "Division by zero: cannot divide a quantity by zero or a zero-valued quantity.");
  }
};
var MAX_ERROR_INPUT_ECHO = 200;
var InvalidUnitExpressionError = class extends UnitEngineError {
  expression;
  position;
  constructor(expression, reason, position) {
    const shown = expression.length > MAX_ERROR_INPUT_ECHO ? `${expression.slice(0, MAX_ERROR_INPUT_ECHO)}…` : expression;
    super(`Invalid unit expression "${shown}"${position !== undefined ? ` at position ${position}` : ""}: ${reason}.`);
    this.expression = expression;
    this.position = position;
  }
};
var InvalidAffineOperationError = class extends UnitEngineError {
  constructor(operation, reason) {
    super(`Invalid affine operation "${operation}": ${reason}.`);
  }
};
var UnsupportedTransformationError = class extends UnitEngineError {
  constructor(transformation, reason) {
    super(`Unsupported transformation "${transformation}"${reason ? `: ${reason}` : ""}.`);
  }
};
var ExpressionError = class extends UnitEngineError {
  constructor(message) {
    super(message);
  }
};
var UnknownVariableError = class extends UnitEngineError {
  variable;
  constructor(variable2) {
    super(`Unknown variable "${variable2}": no Quantity binding in the evaluation context.`);
    this.variable = variable2;
  }
};
var ExpressionLimitError = class extends UnitEngineError {
  constructor(message) {
    super(message);
  }
};
var IncompatibleQuantityKindError = class extends UnitEngineError {
  constructor(a, b, policy) {
    super(`Incompatible quantity kinds "${a ?? "unknown"}" and "${b ?? "unknown"}" under semantic policy "${policy}".`);
  }
};
var MissingSemanticContextError = class extends UnitEngineError {
  constructor(kind, what) {
    super(`Semantic conversion of kind "${kind}" requires explicit context (${what}), which was not provided.`);
  }
};
var UnsupportedSemanticConversionError = class extends UnitEngineError {
  constructor(from, to) {
    super(`No semantic conversion from kind "${from}" to kind "${to}".`);
  }
};
var DIMENSIONLESS = Object.freeze({});
var DIMENSION_ID_PATTERN = /^[A-Za-z][A-Za-z0-9_]*$/;
var DimensionRegistry = class {
  defs = /* @__PURE__ */ new Map;
  constructor(seed2 = defaultDimensionRegistry.list()) {
    for (const def of seed2)
      this.register(def.id, def.name);
  }
  register(id, name) {
    assertValidDimensionId(id);
    const existing = this.defs.get(id);
    if (existing !== undefined) {
      throw new InvalidDimensionError(`dimension id "${id}" is already registered as "${existing}"`);
    }
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new InvalidDimensionError("dimension name must be a non-empty string");
    }
    this.defs.set(id, name.trim());
  }
  has(id) {
    return this.defs.has(id);
  }
  getName(id) {
    return this.defs.get(id) ?? "";
  }
  list() {
    return [...this.defs.entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.id.localeCompare(b.id));
  }
  normalize(vector) {
    const result = {};
    for (const id of Object.keys(vector)) {
      assertValidDimensionId(id);
      if (!this.defs.has(id)) {
        throw new InvalidDimensionError(`unregistered dimension id "${id}"`);
      }
      const exp = vector[id];
      if (!Number.isInteger(exp)) {
        throw new InvalidDimensionError(`exponent for "${id}" must be an integer, got ${String(exp)}`);
      }
      if (exp !== 0)
        result[id] = exp;
    }
    const frozen = Object.freeze(result);
    return internDimension(frozen);
  }
};
function assertValidDimensionId(id) {
  if (typeof id !== "string" || !DIMENSION_ID_PATTERN.test(id)) {
    throw new InvalidDimensionError(`"${String(id)}" is not a valid dimension id (expected /^[A-Za-z][A-Za-z0-9_]*$/)`);
  }
}
var defaultDimensionRegistry = new DimensionRegistry([]);
function seed(registry, id, name) {
  registry.register(id, name);
}
seed(defaultDimensionRegistry, "M", "Mass");
seed(defaultDimensionRegistry, "L", "Length");
seed(defaultDimensionRegistry, "T", "Time");
seed(defaultDimensionRegistry, "Temp", "Temperature");
seed(defaultDimensionRegistry, "Substance", "Amount of substance");
seed(defaultDimensionRegistry, "I", "Electric current");
seed(defaultDimensionRegistry, "J", "Luminous intensity");
seed(defaultDimensionRegistry, "E", "Energy");
seed(defaultDimensionRegistry, "C", "Currency");
seed(defaultDimensionRegistry, "N", "Count / biological activity");
seed(defaultDimensionRegistry, "Info", "Information");
function defineDimension(vector) {
  return defaultDimensionRegistry.normalize(vector);
}
function dimensionKey(dim) {
  const keys = Object.keys(dim).sort();
  if (keys.length === 0)
    return "1";
  let key = "";
  for (const k of keys)
    key += `${k}^${dim[k]}·`;
  return key.slice(0, -1);
}
function isDimensionless(dim) {
  return dimensionKey(dim) === "1";
}
function dimensionsEqual(a, b) {
  return dimensionKey(a) === dimensionKey(b);
}
var dimensionInternCache = /* @__PURE__ */ new Map;
var MAX_INTERN = 1000;
function internDimension(dim) {
  const key = dimensionKey(dim);
  const cached = dimensionInternCache.get(key);
  if (cached)
    return cached;
  if (dimensionInternCache.size >= MAX_INTERN) {
    const first = dimensionInternCache.keys().next().value;
    if (first)
      dimensionInternCache.delete(first);
  }
  dimensionInternCache.set(key, dim);
  return dim;
}
dimensionInternCache.set("1", DIMENSIONLESS);
function multiplyDim(a, b) {
  const result = { ...a };
  for (const k of Object.keys(b)) {
    const exp = (result[k] ?? 0) + (b[k] ?? 0);
    if (exp === 0)
      delete result[k];
    else
      result[k] = exp;
  }
  return internDimension(Object.freeze(result));
}
function divideDim(a, b) {
  const result = { ...a };
  for (const k of Object.keys(b)) {
    const exp = (result[k] ?? 0) - (b[k] ?? 0);
    if (exp === 0)
      delete result[k];
    else
      result[k] = exp;
  }
  return internDimension(Object.freeze(result));
}
function powDim(a, power2) {
  if (!Number.isInteger(power2)) {
    throw new InvalidDimensionError(`power must be an integer, got ${power2}`);
  }
  if (power2 === 0)
    return DIMENSIONLESS;
  const result = {};
  for (const k of Object.keys(a)) {
    const exp = (a[k] ?? 0) * power2;
    if (exp !== 0)
      result[k] = exp;
  }
  return internDimension(Object.freeze(result));
}
function rootDim(a, degree) {
  if (!Number.isInteger(degree) || degree <= 0) {
    throw new InvalidDimensionError(`root degree must be a positive integer, got ${degree}`);
  }
  const result = {};
  for (const k of Object.keys(a)) {
    const exp = a[k] ?? 0;
    if (exp % degree !== 0) {
      throw new DimensionError(dimensionKey(DIMENSIONLESS), `${dimensionKey(a)}^(1/${degree})`);
    }
    result[k] = exp / degree;
  }
  return internDimension(Object.freeze(result));
}
function seededDim(id) {
  return defaultDimensionRegistry.normalize({ [id]: 1 });
}
var Dim = Object.freeze({
  Dimensionless: DIMENSIONLESS,
  Mass: seededDim("M"),
  Length: seededDim("L"),
  Time: seededDim("T"),
  Temperature: seededDim("Temp"),
  Substance: seededDim("Substance"),
  Current: seededDim("I"),
  LuminousIntensity: seededDim("J"),
  Energy: seededDim("E"),
  Currency: seededDim("C"),
  Count: seededDim("N"),
  Information: seededDim("Info")
});
var NumericalError = class extends UnitEngineError {
  constructor(message) {
    super(message);
  }
};
var defaultNumericalPolicy = {
  requireFinite: false,
  allowNaN: true,
  allowInfinity: true,
  defaultAbsoluteTolerance: 1e-12,
  defaultRelativeTolerance: 1e-9,
  preserveNegativeZero: true
};
var activePolicy = { ...defaultNumericalPolicy };
function classifyNumber(value) {
  if (typeof value !== "number")
    return "non-number";
  if (Number.isNaN(value))
    return "nan";
  if (value === Infinity)
    return "infinity";
  if (value === -Infinity)
    return "neg-infinity";
  if (Object.is(value, -0))
    return "neg-zero";
  return "finite";
}
function assertValidQuantityValue(value, policy = activePolicy) {
  const kind = classifyNumber(value);
  if (kind === "non-number")
    throw new NumericalError(`Quantity value must be a number, got ${typeof value}`);
  if (kind === "nan" && !policy.allowNaN)
    throw new NumericalError("NaN quantity values are not allowed by current numerical policy");
  if ((kind === "infinity" || kind === "neg-infinity") && !policy.allowInfinity) {
    throw new NumericalError(`${kind === "infinity" ? "Infinity" : "-Infinity"} quantity values are not allowed by current numerical policy`);
  }
  if (policy.requireFinite && kind !== "finite" && kind !== "neg-zero") {
    throw new NumericalError(`Quantity value must be finite, got ${String(value)}`);
  }
}
function approxEqual(a, b, opts = {}) {
  if (Number.isNaN(a) || Number.isNaN(b))
    return false;
  if (!Number.isFinite(a) || !Number.isFinite(b))
    return a === b;
  const absTol = opts.absoluteTolerance ?? opts.epsilon ?? defaultNumericalPolicy.defaultAbsoluteTolerance;
  const relTol = opts.relativeTolerance ?? defaultNumericalPolicy.defaultRelativeTolerance;
  const diff = Math.abs(a - b);
  if (diff <= absTol)
    return true;
  const maxAbs = Math.max(Math.abs(a), Math.abs(b));
  return diff <= relTol * maxAbs;
}
function checkFiniteResult(value, context, policy = activePolicy) {
  const kind = classifyNumber(value);
  if (kind === "finite" || kind === "neg-zero")
    return;
  if ((kind === "infinity" || kind === "neg-infinity") && policy.allowInfinity)
    return;
  if (kind === "nan" && policy.allowNaN)
    return;
  throw new NumericalError(`${context} produced non-finite result ${String(value)}; overflow or invalid operation`);
}
function roundValue(value, decimals, mode = "half-up") {
  if (!Number.isInteger(decimals) || decimals < 0) {
    throw new NumericalError(`decimals must be a non-negative integer, got ${decimals}`);
  }
  const factor = 10 ** decimals;
  switch (mode) {
    case "half-up": {
      return Math.sign(value) * Math.round(Math.abs(value) * factor) / factor;
    }
    case "half-even": {
      const scaled = value * factor;
      const sign = Math.sign(scaled);
      const abs = Math.abs(scaled);
      const floor = Math.floor(abs);
      const frac = abs - floor;
      let rounded;
      if (frac < 0.5)
        rounded = floor;
      else if (frac > 0.5)
        rounded = floor + 1;
      else
        rounded = floor % 2 === 0 ? floor : floor + 1;
      return sign * rounded / factor;
    }
    case "floor":
      return Math.floor(value * factor) / factor;
    case "ceil":
      return Math.ceil(value * factor) / factor;
    case "trunc":
      return Math.trunc(value * factor) / factor;
    default:
      throw new NumericalError(`Unknown rounding mode "${mode}"`);
  }
}
function p(symbol, name, factor, aliases = []) {
  return Object.freeze({ symbol, name, factor, aliases: Object.freeze([...aliases]) });
}
var STANDARD_PREFIXES = Object.freeze([
  p("Q", "quetta", 1e30),
  p("R", "ronna", 1e27),
  p("Y", "yotta", 1e24),
  p("Z", "zetta", 1e21),
  p("E", "exa", 1000000000000000000),
  p("P", "peta", 1000000000000000),
  p("T", "tera", 1000000000000),
  p("G", "giga", 1e9),
  p("M", "mega", 1e6),
  p("k", "kilo", 1000),
  p("h", "hecto", 100),
  p("da", "deca", 10),
  p("d", "deci", 0.1),
  p("c", "centi", 0.01),
  p("m", "milli", 0.001),
  p("µ", "micro", 0.000001, ["u", "μ"]),
  p("n", "nano", 1e-9),
  p("p", "pico", 1e-12),
  p("f", "femto", 1e-15),
  p("a", "atto", 1e-18),
  p("z", "zepto", 1e-21),
  p("y", "yocto", 1e-24),
  p("r", "ronto", 1e-27),
  p("q", "quecto", 1e-30)
]);
var PrefixRegistrationError = class extends UnitEngineError {
  constructor(message) {
    super(message);
  }
};
var PrefixRegistry = class {
  prefixes = /* @__PURE__ */ new Map;
  aliasIndex = /* @__PURE__ */ new Map;
  sortedPrefixes = [];
  constructor(seed2 = STANDARD_PREFIXES) {
    for (const prefix of seed2)
      this.register(prefix);
  }
  register(prefix) {
    if (!prefix.symbol || typeof prefix.symbol !== "string" || prefix.symbol.trim().length === 0) {
      throw new PrefixRegistrationError("Prefix symbol must be a non-empty string");
    }
    if (!prefix.name || typeof prefix.name !== "string" || prefix.name.trim().length === 0) {
      throw new PrefixRegistrationError(`Prefix "${prefix.symbol}" name must be non-empty`);
    }
    if (!Number.isFinite(prefix.factor) || prefix.factor === 0) {
      throw new PrefixRegistrationError(`Prefix "${prefix.symbol}" factor must be a finite non-zero number, got ${prefix.factor}`);
    }
    if (this.prefixes.has(prefix.symbol)) {
      throw new PrefixRegistrationError(`Prefix symbol "${prefix.symbol}" is already registered. Use a different symbol or unregister first.`);
    }
    for (const alias of prefix.aliases) {
      const existing = this.aliasIndex.get(alias);
      if (existing !== undefined) {
        throw new PrefixRegistrationError(`Prefix alias "${alias}" is already registered for prefix "${existing}". Cannot use for "${prefix.symbol}".`);
      }
      if (this.prefixes.has(alias)) {
        throw new PrefixRegistrationError(`Prefix alias "${alias}" is already a canonical prefix symbol. Cannot register as alias for "${prefix.symbol}".`);
      }
    }
    const frozen = Object.freeze({
      ...prefix,
      aliases: Object.freeze([...prefix.aliases])
    });
    this.prefixes.set(frozen.symbol, frozen);
    for (const alias of frozen.aliases)
      this.aliasIndex.set(alias, frozen.symbol);
    this.rebuildSorted();
    return frozen;
  }
  has(symbol) {
    return this.prefixes.has(symbol) || this.aliasIndex.has(symbol);
  }
  get(symbol) {
    const direct = this.prefixes.get(symbol);
    if (direct)
      return direct;
    const canonical = this.aliasIndex.get(symbol);
    if (canonical) {
      const resolved = this.prefixes.get(canonical);
      if (resolved)
        return resolved;
    }
    throw new PrefixRegistrationError(`Unknown prefix "${symbol}"`);
  }
  resolve(symbol) {
    return this.get(symbol);
  }
  list() {
    return [...this.prefixes.values()];
  }
  listSortedByLength() {
    return this.sortedPrefixes;
  }
  get size() {
    return this.prefixes.size;
  }
  rebuildSorted() {
    this.sortedPrefixes = Object.freeze([...this.prefixes.values()].sort((a, b) => b.symbol.length - a.symbol.length));
  }
};
var defaultPrefixRegistry = new PrefixRegistry;
function makeUnit(opts) {
  if (!opts.symbol || typeof opts.symbol !== "string" || opts.symbol.trim().length === 0) {
    throw new InvalidUnitError("Unit symbol must be a non-empty string");
  }
  if (!opts.dimension || typeof opts.dimension !== "object") {
    throw new InvalidUnitError("Unit dimension is required");
  }
  const symbol = opts.symbol;
  const id = opts.id ?? symbol;
  const name = opts.name ?? opts.label ?? symbol;
  const aliases = Object.freeze([...opts.aliases ?? []]);
  let conversion;
  if (opts.conversion !== undefined) {
    validateConversionDef(opts.conversion);
    conversion = opts.conversion;
  } else if (opts.toBaseFactor !== undefined) {
    if (!Number.isFinite(opts.toBaseFactor) || opts.toBaseFactor === 0) {
      throw new InvalidUnitError(`toBaseFactor must be a finite non-zero number, got ${opts.toBaseFactor}`);
    }
    conversion = { kind: "linear", scale: opts.toBaseFactor };
  } else {
    conversion = { kind: "linear", scale: 1 };
  }
  const toBaseFactor = conversion.kind === "linear" || conversion.kind === "affine" ? conversion.scale : NaN;
  return Object.freeze({
    id,
    symbol,
    name,
    aliases,
    dimension: opts.dimension,
    conversion: Object.freeze({ ...conversion }),
    toBaseFactor,
    basis: opts.basis,
    label: opts.label,
    metadata: opts.metadata ? Object.freeze({ ...opts.metadata }) : undefined
  });
}
function validateConversionDef(conv) {
  if (conv.kind !== "linear" && conv.kind !== "affine" && conv.kind !== "logarithmic" && conv.kind !== "custom") {
    throw new InvalidUnitError(`Invalid conversion kind: ${conv.kind}`);
  }
  if (conv.kind === "logarithmic") {
    if (!Number.isFinite(conv.reference) || conv.reference === 0) {
      throw new InvalidUnitError(`Logarithmic conversion reference must be a finite non-zero number, got ${conv.reference}`);
    }
    if (!Number.isFinite(conv.factor) || conv.factor === 0) {
      throw new InvalidUnitError(`Logarithmic conversion factor must be a finite non-zero number, got ${conv.factor}`);
    }
    return;
  }
  if (conv.kind === "custom") {
    if (typeof conv.id !== "string" || conv.id.trim().length === 0) {
      throw new InvalidUnitError("Custom conversion id must be a non-empty string");
    }
    return;
  }
  if (!Number.isFinite(conv.scale) || conv.scale === 0) {
    throw new InvalidUnitError(`Conversion scale must be a finite non-zero number, got ${conv.scale}`);
  }
  if (conv.kind === "affine" && !Number.isFinite(conv.offset)) {
    throw new InvalidUnitError(`Conversion offset must be a finite number, got ${conv.offset}`);
  }
}
function isAffineUnit(u) {
  return u.conversion.kind === "affine" && u.conversion.offset !== 0;
}
function isAbsoluteTemperatureUnit(u) {
  return u.metadata?.kind === "temperature-absolute" || isAffineUnit(u);
}
var DIMENSIONLESS_UNIT = makeUnit({
  symbol: "1",
  name: "dimensionless",
  dimension: DIMENSIONLESS,
  toBaseFactor: 1,
  label: "dimensionless"
});
var M = Dim.Mass;
var T = Dim.Time;
var L = Dim.Length;
var Temp = Dim.Temperature;
var E = Dim.Energy;
var C = Dim.Currency;
var N = Dim.Count;
var R = Dim.Dimensionless;
var WATT_PER_BASE = 0.239006 / 1e6 / (1 / (24 * 60 * 60));
var ATOMIC_UNITS = Object.freeze([
  { symbol: "kg", dimension: M, toBaseFactor: 1, label: "kilogram" },
  {
    symbol: "g",
    dimension: M,
    toBaseFactor: 0.001,
    label: "gram",
    metadata: { prefixable: true, system: "SI" }
  },
  { symbol: "mg", dimension: M, toBaseFactor: 0.000001, label: "milligram" },
  { symbol: "µg", dimension: M, toBaseFactor: 1e-9, label: "microgram" },
  { symbol: "lb", dimension: M, toBaseFactor: 0.45359237, label: "pound" },
  { symbol: "day", dimension: T, toBaseFactor: 1, label: "day" },
  {
    symbol: "hour",
    dimension: T,
    toBaseFactor: 1 / 24,
    label: "hour",
    metadata: { system: "SI" },
    ...{ aliases: ["h"] }
  },
  { symbol: "min", dimension: T, toBaseFactor: 1 / (24 * 60), label: "minute" },
  {
    symbol: "s",
    dimension: T,
    toBaseFactor: 1 / (24 * 60 * 60),
    label: "second",
    metadata: { prefixable: true, system: "SI" }
  },
  {
    symbol: "yr",
    dimension: T,
    toBaseFactor: 365.25,
    label: "Julian year",
    metadata: {
      system: "general",
      category: "time",
      docs: "Julian year approximation (365.25 d exactly); not a civil-calendar year"
    }
  },
  {
    symbol: "m",
    dimension: L,
    toBaseFactor: 1,
    label: "meter",
    metadata: { prefixable: true, system: "SI" }
  },
  { symbol: "cm", dimension: L, toBaseFactor: 0.01, label: "centimeter" },
  { symbol: "mm", dimension: L, toBaseFactor: 0.001, label: "millimeter" },
  { symbol: "km", dimension: L, toBaseFactor: 1000, label: "kilometer" },
  { symbol: "ft", dimension: L, toBaseFactor: 0.3048, label: "foot" },
  { symbol: "in", dimension: L, toBaseFactor: 0.0254, label: "inch" },
  {
    symbol: "Hz",
    dimension: defineDimension({ T: -1 }),
    toBaseFactor: 86400,
    label: "hertz",
    metadata: { prefixable: true, system: "SI", kind: "frequency" }
  },
  {
    symbol: "W",
    dimension: defineDimension({ E: 1, T: -1 }),
    toBaseFactor: WATT_PER_BASE,
    label: "watt",
    metadata: { prefixable: true, system: "SI" }
  },
  {
    symbol: "K",
    dimension: Temp,
    toBaseFactor: 1,
    label: "kelvin",
    conversion: { kind: "linear", scale: 1 },
    metadata: { system: "SI", kind: "temperature-absolute" }
  },
  {
    symbol: "°C",
    dimension: Temp,
    toBaseFactor: 1,
    label: "degree Celsius",
    conversion: { kind: "affine", scale: 1, offset: 273.15 },
    metadata: { system: "SI", kind: "temperature-absolute" }
  },
  {
    symbol: "°F",
    dimension: Temp,
    toBaseFactor: 5 / 9,
    label: "degree Fahrenheit",
    conversion: { kind: "affine", scale: 5 / 9, offset: 255.37222222222223 },
    metadata: { system: "general", kind: "temperature-absolute" }
  },
  {
    symbol: "°R",
    dimension: Temp,
    toBaseFactor: 5 / 9,
    label: "degree Rankine",
    conversion: { kind: "linear", scale: 5 / 9 },
    metadata: { system: "general", kind: "temperature-absolute" }
  },
  { symbol: "Mcal", dimension: E, toBaseFactor: 1, label: "megacalorie" },
  { symbol: "Kcal", dimension: E, toBaseFactor: 0.001, label: "kilocalorie" },
  { symbol: "MJ", dimension: E, toBaseFactor: 0.239006, label: "megajoule" },
  { symbol: "kJ", dimension: E, toBaseFactor: 0.239006 / 1000, label: "kilojoule" },
  { symbol: "cur", dimension: C, toBaseFactor: 1, label: "currency unit" },
  { symbol: "IU", dimension: N, toBaseFactor: 1, label: "international unit" },
  { symbol: "fraction", dimension: R, toBaseFactor: 1, label: "fraction" },
  { symbol: "%", dimension: R, toBaseFactor: 0.01, label: "percent" },
  { symbol: "‰", dimension: R, toBaseFactor: 0.001, label: "per mille" },
  { symbol: "ppm", dimension: R, toBaseFactor: 0.000001, label: "parts per million" },
  { symbol: "ppb", dimension: R, toBaseFactor: 1e-9, label: "parts per billion" },
  { symbol: "ppt", dimension: R, toBaseFactor: 1e-12, label: "parts per trillion" }
]);
var UnitRegistrationError = class extends UnitEngineError {
  constructor(message) {
    super(message);
  }
};
var UnitRegistry = class _UnitRegistry {
  constructor(seed2 = ATOMIC_UNITS, prefixRegistry = defaultPrefixRegistry) {
    this.prefixRegistry = prefixRegistry;
    for (const def of seed2)
      this.registerAtomic(def);
  }
  prefixRegistry;
  units = /* @__PURE__ */ new Map;
  aliasIndex = /* @__PURE__ */ new Map;
  canonicalUnits = /* @__PURE__ */ new Map;
  prefixedCache = /* @__PURE__ */ new Map;
  _version = 0;
  get version() {
    return this._version;
  }
  registerAtomic(def, options) {
    if (def !== null && typeof def === "object" && (Object.prototype.hasOwnProperty.call(def, "__proto__") || Object.prototype.hasOwnProperty.call(def, "constructor") || Object.prototype.hasOwnProperty.call(def, "prototype"))) {
      throw new UnitRegistrationError("Unit definition contains forbidden prototype keys.");
    }
    const metadata = def.metadata;
    if (metadata !== null && typeof metadata === "object" && !Array.isArray(metadata) && (Object.prototype.hasOwnProperty.call(metadata, "__proto__") || Object.prototype.hasOwnProperty.call(metadata, "constructor") || Object.prototype.hasOwnProperty.call(metadata, "prototype"))) {
      throw new UnitRegistrationError("Unit definition metadata contains forbidden prototype keys.");
    }
    const aliases = options?.aliases ?? def.aliases;
    const unit = makeUnit({
      symbol: def.symbol,
      name: def.label,
      dimension: def.dimension,
      conversion: def.conversion,
      toBaseFactor: def.toBaseFactor,
      label: def.label,
      aliases,
      metadata: def.metadata
    });
    return this.register(unit);
  }
  register(unit) {
    const symbol = unit.symbol;
    const existing = this.units.get(symbol);
    if (existing !== undefined) {
      throw new UnitRegistrationError(`Unit "${symbol}" is already registered. Use a different symbol or unregister first.`);
    }
    for (const alias of unit.aliases) {
      const existingAlias = this.aliasIndex.get(alias);
      if (existingAlias !== undefined && existingAlias !== symbol) {
        throw new UnitRegistrationError(`Alias "${alias}" is already registered for unit "${existingAlias}". Cannot register it for "${symbol}".`);
      }
      const existingUnit = this.units.get(alias);
      if (existingUnit !== undefined) {
        throw new UnitRegistrationError(`Symbol "${alias}" is already registered as a unit. Cannot use it as an alias for "${symbol}".`);
      }
    }
    this.units.set(symbol, unit);
    for (const alias of unit.aliases) {
      this.aliasIndex.set(alias, symbol);
    }
    const dimKey = dimensionKey(unit.dimension);
    if (!this.canonicalUnits.has(dimKey)) {
      this.canonicalUnits.set(dimKey, unit);
    }
    this.prefixedCache.clear();
    this._version++;
    return unit;
  }
  unregister(symbol) {
    const unit = this.units.get(symbol);
    if (unit === undefined)
      return;
    this.units.delete(symbol);
    for (const alias of unit.aliases) {
      this.aliasIndex.delete(alias);
    }
    this.prefixedCache.clear();
    this._version++;
    const dimKey = dimensionKey(unit.dimension);
    if (this.canonicalUnits.get(dimKey)?.symbol === symbol) {
      this.canonicalUnits.delete(dimKey);
      for (const u of this.units.values()) {
        if (dimensionKey(u.dimension) === dimKey) {
          this.canonicalUnits.set(dimKey, u);
          break;
        }
      }
    }
    return unit;
  }
  has(symbol) {
    if (this.units.has(symbol) || this.aliasIndex.has(symbol))
      return true;
    return this.tryResolvePrefixed(symbol) !== undefined;
  }
  hasAtomic(symbol) {
    return this.has(symbol);
  }
  hasSymbol(symbol) {
    return this.units.has(symbol);
  }
  resolve(symbol) {
    const direct = this.units.get(symbol);
    if (direct !== undefined)
      return direct;
    const canonicalSymbol = this.aliasIndex.get(symbol);
    if (canonicalSymbol !== undefined) {
      const resolved = this.units.get(canonicalSymbol);
      if (resolved !== undefined)
        return resolved;
    }
    const cached = this.prefixedCache.get(symbol);
    if (cached !== undefined)
      return cached;
    const prefixed = this.tryResolvePrefixed(symbol);
    if (prefixed !== undefined) {
      this.prefixedCache.set(symbol, prefixed);
      return prefixed;
    }
    throw new UnsupportedUnitError(symbol);
  }
  tryResolvePrefixed(symbol) {
    for (const prefix of this.prefixRegistry.listSortedByLength()) {
      const possiblePrefixes = [prefix.symbol, ...prefix.aliases];
      for (const pSym of possiblePrefixes) {
        if (pSym.length === 0 || pSym.length >= symbol.length)
          continue;
        if (!symbol.startsWith(pSym))
          continue;
        const remainder = symbol.slice(pSym.length);
        if (remainder.length === 0)
          continue;
        const base = this.units.get(remainder) ?? (() => {
          const aliasTarget = this.aliasIndex.get(remainder);
          return aliasTarget ? this.units.get(aliasTarget) : undefined;
        })();
        if (!base)
          continue;
        if (base.metadata?.prefixable !== true)
          continue;
        if (base.conversion.kind !== "linear")
          continue;
        const newScale = prefix.factor * base.conversion.scale;
        if (!Number.isFinite(newScale) || newScale === 0)
          continue;
        const derivedMetadata = {
          system: base.metadata?.system ?? "SI",
          docs: `Derived: ${prefix.symbol} + ${base.symbol}`
        };
        if (base.metadata?.kind !== undefined)
          derivedMetadata.kind = base.metadata.kind;
        if (base.metadata?.category !== undefined)
          derivedMetadata.category = base.metadata.category;
        return makeUnit({
          symbol,
          name: `${prefix.name}${base.name.toLowerCase()}`,
          dimension: base.dimension,
          conversion: { kind: "linear", scale: newScale },
          label: `${prefix.name}${base.label ?? base.name}`.toLowerCase(),
          metadata: derivedMetadata
        });
      }
    }
    return;
  }
  get(symbol) {
    const unit = this.units.get(symbol);
    if (!unit)
      throw new UnsupportedUnitError(symbol);
    return unit;
  }
  getAtomic(symbol) {
    return this.resolve(symbol);
  }
  getCanonicalUnit(dimension) {
    return this.canonicalUnits.get(dimensionKey(dimension));
  }
  list() {
    return [...this.units.values()];
  }
  listAtomics() {
    return this.list();
  }
  get size() {
    return this.units.size;
  }
  snapshot() {
    const copy = new _UnitRegistry([], this.prefixRegistry);
    for (const unit of this.units.values()) {
      copy.register(unit);
    }
    return copy;
  }
};
var defaultUnitRegistry = new UnitRegistry;
function atomicFactor(symbol) {
  const def = ATOMIC_UNITS.find((d) => d.symbol === symbol);
  if (!def)
    throw new Error(`SI pack: expected atomic unit "${symbol}" in ATOMIC_UNITS`);
  return def.toBaseFactor;
}
var MJ_PER_MCAL = atomicFactor("MJ");
var JOULE_PER_MCAL = MJ_PER_MCAL / 1e6;
var SECOND_PER_DAY = atomicFactor("s");
var NEWTON_PER_BASE = 1 / SECOND_PER_DAY ** 2;
var WATT_PER_BASE2 = JOULE_PER_MCAL / SECOND_PER_DAY;
var VOLT_PER_BASE = WATT_PER_BASE2;
var WATTHOUR_PER_MCAL = 3600 * JOULE_PER_MCAL;
var SI_BASE_EXTRA_UNITS = Object.freeze([
  {
    symbol: "A",
    dimension: Dim.Current,
    toBaseFactor: 1,
    label: "ampere",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "electric current" }
  },
  {
    symbol: "mol",
    dimension: Dim.Substance,
    toBaseFactor: 1,
    label: "mole",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "amount of substance" }
  },
  {
    symbol: "cd",
    dimension: Dim.LuminousIntensity,
    toBaseFactor: 1,
    label: "candela",
    metadata: {
      system: "SI",
      standard: "SI",
      category: "luminous intensity",
      kind: "luminous-intensity"
    }
  },
  {
    symbol: "lm",
    dimension: Dim.LuminousIntensity,
    toBaseFactor: 1,
    label: "lumen",
    metadata: {
      system: "SI",
      standard: "SI",
      category: "luminous flux",
      kind: "luminous-flux"
    }
  },
  {
    symbol: "lx",
    dimension: defineDimension({ J: 1, L: -2 }),
    toBaseFactor: 1,
    label: "lux",
    metadata: { system: "SI", standard: "SI", category: "illuminance", kind: "illuminance" }
  }
]);
var SI_DERIVED_UNITS = Object.freeze([
  {
    symbol: "N",
    dimension: defineDimension({ M: 1, L: 1, T: -2 }),
    toBaseFactor: NEWTON_PER_BASE,
    label: "newton",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "force" }
  },
  {
    symbol: "Pa",
    dimension: defineDimension({ M: 1, L: -1, T: -2 }),
    toBaseFactor: NEWTON_PER_BASE,
    label: "pascal",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "pressure" }
  },
  {
    symbol: "J",
    dimension: Dim.Energy,
    toBaseFactor: JOULE_PER_MCAL,
    label: "joule",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "energy" }
  },
  {
    symbol: "Wh",
    dimension: Dim.Energy,
    toBaseFactor: WATTHOUR_PER_MCAL,
    label: "watt-hour",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "energy" }
  },
  {
    symbol: "V",
    dimension: defineDimension({ E: 1, T: -1, I: -1 }),
    toBaseFactor: VOLT_PER_BASE,
    label: "volt",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "voltage" }
  },
  {
    symbol: "Ω",
    dimension: defineDimension({ E: 1, T: -1, I: -2 }),
    toBaseFactor: VOLT_PER_BASE,
    label: "ohm",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "resistance" }
  },
  {
    symbol: "C",
    dimension: defineDimension({ I: 1, T: 1 }),
    toBaseFactor: SECOND_PER_DAY,
    label: "coulomb",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "charge" }
  },
  {
    symbol: "F",
    dimension: defineDimension({ E: -1, T: 2, I: 2 }),
    toBaseFactor: SECOND_PER_DAY / VOLT_PER_BASE,
    label: "farad",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "capacitance" }
  },
  {
    symbol: "Wb",
    dimension: defineDimension({ E: 1, I: -1 }),
    toBaseFactor: VOLT_PER_BASE * SECOND_PER_DAY,
    label: "weber",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "magnetic flux" }
  },
  {
    symbol: "T",
    dimension: defineDimension({ E: 1, I: -1, L: -2 }),
    toBaseFactor: VOLT_PER_BASE * SECOND_PER_DAY,
    label: "tesla",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "magnetic flux density" }
  },
  {
    symbol: "H",
    dimension: defineDimension({ E: 1, I: -2 }),
    toBaseFactor: VOLT_PER_BASE * SECOND_PER_DAY,
    label: "henry",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "inductance" }
  },
  {
    symbol: "S",
    dimension: defineDimension({ E: -1, T: 1, I: 2 }),
    toBaseFactor: 1 / VOLT_PER_BASE,
    label: "siemens",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "conductance" }
  }
]);
var SI_ACCEPTED_UNITS = Object.freeze([
  {
    symbol: "tonne",
    dimension: Dim.Mass,
    toBaseFactor: 1000,
    label: "tonne",
    metadata: { system: "SI", standard: "SI accepted", category: "mass" }
  },
  {
    symbol: "L",
    dimension: defineDimension({ L: 3 }),
    toBaseFactor: 0.001,
    label: "litre",
    metadata: { prefixable: true, system: "SI", standard: "SI accepted", category: "volume" }
  },
  {
    symbol: "nmi",
    dimension: Dim.Length,
    toBaseFactor: 1852,
    label: "nautical mile",
    metadata: { system: "SI", standard: "SI accepted", category: "length" }
  },
  {
    symbol: "ha",
    dimension: defineDimension({ L: 2 }),
    toBaseFactor: 1e4,
    label: "hectare",
    metadata: { system: "SI", standard: "SI accepted", category: "area" }
  }
]);
var SI_PACK = Object.freeze({
  name: "si",
  version: "1.0.0",
  displayName: "SI supplementary, derived and accepted units",
  description: "SI base units missing from core (A, mol, cd), derived units with special names (lm, lx, N, Pa, J, Wh, V, Ω, C, F, Wb, T, H, S) and BIPM-accepted units (tonne, litre, nautical mile, hectare). Apply explicitly via createRegistry({ packs: [SI_PACK] }).",
  units: Object.freeze([...SI_BASE_EXTRA_UNITS, ...SI_DERIVED_UNITS, ...SI_ACCEPTED_UNITS]),
  aliases: Object.freeze({
    ampere: "A",
    mole: "mol",
    candela: "cd",
    lumen: "lm",
    lux: "lx",
    newton: "N",
    pascal: "Pa",
    joule: "J",
    volt: "V",
    ohm: "Ω",
    coulomb: "C",
    farad: "F",
    weber: "Wb",
    tesla: "T",
    henry: "H",
    siemens: "S",
    litre: "L",
    liter: "L",
    nauticalmile: "nmi",
    hectare: "ha"
  }),
  metadata: Object.freeze({ standard: "SI", source: "SI Brochure (BIPM), 9th edition" })
});
var POUND_PER_KG = 0.45359237;
var OUNCE_PER_KG = POUND_PER_KG / 16;
var YARD_PER_M = 0.9144;
var MILE_PER_M = 1609.344;
var POUND_FORCE_NEWTONS = 4.4482216152605;
var DAY_SECONDS = 86400;
var LBF_PER_BASE = POUND_FORCE_NEWTONS * DAY_SECONDS * DAY_SECONDS;
var INCH_PER_M = 0.0254;
var PSI_PER_BASE = LBF_PER_BASE / (INCH_PER_M * INCH_PER_M);
var FOOT_PER_M = 0.3048;
var PSF_PER_BASE = LBF_PER_BASE / (FOOT_PER_M * FOOT_PER_M);
var MPH_PER_BASE = 0.44704 * DAY_SECONDS;
var KNOT_PER_BASE = 1852 * 24;
var IMPERIAL_GALLON_PER_M3 = 0.00454609;
var ACRE_PER_M2 = 4046.8564224;
var yardDef = {
  symbol: "yd",
  dimension: Dim.Length,
  toBaseFactor: YARD_PER_M,
  label: "yard",
  metadata: { system: "Imperial", standard: "1959 agreement", category: "length" }
};
var mileDef = {
  symbol: "mile",
  dimension: Dim.Length,
  toBaseFactor: MILE_PER_M,
  label: "mile",
  metadata: { system: "Imperial", standard: "1959 agreement", category: "length" }
};
var ounceDef = {
  symbol: "oz",
  dimension: Dim.Mass,
  toBaseFactor: OUNCE_PER_KG,
  label: "ounce",
  metadata: { system: "Imperial", standard: "1959 agreement", category: "mass" }
};
var mphDef = {
  symbol: "mph",
  dimension: defineDimension({ L: 1, T: -1 }),
  toBaseFactor: MPH_PER_BASE,
  label: "mile per hour",
  metadata: { system: "Imperial", category: "speed" }
};
var knotDef = {
  symbol: "knot",
  dimension: defineDimension({ L: 1, T: -1 }),
  toBaseFactor: KNOT_PER_BASE,
  label: "knot",
  metadata: { system: "Imperial", category: "speed" }
};
var lbfDef = {
  symbol: "lbf",
  dimension: defineDimension({ M: 1, L: 1, T: -2 }),
  toBaseFactor: LBF_PER_BASE,
  label: "pound-force",
  metadata: { system: "Imperial", category: "force" }
};
var psiDef = {
  symbol: "psi",
  dimension: defineDimension({ M: 1, L: -1, T: -2 }),
  toBaseFactor: PSI_PER_BASE,
  label: "pound per square inch",
  metadata: { system: "Imperial", category: "pressure" }
};
var psfDef = {
  symbol: "psf",
  dimension: defineDimension({ M: 1, L: -1, T: -2 }),
  toBaseFactor: PSF_PER_BASE,
  label: "pound per square foot",
  metadata: { system: "Imperial", category: "pressure" }
};
var imperialTonDef = {
  symbol: "ton",
  dimension: Dim.Mass,
  toBaseFactor: 2240 * POUND_PER_KG,
  label: "long ton",
  metadata: { system: "Imperial", category: "mass" }
};
var IMPERIAL_PACK = Object.freeze({
  name: "imperial",
  version: "1.0.0",
  displayName: "Imperial units",
  description: "Imperial length/mass/volume/area/speed/force/pressure units. Self-contained; shared 1959 definitions are exported for US reuse. Do not combine with the US customary pack in one registry (shared symbols collide by design).",
  units: Object.freeze([
    yardDef,
    mileDef,
    ounceDef,
    imperialTonDef,
    {
      symbol: "acre",
      dimension: defineDimension({ L: 2 }),
      toBaseFactor: ACRE_PER_M2,
      label: "acre",
      metadata: { system: "Imperial", category: "area" }
    },
    {
      symbol: "gal",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: IMPERIAL_GALLON_PER_M3,
      label: "imperial gallon",
      metadata: { system: "Imperial", category: "volume" }
    },
    {
      symbol: "qt",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: IMPERIAL_GALLON_PER_M3 / 4,
      label: "imperial quart",
      metadata: { system: "Imperial", category: "volume" }
    },
    {
      symbol: "pt",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: IMPERIAL_GALLON_PER_M3 / 8,
      label: "imperial pint",
      metadata: { system: "Imperial", category: "volume" }
    },
    {
      symbol: "floz",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: IMPERIAL_GALLON_PER_M3 / 160,
      label: "imperial fluid ounce",
      metadata: { system: "Imperial", category: "volume" }
    },
    mphDef,
    knotDef,
    lbfDef,
    psiDef,
    psfDef
  ]),
  aliases: Object.freeze({
    yard: "yd",
    ounce: "oz",
    gallon: "gal",
    quart: "qt",
    pint: "pt"
  }),
  metadata: Object.freeze({
    standard: "Imperial",
    source: "International Yard and Pound Agreement (1959); UK Weights and Measures Act"
  })
});
var US_GALLON_PER_M3 = 0.003785411784;
var SHORT_TON_PER_KG = 2000 * 0.45359237;
var US_CUSTOMARY_PACK = Object.freeze({
  name: "us-customary",
  version: "1.0.0",
  displayName: "US customary units",
  description: "US customary mass/volume units plus shared 1959 length/speed/force/pressure definitions reused from the Imperial pack. Self-contained: apply alone, not combined with the Imperial pack in one registry.",
  units: Object.freeze([
    yardDef,
    mileDef,
    ounceDef,
    mphDef,
    knotDef,
    lbfDef,
    psiDef,
    {
      symbol: "ton",
      dimension: Dim.Mass,
      toBaseFactor: SHORT_TON_PER_KG,
      label: "short ton",
      metadata: { system: "US", category: "mass" }
    },
    {
      symbol: "gal",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: US_GALLON_PER_M3,
      label: "US liquid gallon",
      metadata: { system: "US", category: "volume" }
    },
    {
      symbol: "qt",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: US_GALLON_PER_M3 / 4,
      label: "US liquid quart",
      metadata: { system: "US", category: "volume" }
    },
    {
      symbol: "pt",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: US_GALLON_PER_M3 / 8,
      label: "US liquid pint",
      metadata: { system: "US", category: "volume" }
    },
    {
      symbol: "cup",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: US_GALLON_PER_M3 / 16,
      label: "US cup",
      metadata: { system: "US", category: "volume" }
    },
    {
      symbol: "floz",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: US_GALLON_PER_M3 / 128,
      label: "US fluid ounce",
      metadata: { system: "US", category: "volume" }
    }
  ]),
  aliases: Object.freeze({
    gallon: "gal",
    quart: "qt",
    pint: "pt"
  }),
  metadata: Object.freeze({
    standard: "US customary",
    source: "US gallon defined as 231 cubic inches (exact)"
  })
});
var NEWTON_PER_BASE2 = 86400 * 86400;
var DYNE_PER_BASE = NEWTON_PER_BASE2 / 1e5;
var ERG_PER_MCAL = 0.239006 / 1e6 / 1e7;
var POISE_PER_BASE = 0.1 * NEWTON_PER_BASE2 * (1 / 86400);
var STOKES_PER_BASE = 0.0001 * 86400;
var CGS_PACK = Object.freeze({
  name: "cgs",
  version: "1.0.0",
  displayName: "CGS units",
  description: "Centimetre–gram–second derived units missing from core (dyne, erg). Base cm/g/s resolve via the core registry.",
  units: Object.freeze([
    {
      symbol: "dyn",
      dimension: defineDimension({ M: 1, L: 1, T: -2 }),
      toBaseFactor: DYNE_PER_BASE,
      label: "dyne",
      metadata: { system: "CGS", standard: "CGS", category: "force" }
    },
    {
      symbol: "erg",
      dimension: defineDimension({ E: 1 }),
      toBaseFactor: ERG_PER_MCAL,
      label: "erg",
      metadata: { system: "CGS", standard: "CGS", category: "energy" }
    },
    {
      symbol: "P",
      dimension: defineDimension({ M: 1, L: -1, T: -1 }),
      toBaseFactor: POISE_PER_BASE,
      label: "poise",
      metadata: { system: "CGS", standard: "CGS", category: "dynamic viscosity" }
    },
    {
      symbol: "St",
      dimension: defineDimension({ L: 2, T: -1 }),
      toBaseFactor: STOKES_PER_BASE,
      label: "stokes",
      metadata: { system: "CGS", standard: "CGS", category: "kinematic viscosity" }
    }
  ]),
  aliases: Object.freeze({
    dyne: "dyn"
  }),
  metadata: Object.freeze({ standard: "CGS", source: "CGS system of units" })
});
var NEWTON_PER_BASE3 = 86400 * 86400;
var BAR_PER_BASE = 1e5 * NEWTON_PER_BASE3;
var ATM_PER_BASE = 101325 * NEWTON_PER_BASE3;
var MMHG_PER_BASE = 133.322387415 * NEWTON_PER_BASE3;
var JOULE_PER_MCAL2 = 0.239006 / 1e6;
var CAL_PER_MCAL = 4.184 * JOULE_PER_MCAL2;
var BTU_PER_MCAL = 1055.05585262 * JOULE_PER_MCAL2;
var BTU_TH_PER_MCAL = 1054.35 * JOULE_PER_MCAL2;
var BTU_MEAN_PER_MCAL = 1055.87 * JOULE_PER_MCAL2;
var SECOND_PER_DAY2 = 1 / 86400;
var WATT_PER_BASE3 = JOULE_PER_MCAL2 / SECOND_PER_DAY2;
var HP_PER_WATT = 745.69987158227 * WATT_PER_BASE3;
var HP_METRIC_PER_WATT = 735.49875 * WATT_PER_BASE3;
var HP_ELECTRIC_PER_WATT = 746 * WATT_PER_BASE3;
var KGF_PER_BASE = 9.80665 * NEWTON_PER_BASE3;
var INHG_PER_BASE = 25.4 * MMHG_PER_BASE;
var SCIENTIFIC_PACK = Object.freeze({
  name: "scientific",
  version: "1.0.0",
  displayName: "General scientific units",
  description: "System-agnostic pressure (bar, atm, mmHg), energy (cal, BTU), power (hp) and time (week) units. No domain semantics.",
  units: Object.freeze([
    {
      symbol: "bar",
      dimension: defineDimension({ M: 1, L: -1, T: -2 }),
      toBaseFactor: BAR_PER_BASE,
      label: "bar",
      metadata: { prefixable: true, system: "general", category: "pressure" }
    },
    {
      symbol: "atm",
      dimension: defineDimension({ M: 1, L: -1, T: -2 }),
      toBaseFactor: ATM_PER_BASE,
      label: "standard atmosphere",
      metadata: { system: "general", category: "pressure" }
    },
    {
      symbol: "mmHg",
      dimension: defineDimension({ M: 1, L: -1, T: -2 }),
      toBaseFactor: MMHG_PER_BASE,
      label: "millimetre of mercury",
      metadata: { system: "general", category: "pressure" }
    },
    {
      symbol: "inHg",
      dimension: defineDimension({ M: 1, L: -1, T: -2 }),
      toBaseFactor: INHG_PER_BASE,
      label: "inch of mercury",
      metadata: { system: "general", category: "pressure" }
    },
    {
      symbol: "kgf",
      dimension: defineDimension({ M: 1, L: 1, T: -2 }),
      toBaseFactor: KGF_PER_BASE,
      label: "kilogram-force",
      metadata: { system: "general", category: "force" }
    },
    {
      symbol: "cal",
      dimension: Dim.Energy,
      toBaseFactor: CAL_PER_MCAL,
      label: "calorie",
      metadata: { prefixable: true, system: "general", category: "energy" }
    },
    {
      symbol: "BTU",
      dimension: Dim.Energy,
      toBaseFactor: BTU_PER_MCAL,
      label: "British thermal unit (International Steam Table)",
      metadata: { system: "general", category: "energy" }
    },
    {
      symbol: "BTU_th",
      dimension: Dim.Energy,
      toBaseFactor: BTU_TH_PER_MCAL,
      label: "British thermal unit (thermochemical)",
      metadata: { system: "general", category: "energy" }
    },
    {
      symbol: "BTU_mean",
      dimension: Dim.Energy,
      toBaseFactor: BTU_MEAN_PER_MCAL,
      label: "British thermal unit (mean, approximate)",
      metadata: { system: "general", category: "energy" }
    },
    {
      symbol: "hp",
      dimension: defineDimension({ E: 1, T: -1 }),
      toBaseFactor: HP_PER_WATT,
      label: "horsepower (mechanical)",
      metadata: { system: "general", category: "power" }
    },
    {
      symbol: "hp_metric",
      dimension: defineDimension({ E: 1, T: -1 }),
      toBaseFactor: HP_METRIC_PER_WATT,
      label: "metric horsepower (PS)",
      metadata: { system: "general", category: "power" }
    },
    {
      symbol: "hp_electric",
      dimension: defineDimension({ E: 1, T: -1 }),
      toBaseFactor: HP_ELECTRIC_PER_WATT,
      label: "electric horsepower",
      metadata: { system: "general", category: "power" }
    },
    {
      symbol: "week",
      dimension: Dim.Time,
      toBaseFactor: 7,
      label: "week",
      metadata: { system: "general", category: "time" }
    }
  ]),
  aliases: Object.freeze({
    atmosphere: "atm",
    calorie: "cal",
    BTU_IT: "BTU",
    horsepower: "hp"
  }),
  metadata: Object.freeze({
    standard: "general",
    source: "exact definitional values, see per-unit notes"
  })
});
var UnitSystemError = class extends UnitEngineError {
  constructor(message) {
    super(message);
  }
};
function assertValidName(name, kind) {
  if (!name || typeof name !== "string" || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(name)) {
    throw new UnitSystemError(`${kind} name must be a valid identifier (e.g. "si", "imperial"), got "${String(name)}"`);
  }
}
function assertValidVersion(version) {
  if (!version || typeof version !== "string" || version.trim().length === 0) {
    throw new UnitSystemError(`Version must be a non-empty string, got "${String(version)}"`);
  }
}
function hasPollutionKeys(obj) {
  return Object.prototype.hasOwnProperty.call(obj, "__proto__") || Object.prototype.hasOwnProperty.call(obj, "constructor") || Object.prototype.hasOwnProperty.call(obj, "prototype");
}
var DIMENSION_ID_PATTERN2 = /^[A-Za-z][A-Za-z0-9_]*$/;
function assertValidDimensionVector(dim, owner) {
  if (!dim || typeof dim !== "object" || Array.isArray(dim)) {
    throw new UnitSystemError(`${owner} has an invalid dimension (must be a plain object)`);
  }
  const record = dim;
  if (hasPollutionKeys(record)) {
    throw new UnitSystemError(`${owner} dimension contains forbidden keys`);
  }
  for (const [id, exp] of Object.entries(record)) {
    if (!DIMENSION_ID_PATTERN2.test(id)) {
      throw new UnitSystemError(`${owner} has invalid dimension id "${id}"`);
    }
    if (typeof exp !== "number" || !Number.isInteger(exp)) {
      throw new UnitSystemError(`${owner} has non-integer exponent for "${id}"`);
    }
  }
}
function assertValidConversionDef(conversion, owner) {
  if (conversion === undefined)
    return;
  if (!conversion || typeof conversion !== "object" || Array.isArray(conversion)) {
    throw new UnitSystemError(`${owner} has an invalid conversion definition`);
  }
  const conv = conversion;
  if (hasPollutionKeys(conv)) {
    throw new UnitSystemError(`${owner} conversion contains forbidden keys`);
  }
  if (conv.kind !== "linear" && conv.kind !== "affine" && conv.kind !== "logarithmic" && conv.kind !== "custom") {
    throw new UnitSystemError(`${owner} has unknown conversion kind "${String(conv.kind)}"`);
  }
  if (conv.kind === "logarithmic") {
    if (typeof conv.reference !== "number" || !Number.isFinite(conv.reference) || conv.reference === 0) {
      throw new UnitSystemError(`${owner} logarithmic conversion needs a finite non-zero reference`);
    }
    if (typeof conv.factor !== "number" || !Number.isFinite(conv.factor) || conv.factor === 0) {
      throw new UnitSystemError(`${owner} logarithmic conversion needs a finite non-zero factor`);
    }
    return;
  }
  if (conv.kind === "custom") {
    if (typeof conv.id !== "string" || conv.id.trim().length === 0) {
      throw new UnitSystemError(`${owner} custom conversion needs a non-empty id`);
    }
    return;
  }
  if (typeof conv.scale !== "number" || !Number.isFinite(conv.scale) || conv.scale === 0) {
    throw new UnitSystemError(`${owner} has invalid conversion scale`);
  }
  if (conv.kind === "affine" && typeof conv.offset !== "number") {
    throw new UnitSystemError(`${owner} affine conversion needs a numeric offset`);
  }
  if (conv.kind === "affine" && !Number.isFinite(conv.offset)) {
    throw new UnitSystemError(`${owner} affine conversion needs a finite offset`);
  }
}
function assertDeclarativeMetadata(value, owner, depth = 0) {
  if (depth > 4)
    throw new UnitSystemError(`${owner} metadata is nested too deeply`);
  if (value === null || value === undefined)
    return;
  const t = typeof value;
  if (t === "function" || t === "symbol") {
    throw new UnitSystemError(`${owner} metadata must not contain executable values`);
  }
  if (t !== "object")
    return;
  if (Array.isArray(value)) {
    for (const item of value)
      assertDeclarativeMetadata(item, owner, depth + 1);
    return;
  }
  const record = value;
  if (hasPollutionKeys(record)) {
    throw new UnitSystemError(`${owner} metadata contains forbidden keys`);
  }
  for (const v of Object.values(record))
    assertDeclarativeMetadata(v, owner, depth + 1);
}
function assertValidUnitDef(def, owner) {
  if (!def || typeof def !== "object" || Array.isArray(def)) {
    throw new UnitSystemError(`${owner} has an invalid unit definition`);
  }
  if (hasPollutionKeys(def)) {
    throw new UnitSystemError(`${owner} unit contains forbidden keys`);
  }
  if (!def.symbol || typeof def.symbol !== "string") {
    throw new UnitSystemError(`${owner} has invalid unit symbol`);
  }
  if (typeof def.label !== "string" || def.label.trim().length === 0) {
    throw new UnitSystemError(`${owner} unit "${def.symbol}" needs a non-empty label`);
  }
  assertValidDimensionVector(def.dimension, `${owner} unit "${def.symbol}"`);
  assertValidConversionDef(def.conversion, `${owner} unit "${def.symbol}"`);
  if (typeof def.toBaseFactor !== "number" || !Number.isFinite(def.toBaseFactor) || def.toBaseFactor === 0) {
    throw new UnitSystemError(`${owner} unit "${def.symbol}" has invalid factor`);
  }
  if (def.metadata !== undefined) {
    assertDeclarativeMetadata(def.metadata, `${owner} unit "${def.symbol}" metadata`);
  }
}
function assertValidAliases(aliases, unitSymbols, owner) {
  if (aliases === undefined)
    return;
  if (!aliases || typeof aliases !== "object" || Array.isArray(aliases)) {
    throw new UnitSystemError(`${owner} aliases must be a plain object`);
  }
  const record = aliases;
  if (hasPollutionKeys(record)) {
    throw new UnitSystemError(`${owner} aliases contain forbidden keys`);
  }
  for (const [alias, target] of Object.entries(record)) {
    if (typeof alias !== "string" || alias.trim().length === 0) {
      throw new UnitSystemError(`${owner} has an invalid alias key`);
    }
    if (typeof target !== "string" || target.trim().length === 0) {
      throw new UnitSystemError(`${owner} alias "${alias}" has an invalid target`);
    }
    if (!unitSymbols.has(target)) {
      throw new UnitSystemError(`${owner} alias "${alias}" targets unknown unit "${target}" (aliases must reference units in the same pack)`);
    }
  }
}
function groupAliasesByTarget(aliases) {
  const grouped = /* @__PURE__ */ new Map;
  if (!aliases)
    return grouped;
  for (const [alias, target] of Object.entries(aliases)) {
    const list = grouped.get(target) ?? [];
    list.push(alias);
    grouped.set(target, list);
  }
  return grouped;
}
var UnitSystemRegistry = class {
  systems = /* @__PURE__ */ new Map;
  packs = /* @__PURE__ */ new Map;
  _version = 0;
  get version() {
    return this._version;
  }
  registerSystem(system) {
    assertValidName(system.name, "UnitSystem");
    assertValidVersion(system.version);
    if (!Array.isArray(system.units))
      throw new UnitSystemError(`UnitSystem "${system.name}" units must be an array`);
    if (hasPollutionKeys(system)) {
      throw new UnitSystemError(`UnitSystem "${system.name}" contains forbidden keys`);
    }
    if (this.systems.has(system.name)) {
      throw new UnitSystemError(`UnitSystem "${system.name}" is already registered`);
    }
    const symbols = new Set(system.units.map((u) => u?.symbol));
    for (const u of system.units) {
      assertValidUnitDef(u, `UnitSystem "${system.name}"`);
    }
    if (symbols.size !== system.units.length) {
      throw new UnitSystemError(`UnitSystem "${system.name}" contains duplicate unit symbols`);
    }
    assertValidAliases(system.aliases, symbols, `UnitSystem "${system.name}"`);
    if (system.metadata !== undefined) {
      assertDeclarativeMetadata(system.metadata, `UnitSystem "${system.name}" metadata`);
    }
    const frozen = Object.freeze({
      ...system,
      units: Object.freeze([...system.units]),
      aliases: system.aliases ? Object.freeze({ ...system.aliases }) : undefined,
      preferredUnits: system.preferredUnits ? Object.freeze({ ...system.preferredUnits }) : undefined,
      prefixes: system.prefixes ? Object.freeze([...system.prefixes]) : undefined,
      metadata: system.metadata ? Object.freeze({ ...system.metadata }) : undefined
    });
    this.systems.set(frozen.name, frozen);
    this._version++;
    return frozen;
  }
  unregisterSystem(name) {
    const removed = this.systems.get(name);
    if (removed === undefined)
      return;
    this.systems.delete(name);
    this._version++;
    return removed;
  }
  getSystem(name) {
    return this.systems.get(name);
  }
  hasSystem(name) {
    return this.systems.has(name);
  }
  listSystems() {
    return [...this.systems.values()];
  }
  getPreferredUnit(systemName, category) {
    const system = this.getSystem(systemName);
    if (!system)
      throw new UnitSystemError(`Unknown UnitSystem "${systemName}"`);
    return system.preferredUnits?.[category];
  }
  registerPack(pack) {
    assertValidName(pack.name, "UnitPack");
    assertValidVersion(pack.version);
    if (!Array.isArray(pack.units))
      throw new UnitSystemError(`UnitPack "${pack.name}" units must be an array`);
    if (hasPollutionKeys(pack)) {
      throw new UnitSystemError(`UnitPack "${pack.name}" contains forbidden keys`);
    }
    if (this.packs.has(pack.name)) {
      throw new UnitSystemError(`UnitPack "${pack.name}" is already registered`);
    }
    const symbols = new Set(pack.units.map((u) => u?.symbol));
    for (const u of pack.units) {
      assertValidUnitDef(u, `UnitPack "${pack.name}"`);
    }
    if (symbols.size !== pack.units.length) {
      throw new UnitSystemError(`UnitPack "${pack.name}" contains duplicate unit symbols`);
    }
    assertValidAliases(pack.aliases, symbols, `UnitPack "${pack.name}"`);
    if (pack.metadata !== undefined) {
      assertDeclarativeMetadata(pack.metadata, `UnitPack "${pack.name}" metadata`);
    }
    const frozen = Object.freeze({
      ...pack,
      units: Object.freeze([...pack.units]),
      aliases: pack.aliases ? Object.freeze({ ...pack.aliases }) : undefined,
      prefixes: pack.prefixes ? Object.freeze([...pack.prefixes]) : undefined,
      metadata: pack.metadata ? Object.freeze({ ...pack.metadata }) : undefined
    });
    this.packs.set(frozen.name, frozen);
    this._version++;
    return frozen;
  }
  unregisterPack(name) {
    const removed = this.packs.get(name);
    if (removed === undefined)
      return;
    this.packs.delete(name);
    this._version++;
    return removed;
  }
  getPack(name) {
    return this.packs.get(name);
  }
  hasPack(name) {
    return this.packs.has(name);
  }
  listPacks() {
    return [...this.packs.values()];
  }
  applySystemToRegistry(systemName, registry) {
    const system = this.getSystem(systemName);
    if (!system)
      throw new UnitSystemError(`Unknown UnitSystem "${systemName}"`);
    applyDefs(registry, system.units, system.aliases);
  }
  applyPackToRegistry(packName, registry) {
    const pack = this.getPack(packName);
    if (!pack)
      throw new UnitSystemError(`Unknown UnitPack "${packName}"`);
    applyDefs(registry, pack.units, pack.aliases);
  }
  resolveWithSystem(symbol, systemName, fallbackRegistry = new UnitRegistry(ATOMIC_UNITS)) {
    const system = this.getSystem(systemName);
    if (!system)
      throw new UnitSystemError(`Unknown UnitSystem "${systemName}"`);
    const temp = new UnitRegistry([]);
    applyDefsLenient(temp, system.units, system.aliases);
    for (const u of fallbackRegistry.list()) {
      if (!temp.has(u.symbol)) {
        try {
          temp.register(u);
        } catch {}
      }
    }
    return temp.resolve(symbol);
  }
};
function applyDefs(registry, units, aliases) {
  const grouped = groupAliasesByTarget(aliases);
  for (const def of units) {
    registry.registerAtomic(def, { aliases: grouped.get(def.symbol) });
  }
}
function applyDefsLenient(registry, units, aliases) {
  const grouped = groupAliasesByTarget(aliases);
  for (const def of units) {
    try {
      registry.registerAtomic(def, { aliases: grouped.get(def.symbol) });
    } catch {}
  }
}
var defaultUnitSystemRegistry = new UnitSystemRegistry;
var SI_SYSTEM = Object.freeze({
  name: "si",
  version: "1.0.0",
  displayName: "SI (International System of Units)",
  description: "SI base units (m, kg, s, A, K, mol, cd), derived units with special names (lm, lx, N, Pa, J, Wh) and BIPM-accepted units (tonne, litre, nautical mile). Energy units use the engine E dimension (see SI pack notes).",
  units: Object.freeze([...ATOMIC_UNITS, ...SI_PACK.units]),
  aliases: SI_PACK.aliases,
  preferredUnits: Object.freeze({
    mass: "kg",
    length: "m",
    time: "s",
    temperature: "K",
    energy: "Mcal",
    currency: "cur",
    count: "IU"
  }),
  metadata: Object.freeze({ standard: "SI", scope: "foundational" })
});
var IMPERIAL_SYSTEM = Object.freeze({
  name: "imperial",
  version: "1.0.0",
  displayName: "Imperial units",
  description: "Imperial length/mass/volume/area/speed/force/pressure units. Long ton and imperial gallon differ from US definitions — see collision policy.",
  units: IMPERIAL_PACK.units,
  aliases: IMPERIAL_PACK.aliases,
  preferredUnits: Object.freeze({ mass: "lb", length: "ft" }),
  metadata: Object.freeze({ standard: "Imperial", scope: "customary" })
});
var US_CUSTOMARY_SYSTEM = Object.freeze({
  name: "us-customary",
  version: "1.0.0",
  displayName: "US customary units",
  description: "US customary mass/volume units plus shared 1959 definitions. Short ton and US gallon differ from Imperial definitions.",
  units: US_CUSTOMARY_PACK.units,
  aliases: US_CUSTOMARY_PACK.aliases,
  preferredUnits: Object.freeze({ mass: "lb", length: "ft", volume: "gal" }),
  metadata: Object.freeze({ standard: "US customary", scope: "customary" })
});
var CGS_SYSTEM = Object.freeze({
  name: "cgs",
  version: "1.0.0",
  displayName: "CGS units",
  description: "Centimetre–gram–second derived units (dyne, erg); base cm/g/s resolve via core.",
  units: CGS_PACK.units,
  aliases: CGS_PACK.aliases,
  preferredUnits: Object.freeze({ mass: "g", length: "cm", time: "s" }),
  metadata: Object.freeze({ standard: "CGS", scope: "cgs" })
});
var SI_DERIVED_PACK = Object.freeze({
  name: "si-derived",
  version: "1.0.0",
  displayName: "SI derived units",
  description: "SI derived units with special names (newton, pascal, joule, watt-hour) with correct dimensions (M·L·T⁻², M·L⁻¹·T⁻², E).",
  units: SI_DERIVED_UNITS,
  aliases: Object.freeze({
    newton: "N",
    pascal: "Pa",
    joule: "J"
  }),
  metadata: Object.freeze({ standard: "SI", scope: "derived" })
});
for (const entry of [SI_SYSTEM, IMPERIAL_SYSTEM, US_CUSTOMARY_SYSTEM, CGS_SYSTEM]) {
  try {
    defaultUnitSystemRegistry.registerSystem(entry);
  } catch {}
}
for (const entry of [
  SI_PACK,
  SI_DERIVED_PACK,
  IMPERIAL_PACK,
  US_CUSTOMARY_PACK,
  CGS_PACK,
  SCIENTIFIC_PACK
]) {
  try {
    defaultUnitSystemRegistry.registerPack(entry);
  } catch {}
}
function createRegistry(options = {}) {
  const registry = new UnitRegistry(options.seed ?? ATOMIC_UNITS, options.prefixRegistry);
  for (const pack of options.packs ?? []) {
    if (!pack || typeof pack !== "object" || Array.isArray(pack)) {
      throw new UnitSystemError("createRegistry packs must be UnitPack objects");
    }
    if (hasPollutionKeys(pack)) {
      throw new UnitSystemError("createRegistry pack contains forbidden keys");
    }
    const symbols = new Set((pack.units ?? []).map((u) => u?.symbol));
    for (const u of pack.units ?? []) {
      assertValidUnitDef(u, `pack "${pack.name}"`);
    }
    if (symbols.size !== (pack.units ?? []).length) {
      throw new UnitSystemError(`pack "${pack.name}" contains duplicate unit symbols`);
    }
    assertValidAliases(pack.aliases, symbols, `pack "${pack.name}"`);
    applyDefs(registry, pack.units ?? [], pack.aliases);
  }
  for (const def of options.units ?? []) {
    registry.registerAtomic(def);
  }
  return registry;
}
function requireExecutableConversion(unit) {
  const kind = unit.conversion.kind;
  if (kind !== "linear" && kind !== "affine") {
    throw new UnsupportedTransformationError(`"${unit.symbol}" (${kind} conversion)`, "only linear/affine conversions are executable; logarithmic/custom units need an explicit context model");
  }
}
var MAX_PLAN_CACHE = 500;
var planCache = /* @__PURE__ */ new Map;
function planKey(from, to, registryVersion) {
  requireExecutableConversion(from);
  requireExecutableConversion(to);
  const fromOffset = from.conversion.kind === "affine" ? from.conversion.offset : 0;
  const toOffset = to.conversion.kind === "affine" ? to.conversion.offset : 0;
  return [
    `v${registryVersion ?? "*"}`,
    `${from.id}|${from.basis ?? ""}`,
    dimensionKey(from.dimension),
    from.conversion.kind,
    from.conversion.scale,
    fromOffset,
    "->",
    `${to.id}|${to.basis ?? ""}`,
    dimensionKey(to.dimension),
    to.conversion.kind,
    to.conversion.scale,
    toOffset
  ].join(":");
}
function isSameUnit(from, to) {
  if (from.id !== to.id || from.basis !== to.basis)
    return false;
  if (from.conversion.kind !== to.conversion.kind)
    return false;
  requireExecutableConversion(from);
  requireExecutableConversion(to);
  if (from.conversion.scale !== to.conversion.scale)
    return false;
  if (from.conversion.kind === "affine" && to.conversion.kind === "affine") {
    return from.conversion.offset === to.conversion.offset;
  }
  return true;
}
function cachePlan(key, plan) {
  if (planCache.size >= MAX_PLAN_CACHE) {
    const first = planCache.keys().next().value;
    if (first !== undefined)
      planCache.delete(first);
  }
  planCache.set(key, plan);
}
function linearScaleOf(unit) {
  requireExecutableConversion(unit);
  return unit.conversion.scale;
}
function getConversionPlan(from, to, registryVersion) {
  if (isSameUnit(from, to)) {
    return {
      sameUnit: true,
      fromKind: "linear",
      fromScale: 1,
      fromOffset: 0,
      toKind: "linear",
      toScale: 1,
      toOffset: 0
    };
  }
  if (!dimensionsEqual(from.dimension, to.dimension)) {
    throw new ImpossibleConversionError(from.symbol, to.symbol);
  }
  requireExecutableConversion(from);
  requireExecutableConversion(to);
  const key = planKey(from, to, registryVersion);
  const cached = planCache.get(key);
  if (cached)
    return cached;
  const plan = Object.freeze({
    sameUnit: false,
    fromKind: from.conversion.kind,
    fromScale: from.conversion.scale,
    fromOffset: from.conversion.kind === "affine" ? from.conversion.offset : 0,
    toKind: to.conversion.kind,
    toScale: to.conversion.scale,
    toOffset: to.conversion.kind === "affine" ? to.conversion.offset : 0
  });
  cachePlan(key, plan);
  return plan;
}
function convertWithPlan(value, plan) {
  if (plan.sameUnit)
    return value;
  const base = plan.fromKind === "linear" ? value * plan.fromScale : value * plan.fromScale + plan.fromOffset;
  return plan.toKind === "linear" ? base / plan.toScale : (base - plan.toOffset) / plan.toScale;
}
function convert(value, from, to) {
  if (from === to)
    return value;
  return convertWithPlan(value, getConversionPlan(from, to));
}
function toBase(value, unit) {
  const conv = unit.conversion;
  switch (conv.kind) {
    case "linear":
      return value * conv.scale;
    case "affine":
      return value * conv.scale + conv.offset;
    default:
      throw new UnsupportedTransformationError(`"${unit.symbol}" (${conv.kind} conversion)`, "toBase requires a linear/affine conversion");
  }
}
var SUPER_MAP = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁻": "-",
  "⁺": "+"
};
var SUPER_CHARS = new Set(Object.keys(SUPER_MAP));
var MUL_CHARS = /* @__PURE__ */ new Set(["*", "·", "⋅", "×"]);
var WHITESPACE_RE = /^\s$/;
function isDigit(ch) {
  return ch >= "0" && ch <= "9";
}
function isSuperscript(ch) {
  return SUPER_CHARS.has(ch);
}
function tokenize(input) {
  const tokens = [];
  let i = 0;
  const n = input.length;
  while (i < n) {
    const ch = input[i];
    if (WHITESPACE_RE.test(ch)) {
      i++;
      continue;
    }
    if (ch === "(") {
      tokens.push({ type: "LPAREN", value: "(", pos: i });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "RPAREN", value: ")", pos: i });
      i++;
      continue;
    }
    if (ch === "/") {
      tokens.push({ type: "DIV", value: "/", pos: i });
      i++;
      continue;
    }
    if (ch === "^") {
      tokens.push({ type: "POW", value: "^", pos: i });
      i++;
      continue;
    }
    if (MUL_CHARS.has(ch)) {
      tokens.push({ type: "MUL", value: ch, pos: i });
      i++;
      continue;
    }
    if (isSuperscript(ch)) {
      const start2 = i;
      let raw2 = "";
      while (i < n && isSuperscript(input[i])) {
        raw2 += input[i];
        i++;
      }
      tokens.push({ type: "SUPER", value: raw2, pos: start2 });
      continue;
    }
    if (isDigit(ch) || ch === "-" && i + 1 < n && isDigit(input[i + 1])) {
      const start2 = i;
      let raw2 = "";
      if (ch === "-") {
        raw2 += "-";
        i++;
      }
      while (i < n && isDigit(input[i])) {
        raw2 += input[i];
        i++;
      }
      if (i < n && input[i] === ".") {
        throw new InvalidUnitExpressionError(input, `decimal exponents are not supported (found "." at position ${i})`, i);
      }
      tokens.push({ type: "INT", value: raw2, pos: start2 });
      continue;
    }
    if (ch === ";" || ch === "," || ch === ":" || ch === "!" || ch === "&" || ch === "|" || ch === "\\") {
      throw new InvalidUnitExpressionError(input, `invalid character "${ch}" at position ${i}`, i);
    }
    const start = i;
    let raw = "";
    while (i < n) {
      const c = input[i];
      if (WHITESPACE_RE.test(c) || c === "(" || c === ")" || c === "/" || c === "^" || MUL_CHARS.has(c) || isSuperscript(c) || isDigit(c)) {
        break;
      }
      if (c === "." || c === ";" || c === "," || c === ":")
        break;
      raw += c;
      i++;
    }
    if (raw.length === 0) {
      throw new InvalidUnitExpressionError(input, `unexpected character "${ch}"`, i);
    }
    tokens.push({ type: "UNIT", value: raw, pos: start });
  }
  return tokens;
}
function superToInt(raw, input, pos) {
  let ascii = "";
  for (const ch of raw) {
    const mapped = SUPER_MAP[ch];
    if (mapped === undefined) {
      throw new InvalidUnitExpressionError(input, `invalid superscript character "${ch}"`, pos);
    }
    ascii += mapped;
  }
  const n = Number.parseInt(ascii, 10);
  if (!Number.isInteger(n)) {
    throw new InvalidUnitExpressionError(input, `superscript "${raw}" is not an integer`, pos);
  }
  return n;
}
function requireLinearOperands(a, b, rawExpr, op) {
  for (const u of [a, b]) {
    if (u.conversion.kind !== "linear") {
      throw new InvalidUnitExpressionError(rawExpr, `${op} requires linear units ("${u.symbol}" has a ${u.conversion.kind} conversion; logarithmic/custom units cannot be composed algebraically)`);
    }
  }
}
function multiplyUnits(a, b, rawExpr) {
  if (isAffineUnit(a) || isAffineUnit(b)) {
    throw new InvalidUnitExpressionError(rawExpr, `affine units (${a.symbol}, ${b.symbol}) cannot be multiplied`);
  }
  requireLinearOperands(a, b, rawExpr, "multiplication");
  const dimension = multiplyDim(a.dimension, b.dimension);
  const scale = linearScaleOf(a) * linearScaleOf(b);
  if (!Number.isFinite(scale) || scale === 0) {
    throw new InvalidUnitExpressionError(rawExpr, "multiplication produced non-finite scale");
  }
  return makeUnit({
    symbol: `${a.symbol}·${b.symbol}`,
    dimension: isDimensionless(dimension) ? DIMENSIONLESS : dimension,
    conversion: { kind: "linear", scale },
    label: `${a.label ?? a.symbol}·${b.label ?? b.symbol}`
  });
}
function divideUnits(a, b, rawExpr) {
  if (isAffineUnit(a) || isAffineUnit(b)) {
    throw new InvalidUnitExpressionError(rawExpr, `affine units (${a.symbol}, ${b.symbol}) cannot be divided`);
  }
  requireLinearOperands(a, b, rawExpr, "division");
  const dimension = divideDim(a.dimension, b.dimension);
  const scale = linearScaleOf(a) / linearScaleOf(b);
  if (!Number.isFinite(scale) || scale === 0) {
    throw new InvalidUnitExpressionError(rawExpr, "division produced non-finite scale");
  }
  const denominatorNeedsParens = /[*·×\s/]/.test(b.symbol) && !isFullyParenthesized(b.symbol);
  const bSymbol = denominatorNeedsParens ? `(${b.symbol})` : b.symbol;
  const bLabel = denominatorNeedsParens ? `(${b.label ?? b.symbol})` : b.label ?? b.symbol;
  return makeUnit({
    symbol: `${a.symbol}/${bSymbol}`,
    dimension: isDimensionless(dimension) ? DIMENSIONLESS : dimension,
    conversion: { kind: "linear", scale },
    label: `${a.label ?? a.symbol} per ${bLabel}`
  });
}
function isFullyParenthesized(symbol) {
  if (!symbol.startsWith("(") || !symbol.endsWith(")"))
    return false;
  let depth = 0;
  for (let i = 0;i < symbol.length; i++) {
    if (symbol[i] === "(")
      depth++;
    else if (symbol[i] === ")") {
      depth--;
      if (depth === 0 && i !== symbol.length - 1)
        return false;
    }
  }
  return depth === 0;
}
function parenthesizeComposite(symbol) {
  if (!/[*·/×^()\s]/.test(symbol))
    return symbol;
  if (isFullyParenthesized(symbol))
    return symbol;
  return `(${symbol})`;
}
function powUnit(base, exponent, rawExpr) {
  if (!Number.isInteger(exponent)) {
    throw new InvalidUnitExpressionError(rawExpr, `exponent must be an integer, got ${exponent}`);
  }
  if (isAffineUnit(base)) {
    if (exponent !== 1) {
      throw new InvalidUnitExpressionError(rawExpr, `affine unit "${base.symbol}" cannot be raised to power ${exponent}`);
    }
    return base;
  }
  if (exponent === 0) {
    return makeUnit({
      symbol: "1",
      dimension: DIMENSIONLESS,
      conversion: { kind: "linear", scale: 1 },
      label: "dimensionless"
    });
  }
  if (exponent === 1)
    return base;
  if (base.conversion.kind !== "linear") {
    throw new InvalidUnitExpressionError(rawExpr, `power requires a linear unit ("${base.symbol}" has a ${base.conversion.kind} conversion)`);
  }
  const dimension = powDim(base.dimension, exponent);
  const scale = Math.pow(linearScaleOf(base), exponent);
  if (!Number.isFinite(scale) || scale === 0) {
    throw new InvalidUnitExpressionError(rawExpr, `power produced non-finite scale for exponent ${exponent}`);
  }
  const baseSymbol = parenthesizeComposite(base.symbol);
  const baseLabel = parenthesizeComposite(base.label ?? base.symbol);
  return makeUnit({
    symbol: `${baseSymbol}^${exponent}`,
    dimension,
    conversion: { kind: "linear", scale },
    label: `${baseLabel}^${exponent}`
  });
}
function extractBasis(raw) {
  const dmMatch = raw.match(/^(.*)\s+DM$/);
  if (dmMatch?.[1] !== undefined)
    return { core: dmMatch[1].trim(), basis: "DM" };
  const asFedMatch = raw.match(/^(.*)\s+asFed$/);
  if (asFedMatch?.[1] !== undefined)
    return { core: asFedMatch[1].trim(), basis: "asFed" };
  return { core: raw, basis: undefined };
}
function parseTokens(tokens, input, registry, strict) {
  let pos = 0;
  function peek() {
    return tokens[pos];
  }
  function consume() {
    const t = tokens[pos];
    if (!t)
      throw new InvalidUnitExpressionError(input, "unexpected end of expression", input.length);
    pos++;
    return t;
  }
  function parseFactor(depth) {
    if (depth > MAX_NESTING_DEPTH) {
      throw new InvalidUnitExpressionError(input, `parenthesis nesting exceeds maximum depth ${MAX_NESTING_DEPTH}`);
    }
    const t = peek();
    if (!t) {
      throw new InvalidUnitExpressionError(input, "unexpected end, expected unit or '('", input.length);
    }
    if (t.type === "LPAREN") {
      consume();
      const inner = parseExpression(depth + 1);
      const next = peek();
      if (!next || next.type !== "RPAREN") {
        throw new InvalidUnitExpressionError(input, `expected ")" to close "(" at position ${t.pos}`, t.pos);
      }
      consume();
      return inner;
    }
    if (t.type === "UNIT") {
      consume();
      let unit;
      try {
        unit = registry.resolve(t.value);
      } catch (e) {
        if (e instanceof UnsupportedUnitError) {
          throw e;
        }
        throw e;
      }
      return unit;
    }
    if (t.type === "INT" && t.value === "1") {
      consume();
      return makeUnit({
        symbol: "1",
        dimension: DIMENSIONLESS,
        toBaseFactor: 1,
        label: "dimensionless"
      });
    }
    throw new InvalidUnitExpressionError(input, `expected unit or "(" but found "${t.value}" at position ${t.pos}`, t.pos);
  }
  function parseExponentTail(base) {
    const next = peek();
    if (!next)
      return base;
    if (next.type === "POW") {
      consume();
      const afterPow = peek();
      if (!afterPow) {
        throw new InvalidUnitExpressionError(input, 'expected integer after "^"', next.pos);
      }
      if (afterPow.type === "INT") {
        const intTok = consume();
        const exp = Number.parseInt(intTok.value, 10);
        if (!Number.isInteger(exp)) {
          throw new InvalidUnitExpressionError(input, `exponent "${intTok.value}" is not an integer`, intTok.pos);
        }
        return powUnit(base, exp, input);
      }
      if (afterPow.type === "SUPER") {
        const superTok = consume();
        const exp = superToInt(superTok.value, input, superTok.pos);
        return powUnit(base, exp, input);
      }
      throw new InvalidUnitExpressionError(input, `expected integer or superscript after "^" but found "${afterPow.value}"`, afterPow.pos);
    }
    if (next.type === "SUPER") {
      const superTok = consume();
      const exp = superToInt(superTok.value, input, superTok.pos);
      return powUnit(base, exp, input);
    }
    if (next.type === "INT") {
      if (strict) {
        throw new InvalidUnitExpressionError(input, `strict mode requires "^" for exponents (found "${next.value}" at position ${next.pos})`, next.pos);
      }
      const intTok = consume();
      const exp = Number.parseInt(intTok.value, 10);
      if (!Number.isInteger(exp)) {
        throw new InvalidUnitExpressionError(input, `exponent "${intTok.value}" is not an integer`, intTok.pos);
      }
      return powUnit(base, exp, input);
    }
    return base;
  }
  function parseTerm(depth) {
    let left = parseFactor(depth);
    left = parseExponentTail(left);
    return left;
  }
  function parseExpression(depth) {
    if (tokens.length === 0) {
      throw new InvalidUnitExpressionError(input, "empty unit expression", 0);
    }
    let left = parseTerm(depth);
    while (true) {
      const next = peek();
      if (!next)
        break;
      if (next.type === "DIV") {
        consume();
        const right = parseTerm(depth);
        left = divideUnits(left, right, input);
        continue;
      }
      if (next.type === "MUL") {
        consume();
        const right = parseTerm(depth);
        left = multiplyUnits(left, right, input);
        continue;
      }
      if (next.type === "UNIT" || next.type === "LPAREN") {
        if (strict) {
          throw new InvalidUnitExpressionError(input, `strict mode requires explicit operators ("*", "/", "·") between units (found "${next.value}" at position ${next.pos})`, next.pos);
        }
        const right = parseTerm(depth);
        left = multiplyUnits(left, right, input);
        continue;
      }
      if (next.type === "RPAREN") {
        break;
      }
      if (next.type === "POW" || next.type === "INT" || next.type === "SUPER") {
        throw new InvalidUnitExpressionError(input, `unexpected token "${next.value}" at position ${next.pos}`, next.pos);
      }
      break;
    }
    return left;
  }
  const result = parseExpression(0);
  if (pos < tokens.length) {
    const leftover = tokens[pos];
    throw new InvalidUnitExpressionError(input, `unexpected token "${leftover.value}" at position ${leftover.pos}`, leftover.pos);
  }
  return result;
}
var MAX_CACHE_SIZE = 500;
var MAX_UNIT_EXPRESSION_LENGTH = 4096;
var MAX_NESTING_DEPTH = 100;
var parseCaches = /* @__PURE__ */ new WeakMap;
function cacheFor(registry) {
  let cache = parseCaches.get(registry);
  if (!cache) {
    cache = /* @__PURE__ */ new Map;
    parseCaches.set(registry, cache);
  }
  return cache;
}
function cacheKeyFor(registry, trimmed) {
  return `${registry.version}::${trimmed}`;
}
function cacheSet(cache, key, unit) {
  if (cache.size >= MAX_CACHE_SIZE) {
    const firstKey = cache.keys().next().value;
    if (firstKey)
      cache.delete(firstKey);
  }
  cache.set(key, unit);
}
var SIMPLE_IDENTIFIER_RE = /^[^\s()/^*.·⋅×0-9⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺.;,:!&|\\-]+$/u;
function attachBasis(unit, basis) {
  if (!basis)
    return unit;
  return makeUnit({
    ...unit,
    basis
  });
}
function parseUnit(input, registry = defaultUnitRegistry, opts = {}) {
  if (typeof input !== "string") {
    throw new InvalidUnitExpressionError(String(input), "unit expression must be a string");
  }
  const trimmed = input.normalize("NFC").trim();
  if (trimmed.length === 0) {
    throw new InvalidUnitExpressionError(input, "empty unit expression");
  }
  if (trimmed.length > MAX_UNIT_EXPRESSION_LENGTH) {
    throw new InvalidUnitExpressionError(input, `unit expression exceeds maximum length ${MAX_UNIT_EXPRESSION_LENGTH}`);
  }
  const strict = opts.strict ?? false;
  const cache = cacheFor(registry);
  const key = `${cacheKeyFor(registry, trimmed)}::${strict ? "strict" : "lenient"}`;
  const cached = cache.get(key);
  if (cached)
    return cached;
  const { core, basis } = extractBasis(trimmed);
  if (SIMPLE_IDENTIFIER_RE.test(core)) {
    try {
      const unit2 = attachBasis(registry.resolve(core), basis);
      cacheSet(cache, key, unit2);
      return unit2;
    } catch (e) {
      if (e instanceof UnsupportedUnitError)
        ;
      else {
        throw e;
      }
    }
  }
  const rawCore = core;
  let unit;
  try {
    const tokens = tokenize(rawCore);
    if (tokens.length === 0) {
      throw new InvalidUnitExpressionError(input, "empty unit expression after basis extraction");
    }
    const first = tokens[0];
    const last = tokens[tokens.length - 1];
    if (first && (first.type === "DIV" || first.type === "MUL")) {
      throw new InvalidUnitExpressionError(input, `expression cannot start with "${first.value}"`, first.pos);
    }
    if (last && (last.type === "DIV" || last.type === "MUL" || last.type === "POW")) {
      throw new InvalidUnitExpressionError(input, `expression cannot end with "${last.value}"`, last.pos);
    }
    for (let i = 0;i < tokens.length - 1; i++) {
      const a = tokens[i];
      const b = tokens[i + 1];
      if (a.type === "DIV" && b.type === "DIV" || a.type === "MUL" && b.type === "MUL") {
        throw new InvalidUnitExpressionError(input, `consecutive operators "${a.value}${b.value}"`, b.pos);
      }
      if (a.type === "POW" && b.type === "POW") {
        throw new InvalidUnitExpressionError(input, `consecutive "^" operators`, b.pos);
      }
    }
    unit = parseTokens(tokens, rawCore, registry, strict);
  } catch (e) {
    if (e instanceof InvalidUnitExpressionError || e instanceof UnsupportedUnitError)
      throw e;
    throw new InvalidUnitExpressionError(input, e.message);
  }
  unit = attachBasis(unit, basis);
  cacheSet(cache, key, unit);
  return unit;
}
var POLICY_PATTERN = /^(dimensional-only|semantic-aware|strict-semantic)$/;
function isSemanticPolicy(value) {
  return typeof value === "string" && POLICY_PATTERN.test(value);
}
var KIND_ID_PATTERN = /^[a-z][a-z0-9-]*$/;
function assertDeclarative(value, owner, depth = 0) {
  if (depth > 4)
    throw new UnitEngineError(`${owner} metadata is nested too deeply`);
  if (value === null || value === undefined)
    return;
  const t = typeof value;
  if (t === "function" || t === "symbol") {
    throw new UnitEngineError(`${owner} metadata must not contain executable values`);
  }
  if (t !== "object")
    return;
  if (Array.isArray(value)) {
    for (const item of value)
      assertDeclarative(item, owner, depth + 1);
    return;
  }
  const record = value;
  if (Object.prototype.hasOwnProperty.call(record, "__proto__") || Object.prototype.hasOwnProperty.call(record, "constructor") || Object.prototype.hasOwnProperty.call(record, "prototype")) {
    throw new UnitEngineError(`${owner} metadata contains forbidden keys`);
  }
  for (const v of Object.values(record))
    assertDeclarative(v, owner, depth + 1);
}
var QuantityKindRegistry = class _QuantityKindRegistry {
  kinds = /* @__PURE__ */ new Map;
  constructor(seed2 = defaultSeedKinds()) {
    for (const kind of seed2)
      this.register(kind);
  }
  register(kind) {
    if (!kind || typeof kind !== "object" || Array.isArray(kind)) {
      throw new UnitEngineError("Quantity kind must be a plain object");
    }
    const record = kind;
    if (Object.prototype.hasOwnProperty.call(record, "__proto__") || Object.prototype.hasOwnProperty.call(record, "constructor") || Object.prototype.hasOwnProperty.call(record, "prototype")) {
      throw new UnitEngineError("Quantity kind contains forbidden keys");
    }
    if (typeof kind.id !== "string" || !KIND_ID_PATTERN.test(kind.id)) {
      throw new UnitEngineError(`Quantity kind id must match /^[a-z][a-z0-9-]*$/, got "${String(kind.id)}"`);
    }
    if (this.kinds.has(kind.id)) {
      throw new UnitEngineError(`Quantity kind "${kind.id}" is already registered`);
    }
    if (typeof kind.name !== "string" || kind.name.trim().length === 0) {
      throw new UnitEngineError(`Quantity kind "${kind.id}" needs a non-empty name`);
    }
    if (!kind.dimension || typeof kind.dimension !== "object" || Array.isArray(kind.dimension)) {
      throw new UnitEngineError(`Quantity kind "${kind.id}" needs a dimension vector`);
    }
    if (kind.compatibleKinds !== undefined) {
      if (!Array.isArray(kind.compatibleKinds) || kind.compatibleKinds.some((c) => typeof c !== "string")) {
        throw new UnitEngineError(`Quantity kind "${kind.id}" compatibleKinds must be an array of kind-id strings`);
      }
      if (kind.compatibleKinds.includes(kind.id)) {
        throw new UnitEngineError(`Quantity kind "${kind.id}" cannot list itself as compatible`);
      }
    }
    assertDeclarative(kind.metadata, `Quantity kind "${kind.id}"`);
    this.kinds.set(kind.id, Object.freeze({
      ...kind,
      dimension: Object.freeze({ ...kind.dimension }),
      compatibleKinds: kind.compatibleKinds === undefined ? undefined : Object.freeze([...kind.compatibleKinds])
    }));
  }
  has(id) {
    return this.kinds.has(id);
  }
  require(id) {
    const kind = this.kinds.get(id);
    if (!kind)
      throw new UnitEngineError(`Unknown quantity kind "${id}"`);
    return kind;
  }
  list() {
    return [...this.kinds.values()].sort((a, b) => a.id.localeCompare(b.id));
  }
  snapshot() {
    const snap = new _QuantityKindRegistry([]);
    for (const [id, kind] of this.kinds)
      snap.kinds.set(id, kind);
    return snap;
  }
};
function defaultSeedKinds() {
  const dimensionless = defineDimension({});
  return [
    {
      id: "angle",
      name: "Plane angle",
      dimension: dimensionless,
      description: "Plane angle (rad, deg, rev). Dimensionless per SI; kind-gated for trig."
    },
    {
      id: "solid-angle",
      name: "Solid angle",
      dimension: dimensionless,
      description: "Solid angle (sr). Dimensionless per SI; distinct kind from plane angle."
    },
    {
      id: "frequency",
      name: "Frequency",
      dimension: defineDimension({ T: -1 }),
      description: "Periodic-event rate (Hz). Same dimension as activity, different kind."
    },
    {
      id: "activity",
      name: "Radioactivity",
      dimension: defineDimension({ T: -1 }),
      description: "Nuclear decay rate (Bq, Ci). Same dimension as frequency, different kind."
    },
    {
      id: "absorbed-dose",
      name: "Absorbed dose",
      dimension: defineDimension({ E: 1, M: -1 }),
      description: "Energy deposited per mass (Gy, rd). Same dimension vector as equivalent dose."
    },
    {
      id: "equivalent-dose",
      name: "Equivalent dose",
      dimension: defineDimension({ E: 1, M: -1 }),
      description: "Biologically weighted dose (Sv, rem). Same dimension vector as absorbed dose."
    },
    {
      id: "temperature-absolute",
      name: "Absolute temperature",
      dimension: defineDimension({ Temp: 1 }),
      description: "Thermodynamic temperature on an absolute scale (K, °C, °F, °R)."
    },
    {
      id: "temperature-difference",
      name: "Temperature difference",
      dimension: defineDimension({ Temp: 1 }),
      description: "Temperature interval (ΔK = Δ°C). Same dimension as absolute; intervals and absolutes must not mix silently."
    },
    {
      id: "luminous-intensity",
      name: "Luminous intensity",
      dimension: defineDimension({ J: 1 }),
      description: "Photometric base quantity (cd)."
    },
    {
      id: "luminous-flux",
      name: "Luminous flux",
      dimension: defineDimension({ J: 1 }),
      description: "Photometric flux (lm = cd·sr). Same dimension as intensity, different kind."
    },
    {
      id: "illuminance",
      name: "Illuminance",
      dimension: defineDimension({ J: 1, L: -2 }),
      description: "Flux per area (lx)."
    },
    {
      id: "information",
      name: "Digital information",
      dimension: defineDimension({ Info: 1 }),
      description: "Digital information (bit, byte). Dedicated dimension, not a pure ratio."
    }
  ];
}
var defaultQuantityKindRegistry = new QuantityKindRegistry;
function areKindsCompatible(a, b, policy, registry = defaultQuantityKindRegistry) {
  if (!isSemanticPolicy(policy)) {
    throw new UnitEngineError(`Unknown semantic policy "${String(policy)}"`);
  }
  if (policy === "dimensional-only")
    return true;
  if (a === b)
    return true;
  if (policy === "strict-semantic")
    return false;
  if (a === undefined || b === undefined)
    return true;
  const aDef = registry.has(a) ? registry.require(a) : undefined;
  const bDef = registry.has(b) ? registry.require(b) : undefined;
  if (aDef?.compatibleKinds?.includes(b))
    return true;
  if (bDef?.compatibleKinds?.includes(a))
    return true;
  return false;
}
function assertSemanticCompatible(a, b, policy, registry = defaultQuantityKindRegistry) {
  if (!areKindsCompatible(a, b, policy, registry)) {
    throw new IncompatibleQuantityKindError(a, b, policy);
  }
}
function assertSemanticConvertible(fromKind, toKind, opts = {}) {
  const policy = opts.policy ?? "semantic-aware";
  const registry = opts.registry ?? defaultQuantityKindRegistry;
  if (policy === "dimensional-only")
    return;
  if (!areKindsCompatible(fromKind, toKind, policy, registry)) {
    throw new UnsupportedSemanticConversionError(fromKind ?? "unknown", toKind ?? "unknown");
  }
  for (const kindId of [fromKind, toKind]) {
    if (kindId === undefined)
      continue;
    const def = registry.has(kindId) ? registry.require(kindId) : undefined;
    if (def?.requiresContext === true && opts.context === undefined) {
      throw new MissingSemanticContextError(kindId, "caller-provided reference/standard");
    }
  }
}
var Quantity = class _Quantity {
  value;
  unit;
  get dimension() {
    return this.unit.dimension;
  }
  get kind() {
    return this.unit.metadata?.kind;
  }
  constructor(value, unit) {
    assertValidQuantityValue(value);
    this.value = value;
    this.unit = unit;
    Object.freeze(this);
  }
  static of(value, unitSymbol, registry = defaultUnitRegistry) {
    assertValidQuantityValue(value);
    if (typeof unitSymbol === "string" && unitSymbol.trim().length === 0) {
      throw new NumericalError("Unit symbol must be a non-empty string");
    }
    const unit = typeof unitSymbol === "string" ? parseUnit(unitSymbol, registry) : unitSymbol;
    return new _Quantity(value, unit);
  }
  withKind(kindId) {
    const def = defaultQuantityKindRegistry.require(kindId);
    if (!dimensionsEqual(def.dimension, this.dimension)) {
      throw new DimensionError(dimensionKey(def.dimension), dimensionKey(this.dimension));
    }
    return new _Quantity(this.value, makeUnit({
      id: this.unit.id,
      symbol: this.unit.symbol,
      name: this.unit.name,
      aliases: [...this.unit.aliases],
      dimension: this.unit.dimension,
      conversion: this.unit.conversion.kind === "linear" || this.unit.conversion.kind === "affine" ? { ...this.unit.conversion } : this.unit.conversion,
      basis: this.unit.basis,
      label: this.unit.label,
      metadata: { ...this.unit.metadata, kind: kindId }
    }));
  }
  requireKind(kindId, policy = "semantic-aware") {
    defaultQuantityKindRegistry.require(kindId);
    assertSemanticCompatible(this.kind, kindId, policy);
    return this;
  }
  toBase() {
    const baseValue = toBase(this.value, this.unit);
    checkFiniteResult(baseValue, "Quantity.toBase");
    return new _Quantity(baseValue, {
      ...this.unit,
      id: "base",
      symbol: "base",
      name: "base",
      aliases: [],
      conversion: { kind: "linear", scale: 1 },
      toBaseFactor: 1
    });
  }
  to(targetUnitSymbol, registry = defaultUnitRegistry, opts = {}) {
    const target = typeof targetUnitSymbol === "string" ? parseUnit(targetUnitSymbol, registry) : targetUnitSymbol;
    if (!dimensionsEqual(this.unit.dimension, target.dimension)) {
      throw new ImpossibleConversionError(this.unit.symbol, target.symbol);
    }
    assertSemanticConvertible(this.kind, target.metadata?.kind, {
      policy: opts.semanticPolicy ?? "dimensional-only",
      context: opts.context
    });
    if (this.unit.basis && target.basis && this.unit.basis !== target.basis) {
      throw new ConversionError(this.unit.symbol, target.symbol, `basis mismatch ("${this.unit.basis}" vs "${target.basis}") — use a domain BasisConverter`);
    }
    const newValue = convert(this.value, this.unit, target);
    checkFiniteResult(newValue, `Quantity.to(${target.symbol})`);
    return new _Quantity(newValue, target);
  }
  add(other, opts = {}) {
    this.assertSameDimension(other);
    assertSemanticCompatible(this.kind, other.kind, opts.semanticPolicy ?? "dimensional-only");
    if (isAffineUnit(this.unit) && isAffineUnit(other.unit)) {
      throw new InvalidAffineOperationError(`${this.unit.symbol} + ${other.unit.symbol}`, "adding two absolute temperatures is not physically meaningful; use temperature intervals");
    }
    if (isAffineUnit(this.unit) && !isAffineUnit(other.unit)) {
      const baseThis = toBase(this.value, this.unit);
      const baseOther = other.value * linearScaleOf(other.unit);
      const resultBase = baseThis + baseOther;
      checkFiniteResult(resultBase, "Quantity.add");
      const resultValue = (resultBase - this.unit.conversion.offset) / linearScaleOf(this.unit);
      return new _Quantity(resultValue, this.unit);
    }
    if (!isAffineUnit(this.unit) && isAffineUnit(other.unit)) {
      const baseOther = toBase(other.value, other.unit);
      const baseThis = this.value * linearScaleOf(this.unit);
      const resultBase = baseThis + baseOther;
      const resultValue = (resultBase - other.unit.conversion.offset) / linearScaleOf(other.unit);
      return new _Quantity(resultValue, other.unit);
    }
    const otherInThisUnit = other.to(this.unit);
    const result = this.value + otherInThisUnit.value;
    checkFiniteResult(result, "Quantity.add");
    return new _Quantity(result, this.unit);
  }
  subtract(other, opts = {}) {
    this.assertSameDimension(other);
    assertSemanticCompatible(this.kind, other.kind, opts.semanticPolicy ?? "dimensional-only");
    if (isAffineUnit(this.unit) && isAffineUnit(other.unit)) {
      const baseThis = toBase(this.value, this.unit);
      const baseOther = toBase(other.value, other.unit);
      const resultBase = baseThis - baseOther;
      checkFiniteResult(resultBase, "Quantity.subtract");
      if (this.unit.conversion.kind === "affine") {
        const deltaUnit = makeUnit({
          symbol: "K",
          dimension: this.unit.dimension,
          conversion: { kind: "linear", scale: 1 },
          label: "kelvin delta",
          metadata: { system: "SI", kind: "temperature-difference" }
        });
        return new _Quantity(resultBase, deltaUnit);
      }
      return new _Quantity(resultBase, this.unit);
    }
    if (isAffineUnit(this.unit) && !isAffineUnit(other.unit)) {
      const baseThis = toBase(this.value, this.unit);
      const baseOther = other.value * linearScaleOf(other.unit);
      const resultBase = baseThis - baseOther;
      const resultValue = (resultBase - this.unit.conversion.offset) / linearScaleOf(this.unit);
      return new _Quantity(resultValue, this.unit);
    }
    if (!isAffineUnit(this.unit) && isAffineUnit(other.unit)) {
      const baseThis = this.value * linearScaleOf(this.unit);
      const baseOther = toBase(other.value, other.unit);
      const resultBase = baseThis - baseOther;
      checkFiniteResult(resultBase, "Quantity.subtract");
      const deltaUnit = makeUnit({
        symbol: this.unit.symbol,
        dimension: this.unit.dimension,
        conversion: { kind: "linear", scale: linearScaleOf(this.unit) },
        label: `${this.unit.label} delta`,
        metadata: {
          system: this.unit.metadata?.system ?? "general",
          kind: "temperature-difference"
        }
      });
      return new _Quantity(resultBase / linearScaleOf(this.unit), deltaUnit);
    }
    const otherInThisUnit = other.to(this.unit);
    const result = this.value - otherInThisUnit.value;
    checkFiniteResult(result, "Quantity.subtract");
    return new _Quantity(result, this.unit);
  }
  multiply(other) {
    if (typeof other === "number")
      return this.scale(other);
    if (isAffineUnit(this.unit) || isAffineUnit(other.unit)) {
      throw new InvalidAffineOperationError(`${this.unit.symbol} × ${other.unit.symbol}`, "multiplying affine temperatures is not physically meaningful");
    }
    const resultDim = multiplyDim(this.unit.dimension, other.unit.dimension);
    const thisScale = linearScaleOf(this.unit);
    const otherScale = linearScaleOf(other.unit);
    const resultScale = thisScale * otherScale;
    checkFiniteResult(resultScale, "Quantity.multiply scale");
    const resultBaseValue = this.value * thisScale * other.value * otherScale;
    checkFiniteResult(resultBaseValue, "Quantity.multiply");
    const resultValue = resultBaseValue / resultScale;
    checkFiniteResult(resultValue, "Quantity.multiply");
    const resultUnit = makeUnit({
      symbol: `(${this.unit.symbol})·(${other.unit.symbol})`,
      dimension: resultDim,
      toBaseFactor: resultScale
    });
    return new _Quantity(resultValue, resultUnit);
  }
  divide(other) {
    if (typeof other === "number") {
      if (other === 0)
        throw new DivisionByZeroError(`Cannot divide quantity "${this.toString()}" by scalar 0.`);
      if (isAffineUnit(this.unit)) {
        throw new InvalidAffineOperationError(`${this.unit.symbol} / ${other}`, "dividing affine temperature by scalar is ambiguous; use temperature intervals");
      }
      return new _Quantity(this.value / other, this.unit);
    }
    if (isAffineUnit(this.unit) || isAffineUnit(other.unit)) {
      throw new InvalidAffineOperationError(`${this.unit.symbol} / ${other.unit.symbol}`, "dividing affine temperatures is not physically meaningful");
    }
    if (other.value === 0) {
      throw new DivisionByZeroError(`Cannot divide "${this.toString()}" by zero-valued quantity "${other.toString()}".`);
    }
    const resultDim = divideDim(this.unit.dimension, other.unit.dimension);
    const thisScale = linearScaleOf(this.unit);
    const otherScale = linearScaleOf(other.unit);
    const resultScale = thisScale / otherScale;
    checkFiniteResult(resultScale, "Quantity.divide scale");
    const resultBaseValue = this.value * thisScale / (other.value * otherScale);
    checkFiniteResult(resultBaseValue, "Quantity.divide");
    const resultValue = resultBaseValue / resultScale;
    checkFiniteResult(resultValue, "Quantity.divide");
    const resultUnit = makeUnit({
      symbol: `(${this.unit.symbol})/(${other.unit.symbol})`,
      dimension: resultDim,
      toBaseFactor: resultScale
    });
    return new _Quantity(resultValue, resultUnit);
  }
  scale(factor) {
    if (typeof factor !== "number")
      throw new NumericalError(`Scale factor must be a number, got ${typeof factor}`);
    if (isAffineUnit(this.unit)) {
      throw new InvalidAffineOperationError(`${this.unit.symbol} * ${factor}`, "scaling affine temperature is ambiguous; use temperature intervals");
    }
    const result = this.value * factor;
    checkFiniteResult(result, "Quantity.scale");
    return new _Quantity(result, this.unit);
  }
  negate() {
    return new _Quantity(-this.value, this.unit);
  }
  abs() {
    return new _Quantity(Math.abs(this.value), this.unit);
  }
  pow(power2) {
    if (!Number.isInteger(power2)) {
      throw new NumericalError(`Quantity.pow() power must be an integer, got ${power2}`);
    }
    if (isAbsoluteTemperatureUnit(this.unit) && power2 !== 0 && power2 !== 1) {
      throw new NumericalError(`Cannot raise absolute temperature "${this.unit.symbol}" to power ${power2}`);
    }
    if (power2 === 0) {
      return new _Quantity(1, {
        id: "1",
        symbol: "1",
        name: "dimensionless",
        aliases: [],
        dimension: {},
        conversion: { kind: "linear", scale: 1 },
        toBaseFactor: 1
      });
    }
    if (power2 === 1)
      return new _Quantity(this.value, this.unit);
    const newValue = Math.pow(this.value, power2);
    checkFiniteResult(newValue, `Quantity.pow(${power2})`);
    const newDim = powDim(this.dimension, power2);
    const newScale = Math.pow(linearScaleOf(this.unit), power2);
    checkFiniteResult(newScale, `Quantity.pow(${power2}) scale`);
    const base = /[*·/×^()\s]/.test(this.unit.symbol) ? `(${this.unit.symbol})` : this.unit.symbol;
    const newUnit = makeUnit({
      symbol: `${base}^${power2}`,
      dimension: newDim,
      toBaseFactor: newScale
    });
    return new _Quantity(newValue, newUnit);
  }
  min(other) {
    this.assertSameDimension(other);
    return this.toBase().value <= other.toBase().value ? new _Quantity(this.value, this.unit) : new _Quantity(other.value, other.unit);
  }
  max(other) {
    this.assertSameDimension(other);
    return this.toBase().value >= other.toBase().value ? new _Quantity(this.value, this.unit) : new _Quantity(other.value, other.unit);
  }
  round(decimals, mode = "half-up") {
    const rounded = roundValue(this.value, decimals, mode);
    checkFiniteResult(rounded, `Quantity.round(${decimals})`);
    return new _Quantity(rounded, this.unit);
  }
  roundTo(targetUnitSymbol, decimals = 0, mode = "half-up", registry = defaultUnitRegistry) {
    return this.to(targetUnitSymbol, registry).round(decimals, mode);
  }
  root(degree, name) {
    if (isAbsoluteTemperatureUnit(this.unit)) {
      throw new InvalidAffineOperationError(`${name}(${this.unit.symbol})`, "roots of absolute temperatures are not physically meaningful; use temperature intervals");
    }
    const newDim = rootDim(this.dimension, degree);
    const baseValue = this.value * linearScaleOf(this.unit);
    if (degree === 2 && baseValue < 0) {
      throw new NumericalError(`sqrt of negative value ${baseValue} is not a real quantity; use cbrt for odd roots of negatives`);
    }
    const newValue = degree === 2 ? Math.sqrt(baseValue) : Math.cbrt(baseValue);
    checkFiniteResult(newValue, `Quantity.${name}`);
    const newUnit = makeUnit({
      symbol: `${name}(${this.unit.symbol})`,
      dimension: newDim,
      toBaseFactor: 1
    });
    return new _Quantity(newValue, newUnit);
  }
  sqrt() {
    return this.root(2, "sqrt");
  }
  cbrt() {
    return this.root(3, "cbrt");
  }
  reciprocal() {
    if (isAffineUnit(this.unit)) {
      throw new InvalidAffineOperationError(`1/(${this.unit.symbol})`, "reciprocal of absolute temperature is not physically meaningful; use temperature intervals");
    }
    if (this.value === 0) {
      throw new DivisionByZeroError(`Cannot take reciprocal of zero-valued quantity "${this.toString()}".`);
    }
    const newValue = 1 / this.value;
    checkFiniteResult(newValue, "Quantity.reciprocal");
    const newDim = powDim(this.dimension, -1);
    const newUnit = makeUnit({
      symbol: `(${this.unit.symbol})⁻¹`,
      dimension: newDim,
      toBaseFactor: 1 / linearScaleOf(this.unit)
    });
    return new _Quantity(newValue, newUnit);
  }
  sign() {
    return new _Quantity(Math.sign(this.value), DIMENSIONLESS_UNIT);
  }
  clamp(min, max) {
    this.assertSameDimension(min);
    this.assertSameDimension(max);
    if (min.toBase().value > max.toBase().value) {
      throw new NumericalError(`clamp min (${min.toString()}) must not exceed max (${max.toString()})`);
    }
    if (this.lessThan(min))
      return min.to(this.unit);
    if (this.greaterThan(max))
      return max.to(this.unit);
    return new _Quantity(this.value, this.unit);
  }
  modulo(other) {
    this.assertSameDimension(other);
    if (isAffineUnit(this.unit) || isAffineUnit(other.unit)) {
      throw new InvalidAffineOperationError(`${this.unit.symbol} % ${other.unit.symbol}`, "modulo on affine units is ambiguous; use temperature intervals");
    }
    const divisor = other.to(this.unit);
    if (divisor.value === 0) {
      throw new DivisionByZeroError(`Cannot take "${this.toString()}" modulo zero-valued quantity "${other.toString()}".`);
    }
    const result = this.value % divisor.value;
    checkFiniteResult(result, "Quantity.modulo");
    return new _Quantity(result, this.unit);
  }
  requireDimensionless(_op) {
    if (!isDimensionless(this.dimension)) {
      throw new DimensionError("dimensionless", this.unit.symbol);
    }
  }
  dimensionlessResult(op, value) {
    checkFiniteResult(value, `Quantity.${op}`);
    return new _Quantity(value, DIMENSIONLESS_UNIT);
  }
  sin() {
    this.requireDimensionless("sin");
    return this.dimensionlessResult("sin", Math.sin(this.value));
  }
  cos() {
    this.requireDimensionless("cos");
    return this.dimensionlessResult("cos", Math.cos(this.value));
  }
  tan() {
    this.requireDimensionless("tan");
    return this.dimensionlessResult("tan", Math.tan(this.value));
  }
  exp() {
    this.requireDimensionless("exp");
    return this.dimensionlessResult("exp", Math.exp(this.value));
  }
  ln() {
    this.requireDimensionless("ln");
    if (!(this.value > 0)) {
      throw new NumericalError(`ln requires a positive value, got ${String(this.value)} (NaN, zero and negatives are outside the real domain)`);
    }
    return this.dimensionlessResult("ln", Math.log(this.value));
  }
  log10() {
    this.requireDimensionless("log10");
    if (!(this.value > 0)) {
      throw new NumericalError(`log10 requires a positive value, got ${String(this.value)} (NaN, zero and negatives are outside the real domain)`);
    }
    return this.dimensionlessResult("log10", Math.log10(this.value));
  }
  isZero() {
    return this.value === 0;
  }
  isPositive() {
    return this.value > 0;
  }
  isNegative() {
    return this.value < 0;
  }
  isDimensionless() {
    return isDimensionless(this.dimension);
  }
  exactEquals(other) {
    if (!dimensionsEqual(this.unit.dimension, other.unit.dimension))
      return false;
    return Object.is(this.toBase().value, other.toBase().value);
  }
  equals(other, epsilon = 1e-9) {
    if (!dimensionsEqual(this.unit.dimension, other.unit.dimension))
      return false;
    const opts = typeof epsilon === "number" ? { epsilon } : epsilon;
    return approxEqual(this.toBase().value, other.toBase().value, opts);
  }
  approximatelyEquals(other, epsilon = 1e-9) {
    return this.equals(other, epsilon);
  }
  hasSameDimension(other) {
    return dimensionsEqual(this.unit.dimension, other.unit.dimension);
  }
  lessThan(other) {
    this.assertSameDimension(other);
    return this.toBase().value < other.toBase().value;
  }
  lessThanOrEqual(other) {
    this.assertSameDimension(other);
    return this.toBase().value <= other.toBase().value;
  }
  greaterThan(other) {
    this.assertSameDimension(other);
    return this.toBase().value > other.toBase().value;
  }
  greaterThanOrEqual(other) {
    this.assertSameDimension(other);
    return this.toBase().value >= other.toBase().value;
  }
  assertSameDimension(other) {
    if (!dimensionsEqual(this.unit.dimension, other.unit.dimension)) {
      throw new UnitMismatchError(this.unit.symbol, other.unit.symbol);
    }
  }
  toString() {
    return `${this.value} ${this.unit.symbol}${this.unit.basis ? ` ${this.unit.basis}` : ""}`;
  }
};
function hasOwnPollutionKeys(obj) {
  return Object.prototype.hasOwnProperty.call(obj, "__proto__") || Object.prototype.hasOwnProperty.call(obj, "constructor") || Object.prototype.hasOwnProperty.call(obj, "prototype");
}
var DIMENSION_ID_RE = /^[A-Za-z][A-Za-z0-9_]*$/;
function isDimension(value) {
  if (value === null || typeof value !== "object")
    return false;
  if (Array.isArray(value))
    return false;
  const obj = value;
  if (hasOwnPollutionKeys(obj))
    return false;
  for (const key of Object.keys(obj)) {
    if (!DIMENSION_ID_RE.test(key))
      return false;
    const v = obj[key];
    if (typeof v !== "number" || !Number.isInteger(v))
      return false;
  }
  return true;
}
var SUPERSCRIPT_MAP = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "-": "⁻",
  "+": "⁺"
};
var SUPERSCRIPT_REVERSE = Object.fromEntries(Object.entries(SUPERSCRIPT_MAP).map(([k, v]) => [v, k]));
var CalculationRuleRegistry = class {
  rules = /* @__PURE__ */ new Map;
  register(key, rule) {
    this.rules.set(key, rule);
  }
  has(key) {
    return this.rules.has(key);
  }
  resolve(key) {
    const rule = this.rules.get(key);
    if (!rule)
      throw new RuleNotFoundError(key);
    return rule;
  }
  run(key, ...inputs) {
    return this.resolve(key)(...inputs);
  }
  listKeys() {
    return [...this.rules.keys()];
  }
};
var defaultCalculationRuleRegistry = new CalculationRuleRegistry;
var FUNCTION_NAME_RE = /^[a-z][a-z0-9_]*$/;
var FunctionRegistry = class _FunctionRegistry {
  functions = /* @__PURE__ */ new Map;
  aliases = /* @__PURE__ */ new Map;
  generation = 0;
  constructor(seed2 = defaultScientificFunctions()) {
    for (const fn of seed2)
      this.register(fn);
  }
  get version() {
    return this.generation;
  }
  register(fn) {
    if (!fn || typeof fn !== "object" || Array.isArray(fn)) {
      throw new ExpressionError("Function definition must be a plain object.");
    }
    if (typeof fn.name !== "string" || !FUNCTION_NAME_RE.test(fn.name)) {
      throw new ExpressionError(`Invalid function name "${String(fn.name)}" (expected /^[a-z][a-z0-9_]*$/).`);
    }
    if (this.functions.has(fn.name) || this.aliases.has(fn.name)) {
      throw new ExpressionError(`Function "${fn.name}" collides with a registered function or alias.`);
    }
    if (!Number.isInteger(fn.minArity) || fn.minArity < 0) {
      throw new ExpressionError(`Function "${fn.name}" needs an integer minArity >= 0.`);
    }
    if (!Number.isInteger(fn.maxArity) || fn.maxArity < fn.minArity) {
      throw new ExpressionError(`Function "${fn.name}" needs an integer maxArity >= minArity.`);
    }
    if (typeof fn.evaluate !== "function" || typeof fn.inferDimension !== "function") {
      throw new ExpressionError(`Function "${fn.name}" needs evaluate and inferDimension implementations.`);
    }
    if (fn.requiresKind !== undefined && typeof fn.requiresKind !== "string") {
      throw new ExpressionError(`Function "${fn.name}" requiresKind must be a string.`);
    }
    if (fn.outputKind !== undefined && typeof fn.outputKind !== "string") {
      throw new ExpressionError(`Function "${fn.name}" outputKind must be a string.`);
    }
    const aliases = fn.aliases ?? [];
    if (!Array.isArray(aliases) || aliases.some((a) => typeof a !== "string" || !FUNCTION_NAME_RE.test(a))) {
      throw new ExpressionError(`Function "${fn.name}" aliases must be an array of valid function names.`);
    }
    for (const alias of aliases) {
      if (alias === fn.name) {
        throw new ExpressionError(`Function "${fn.name}" cannot alias itself.`);
      }
      if (this.functions.has(alias) || this.aliases.has(alias)) {
        throw new ExpressionError(`Function alias "${alias}" collides with an existing function or alias.`);
      }
    }
    this.functions.set(fn.name, Object.freeze({ ...fn, aliases: Object.freeze([...aliases]) }));
    for (const alias of aliases)
      this.aliases.set(alias, fn.name);
    this.generation++;
  }
  canonicalName(name) {
    if (this.functions.has(name))
      return name;
    return this.aliases.get(name);
  }
  has(name) {
    return this.functions.has(name) || this.aliases.has(name);
  }
  require(name) {
    const canonical = this.functions.has(name) ? name : this.aliases.get(name);
    const fn = canonical === undefined ? undefined : this.functions.get(canonical);
    if (!fn)
      throw new ExpressionError(`Unknown function "${name}".`);
    return fn;
  }
  list() {
    return [...this.functions.keys()].sort();
  }
  listAliases() {
    return Object.freeze([...this.aliases.entries()].sort(([a], [b]) => a < b ? -1 : 1).map(([alias, target]) => Object.freeze([alias, target])));
  }
  snapshot() {
    const snap = new _FunctionRegistry([]);
    for (const [name, fn] of this.functions)
      snap.functions.set(name, fn);
    for (const [alias, target] of this.aliases)
      snap.aliases.set(alias, target);
    snap.generation = this.functions.size;
    return snap;
  }
  call(name, args) {
    const fn = this.require(name);
    if (args.length < fn.minArity || args.length > fn.maxArity) {
      throw new ExpressionError(`Function "${name}" expects ${fn.minArity === fn.maxArity ? `${fn.minArity}` : `${fn.minArity}..${fn.maxArity}`} argument(s), got ${args.length}.`);
    }
    return fn.evaluate(args);
  }
  infer(name, argDims) {
    const fn = this.require(name);
    if (argDims.length < fn.minArity || argDims.length > fn.maxArity) {
      throw new ExpressionError(`Function "${name}" expects ${fn.minArity === fn.maxArity ? `${fn.minArity}` : `${fn.minArity}..${fn.maxArity}`} argument(s), got ${argDims.length}.`);
    }
    return fn.inferDimension(argDims);
  }
};
function unary(name, description) {
  return { name, description };
}
function dimensionlessOf(fnName, argDims) {
  if (argDims.length !== 1 || !isDimensionless(argDims[0])) {
    throw new ExpressionError(`Function "${fnName}" requires one dimensionless argument (radians convention for trig).`);
  }
  return {};
}
function defaultScientificFunctions() {
  const defs = [
    {
      ...unary("sqrt", "Square root (exact dimensions only; rejects negatives/affine via Quantity)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].sqrt(),
      inferDimension: (dims) => rootDim(dims[0], 2)
    },
    {
      ...unary("cbrt", "Cube root (exact dimensions only)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].cbrt(),
      inferDimension: (dims) => rootDim(dims[0], 3)
    },
    {
      ...unary("abs", "Absolute value (unit preserved)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].abs(),
      inferDimension: (dims) => dims[0]
    },
    {
      ...unary("negate", "Arithmetic negation (unit preserved)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].negate(),
      inferDimension: (dims) => dims[0]
    },
    {
      ...unary("reciprocal", "Multiplicative inverse (dimension inverted)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].reciprocal(),
      inferDimension: (dims) => powDim(dims[0], -1)
    },
    {
      name: "min",
      description: "Minimum by base value (same dimension required).",
      minArity: 2,
      maxArity: 2,
      evaluate: (args) => args[0].min(args[1]),
      inferDimension: (dims) => {
        if (!dimensionsEqual(dims[0], dims[1])) {
          throw new ExpressionError('Function "min" requires dimensionally compatible arguments.');
        }
        return dims[0];
      }
    },
    {
      name: "max",
      description: "Maximum by base value (same dimension required).",
      minArity: 2,
      maxArity: 2,
      evaluate: (args) => args[0].max(args[1]),
      inferDimension: (dims) => {
        if (!dimensionsEqual(dims[0], dims[1])) {
          throw new ExpressionError('Function "max" requires dimensionally compatible arguments.');
        }
        return dims[0];
      }
    },
    {
      ...unary("exp", "Exponential (dimensionless only)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].exp(),
      inferDimension: (dims) => dimensionlessOf("exp", dims)
    },
    {
      ...unary("ln", "Natural logarithm (dimensionless only)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].ln(),
      inferDimension: (dims) => dimensionlessOf("ln", dims)
    },
    {
      ...unary("log10", "Base-10 logarithm (dimensionless only)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].log10(),
      inferDimension: (dims) => dimensionlessOf("log10", dims)
    },
    {
      ...unary("sin", "Sine (dimensionless radians; kind-gated to angle by the formula layer)."),
      minArity: 1,
      maxArity: 1,
      requiresKind: "angle",
      evaluate: (args) => args[0].sin(),
      inferDimension: (dims) => dimensionlessOf("sin", dims)
    },
    {
      ...unary("cos", "Cosine (dimensionless radians; kind-gated to angle by the formula layer)."),
      minArity: 1,
      maxArity: 1,
      requiresKind: "angle",
      evaluate: (args) => args[0].cos(),
      inferDimension: (dims) => dimensionlessOf("cos", dims)
    },
    {
      ...unary("tan", "Tangent (dimensionless radians; kind-gated to angle by the formula layer)."),
      minArity: 1,
      maxArity: 1,
      requiresKind: "angle",
      evaluate: (args) => args[0].tan(),
      inferDimension: (dims) => dimensionlessOf("tan", dims)
    }
  ];
  return defs;
}
var defaultFunctionRegistry = new FunctionRegistry;
var DEFAULT_MAX_DEPTH = 64;
var DEFAULT_MAX_NODES = 2048;
var DEFAULT_MAX_SERIALIZED_CHARS = 65536;
var VARIABLE_NAME_RE = /^[A-Za-z][A-Za-z0-9_]*$/;
function resolveLimits(limits) {
  const maxDepth = limits?.maxDepth ?? DEFAULT_MAX_DEPTH;
  const maxNodes = limits?.maxNodes ?? DEFAULT_MAX_NODES;
  const maxSerializedChars = limits?.maxSerializedChars ?? DEFAULT_MAX_SERIALIZED_CHARS;
  if (!Number.isInteger(maxDepth) || maxDepth < 1) {
    throw new ExpressionLimitError(`maxDepth must be a positive integer, got ${String(maxDepth)}`);
  }
  if (!Number.isInteger(maxNodes) || maxNodes < 1) {
    throw new ExpressionLimitError(`maxNodes must be a positive integer, got ${String(maxNodes)}`);
  }
  return { maxDepth, maxNodes, maxSerializedChars };
}
function assertValidVariableName(name) {
  if (typeof name !== "string" || !VARIABLE_NAME_RE.test(name)) {
    throw new ExpressionError(`Invalid variable name "${String(name)}" (expected /^[A-Za-z][A-Za-z0-9_]*$/).`);
  }
}
var FUNCTION_NAME_RE2 = /^[a-z][a-z0-9_]*$/;
var KNOWN_KINDS = /* @__PURE__ */ new Set([
  "literal",
  "variable",
  "add",
  "subtract",
  "multiply",
  "divide",
  "power",
  "convert",
  "call"
]);
function hasPollutionKey(obj) {
  return Object.prototype.hasOwnProperty.call(obj, "__proto__") || Object.prototype.hasOwnProperty.call(obj, "constructor") || Object.prototype.hasOwnProperty.call(obj, "prototype");
}
function assertIsExpression(value, what = "expression") {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new ExpressionError(`Invalid ${what}: expected an expression node object.`);
  }
  const node = value;
  if (hasPollutionKey(node)) {
    throw new ExpressionError(`Invalid ${what}: forbidden prototype keys.`);
  }
  if (typeof node.kind !== "string" || !KNOWN_KINDS.has(node.kind)) {
    throw new ExpressionError(`Invalid ${what}: unknown node kind "${String(node.kind)}".`);
  }
}
function validateStructure(root, limits) {
  const { maxDepth, maxNodes } = resolveLimits(limits);
  assertIsExpression(root, "root expression");
  let count = 0;
  const stack = [{ node: root, depth: 1 }];
  while (stack.length > 0) {
    const { node, depth } = stack.pop();
    if (depth > maxDepth) {
      throw new ExpressionLimitError(`Expression exceeds maxDepth ${maxDepth} (node "${node.kind}" at depth ${depth}).`);
    }
    count++;
    if (count > maxNodes) {
      throw new ExpressionLimitError(`Expression exceeds maxNodes ${maxNodes}.`);
    }
    assertIsExpression(node, "expression node");
    switch (node.kind) {
      case "literal":
        if (typeof node.value !== "number") {
          throw new ExpressionError("Literal node value must be a number.");
        }
        if (typeof node.unit !== "string" || node.unit.trim().length === 0) {
          throw new ExpressionError("Literal node unit must be a non-empty string.");
        }
        break;
      case "variable":
        assertValidVariableName(node.name);
        break;
      case "add":
      case "subtract":
      case "multiply":
      case "divide":
        stack.push({ node: node.left, depth: depth + 1 });
        stack.push({ node: node.right, depth: depth + 1 });
        break;
      case "power":
        if (!Number.isInteger(node.exponent)) {
          throw new ExpressionError(`Power exponent must be an integer, got ${String(node.exponent)}.`);
        }
        stack.push({ node: node.base, depth: depth + 1 });
        break;
      case "convert":
        if (typeof node.unit !== "string" || node.unit.trim().length === 0) {
          throw new ExpressionError("Convert node unit must be a non-empty string.");
        }
        stack.push({ node: node.expr, depth: depth + 1 });
        break;
      case "call":
        if (typeof node.function !== "string" || !FUNCTION_NAME_RE2.test(node.function)) {
          throw new ExpressionError("Call node function must be a valid function name.");
        }
        if (!Array.isArray(node.args)) {
          throw new ExpressionError("Call node args must be an array.");
        }
        for (const arg of node.args)
          stack.push({ node: arg, depth: depth + 1 });
        break;
      default:
        throw new ExpressionError(`Unknown expression node kind "${node.kind}".`);
    }
  }
  return count;
}
function lookupVariable(context, name) {
  if (context === null || typeof context !== "object") {
    throw new ExpressionError("Evaluation context must be an object mapping names to Quantities.");
  }
  if (!Object.prototype.hasOwnProperty.call(context, name)) {
    throw new UnknownVariableError(name);
  }
  const value = context[name];
  if (!(value instanceof Quantity)) {
    throw new ExpressionError(`Variable "${name}" must be bound to a Quantity, got ${typeof value}.`);
  }
  return value;
}
function evaluateExpression(expr, context = {}, opts = {}) {
  validateStructure(expr, opts.limits);
  const registry = opts.registry ?? defaultUnitRegistry;
  const functions = opts.functions ?? defaultFunctionRegistry;
  return evalNode(expr, context, registry, functions);
}
function evalNode(expr, context, registry, functions) {
  switch (expr.kind) {
    case "literal":
      return Quantity.of(expr.value, resolveLiteralUnit(expr.unit, registry));
    case "variable":
      return lookupVariable(context, expr.name);
    case "add":
      return evalNode(expr.left, context, registry, functions).add(evalNode(expr.right, context, registry, functions));
    case "subtract":
      return evalNode(expr.left, context, registry, functions).subtract(evalNode(expr.right, context, registry, functions));
    case "multiply": {
      const left = evalNode(expr.left, context, registry, functions);
      const right = evalNode(expr.right, context, registry, functions);
      return left.multiply(right);
    }
    case "divide": {
      const left = evalNode(expr.left, context, registry, functions);
      const right = evalNode(expr.right, context, registry, functions);
      return left.divide(right);
    }
    case "power":
      return evalNode(expr.base, context, registry, functions).pow(expr.exponent);
    case "convert":
      return evalNode(expr.expr, context, registry, functions).to(expr.unit, registry);
    case "call":
      return functions.call(expr.function, expr.args.map((arg) => evalNode(arg, context, registry, functions)));
    default:
      throw new ExpressionError(`Unknown expression node kind "${expr.kind}".`);
  }
}
function resolveVarDimension(name, varDimensions, registry) {
  if (!Object.prototype.hasOwnProperty.call(varDimensions, name)) {
    throw new UnknownVariableError(name);
  }
  const declared = varDimensions[name];
  if (typeof declared === "string") {
    if (declared.trim() === "1")
      return {};
    return parseUnit(declared, registry).dimension;
  }
  if (declared !== null && typeof declared === "object" && !Array.isArray(declared)) {
    if (!isDimension(declared)) {
      throw new ExpressionError(`Declared dimension for variable "${name}" is not a valid DimensionVector.`);
    }
    return declared;
  }
  throw new ExpressionError(`Declared dimension for variable "${name}" must be a DimensionVector or unit string.`);
}
function inferExpressionDimension(expr, varDimensions = {}, opts = {}) {
  validateStructure(expr, opts.limits);
  const registry = opts.registry ?? defaultUnitRegistry;
  const functions = opts.functions ?? defaultFunctionRegistry;
  return inferNode(expr, varDimensions, registry, functions);
}
function inferNode(expr, varDimensions, registry, functions) {
  switch (expr.kind) {
    case "literal":
      return resolveLiteralUnit(expr.unit, registry).dimension;
    case "variable":
      return resolveVarDimension(expr.name, varDimensions, registry);
    case "add":
    case "subtract": {
      const left = inferNode(expr.left, varDimensions, registry, functions);
      const right = inferNode(expr.right, varDimensions, registry, functions);
      if (!dimensionsEqual(left, right)) {
        throw new ExpressionError(`Dimension mismatch in "${expr.kind}": left and right dimensions differ.`);
      }
      return left;
    }
    case "multiply":
      return multiplyDim(inferNode(expr.left, varDimensions, registry, functions), inferNode(expr.right, varDimensions, registry, functions));
    case "divide":
      return divideDim(inferNode(expr.left, varDimensions, registry, functions), inferNode(expr.right, varDimensions, registry, functions));
    case "power": {
      return powDim(inferNode(expr.base, varDimensions, registry, functions), expr.exponent);
    }
    case "convert": {
      const inner = inferNode(expr.expr, varDimensions, registry, functions);
      const target = parseUnit(expr.unit, registry).dimension;
      if (!dimensionsEqual(inner, target)) {
        throw new ExpressionError(`Dimension mismatch in "convert": expression dimension differs from target unit "${expr.unit}".`);
      }
      return target;
    }
    case "call":
      return functions.infer(expr.function, expr.args.map((arg) => inferNode(arg, varDimensions, registry, functions)));
    default:
      throw new ExpressionError(`Unknown expression node kind "${expr.kind}".`);
  }
}
function resolveLiteralUnit(unit, registry) {
  if (unit.trim() === "1") {
    return DIMENSIONLESS_UNIT;
  }
  return parseUnit(unit, registry);
}
var FORMULA_NAME_RE = /^[A-Za-z][A-Za-z0-9_]*$/;
var MAX_FORMULAS = 500;
var FormulaRegistry = class {
  formulas = /* @__PURE__ */ new Map;
  define(name, variables, expression, opts = {}) {
    if (typeof name !== "string" || !FORMULA_NAME_RE.test(name)) {
      throw new ExpressionError(`Invalid formula name "${String(name)}".`);
    }
    if (!Array.isArray(variables)) {
      throw new ExpressionError(`Formula "${name}" variables must be an array.`);
    }
    const seen = /* @__PURE__ */ new Set;
    for (const v of variables) {
      assertValidVariableName(v);
      if (seen.has(v)) {
        throw new ExpressionError(`Formula "${name}" has duplicate variable "${v}".`);
      }
      seen.add(v);
    }
    if (this.formulas.has(name)) {
      throw new ExpressionError(`Formula "${name}" is already defined.`);
    }
    validateStructure(expression, opts.limits);
    const free = collectVariables(expression);
    for (const v of free) {
      if (!seen.has(v)) {
        throw new ExpressionError(`Formula "${name}" uses undeclared variable "${v}".`);
      }
    }
    const registry = opts.registry ?? defaultUnitRegistry;
    assertUnitsResolvable(expression, registry);
    if (this.formulas.size >= MAX_FORMULAS) {
      const first = this.formulas.keys().next().value;
      if (first !== undefined)
        this.formulas.delete(first);
    }
    const def = Object.freeze({
      name,
      variables: Object.freeze([...variables]),
      expression,
      registry
    });
    this.formulas.set(name, def);
    return def;
  }
  has(name) {
    return this.formulas.has(name);
  }
  get(name) {
    const def = this.formulas.get(name);
    if (!def)
      throw new ExpressionError(`Unknown formula "${name}".`);
    return def;
  }
  list() {
    return [...this.formulas.keys()];
  }
  run(name, context, opts = {}) {
    const def = this.get(name);
    for (const v of def.variables) {
      if (!Object.prototype.hasOwnProperty.call(context, v)) {
        throw new UnknownVariableError(v);
      }
    }
    return evaluateExpression(def.expression, context, {
      ...opts,
      registry: opts.registry ?? def.registry
    });
  }
  inferDimension(name, varDimensions, opts = {}) {
    const def = this.get(name);
    return inferExpressionDimension(def.expression, varDimensions, {
      ...opts,
      registry: opts.registry ?? def.registry
    });
  }
};
var defaultFormulaRegistry = new FormulaRegistry;
function assertUnitsResolvable(expr, registry) {
  const stack = [expr];
  while (stack.length > 0) {
    const node = stack.pop();
    switch (node.kind) {
      case "literal":
        resolveLiteralUnit(node.unit, registry);
        break;
      case "convert":
        resolveLiteralUnit(node.unit, registry);
        stack.push(node.expr);
        break;
      case "add":
      case "subtract":
      case "multiply":
      case "divide":
        stack.push(node.left, node.right);
        break;
      case "power":
        stack.push(node.base);
        break;
      case "call":
        for (const arg of node.args)
          stack.push(arg);
        break;
      case "variable":
        break;
      default:
        throw new ExpressionError(`Unknown expression node kind "${node.kind}".`);
    }
  }
}
function collectVariables(expr) {
  const out = /* @__PURE__ */ new Set;
  const stack = [expr];
  while (stack.length > 0) {
    const node = stack.pop();
    switch (node.kind) {
      case "variable":
        out.add(node.name);
        break;
      case "add":
      case "subtract":
      case "multiply":
      case "divide":
        stack.push(node.left, node.right);
        break;
      case "power":
        stack.push(node.base);
        break;
      case "convert":
        stack.push(node.expr);
        break;
      case "call":
        for (const arg of node.args)
          stack.push(arg);
        break;
    }
  }
  return out;
}
var NUM = String.raw`[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?`;
var SEP = String.raw`(?:±|\+\/-)`;
var MEASUREMENT_RE_A = new RegExp(`^\\s*(${NUM})\\s*${SEP}\\s*(${NUM})\\s+([^\\s].*?)\\s*$`);
var MEASUREMENT_RE_B = new RegExp(`^\\s*(${NUM})\\s+([^\\s].*?)\\s*${SEP}\\s*(${NUM})\\s+([^\\s].*?)\\s*$`);
var DEFAULT_UALGEBRA_LIMITS = Object.freeze({
  maxExpressionLength: 512,
  maxAstNodes: 512,
  maxDepth: 32,
  maxExponent: 1000,
  maxDerivedExpansionDepth: 16
});
function resolveLimits2(limits) {
  const r = {
    maxExpressionLength: limits?.maxExpressionLength ?? DEFAULT_UALGEBRA_LIMITS.maxExpressionLength,
    maxAstNodes: limits?.maxAstNodes ?? DEFAULT_UALGEBRA_LIMITS.maxAstNodes,
    maxDepth: limits?.maxDepth ?? DEFAULT_UALGEBRA_LIMITS.maxDepth,
    maxExponent: limits?.maxExponent ?? DEFAULT_UALGEBRA_LIMITS.maxExponent,
    maxDerivedExpansionDepth: limits?.maxDerivedExpansionDepth ?? DEFAULT_UALGEBRA_LIMITS.maxDerivedExpansionDepth
  };
  for (const [k, v] of Object.entries(r)) {
    if (!Number.isInteger(v) || v < 1) {
      throw new ExpressionLimitError(`Unit algebra limit ${k} must be a positive integer.`);
    }
  }
  return r;
}
function freeze(node) {
  return Object.freeze(node);
}
function assertUnitExpr(value, what = "unit expression") {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new ExpressionError(`Invalid ${what}: expected a unit expression node.`);
  }
  const kind = value.kind;
  if (kind !== "atom" && kind !== "one" && kind !== "mul" && kind !== "div" && kind !== "pow") {
    throw new ExpressionError(`Invalid ${what}: unknown node kind "${String(kind)}".`);
  }
}
function atom(unit) {
  if (!unit || typeof unit !== "object" || typeof unit.symbol !== "string") {
    throw new ExpressionError("Unit atom requires a resolved Unit.");
  }
  return freeze({ kind: "atom", unit });
}
function one() {
  return freeze({ kind: "one" });
}
function multiplyUnits2(a, b) {
  assertUnitExpr(a, "left operand");
  assertUnitExpr(b, "right operand");
  return freeze({ kind: "mul", left: a, right: b });
}
function powUnitExpr(base, exponent) {
  assertUnitExpr(base, "power base");
  if (!Number.isInteger(exponent)) {
    throw new ExpressionError(`Unit power exponent must be an integer, got ${String(exponent)}.`);
  }
  return freeze({ kind: "pow", base, exponent });
}
function validateUnitExpr(root, limits) {
  assertUnitExpr(root, "root unit expression");
  let count = 0;
  const stack = [{ node: root, depth: 1 }];
  while (stack.length > 0) {
    const { node, depth } = stack.pop();
    if (depth > limits.maxDepth) {
      throw new ExpressionLimitError(`Unit expression exceeds maxDepth ${limits.maxDepth}.`);
    }
    if (++count > limits.maxAstNodes) {
      throw new ExpressionLimitError(`Unit expression exceeds maxAstNodes ${limits.maxAstNodes}.`);
    }
    assertUnitExpr(node, "unit expression node");
    switch (node.kind) {
      case "atom":
      case "one":
        break;
      case "mul":
        stack.push({ node: node.left, depth: depth + 1 });
        stack.push({ node: node.right, depth: depth + 1 });
        break;
      case "div":
        stack.push({ node: node.numerator, depth: depth + 1 });
        stack.push({ node: node.denominator, depth: depth + 1 });
        break;
      case "pow":
        if (!Number.isInteger(node.exponent)) {
          throw new ExpressionError("Unit power exponent must be an integer.");
        }
        if (Math.abs(node.exponent) > limits.maxExponent) {
          throw new ExpressionLimitError(`Unit power exponent |${node.exponent}| exceeds maxExponent ${limits.maxExponent}.`);
        }
        stack.push({ node: node.base, depth: depth + 1 });
        break;
    }
  }
  return count;
}
var internCache = /* @__PURE__ */ new Map;
var MAX_INTERN2 = 500;
function factorKey(unit) {
  return `${unit.id}|${unit.basis ?? ""}`;
}
function normalizeUnitExpr(expr, limits) {
  const resolved = resolveLimits2(limits);
  validateUnitExpr(expr, resolved);
  const collected = [];
  const stack = [{ node: expr, sign: 1 }];
  while (stack.length > 0) {
    const { node, sign } = stack.pop();
    switch (node.kind) {
      case "atom":
        collected.push({ unit: node.unit, exponent: sign });
        break;
      case "one":
        break;
      case "mul":
        stack.push({ node: node.left, sign });
        stack.push({ node: node.right, sign });
        break;
      case "div":
        stack.push({ node: node.numerator, sign });
        stack.push({ node: node.denominator, sign: -sign });
        break;
      case "pow":
        if (node.exponent === 0)
          break;
        stack.push({ node: node.base, sign: sign * node.exponent });
        break;
    }
  }
  const merged = /* @__PURE__ */ new Map;
  for (const { unit, exponent } of collected) {
    const key2 = factorKey(unit);
    const existing = merged.get(key2);
    if (existing)
      existing.exponent += exponent;
    else
      merged.set(key2, { unit, exponent });
  }
  const factors = [...merged.values()].filter((f) => f.exponent !== 0).sort((a, b) => factorKey(a.unit) < factorKey(b.unit) ? -1 : factorKey(a.unit) > factorKey(b.unit) ? 1 : 0).map((f) => Object.freeze({ unit: f.unit, exponent: f.exponent }));
  const key = factors.length === 0 ? "1" : factors.map((f) => `${factorKey(f.unit)}^${f.exponent}`).join("·");
  const cached = internCache.get(key);
  if (cached)
    return cached;
  const normalized = Object.freeze({ factors: Object.freeze(factors), key });
  if (internCache.size >= MAX_INTERN2) {
    const first = internCache.keys().next().value;
    if (first !== undefined)
      internCache.delete(first);
  }
  internCache.set(key, normalized);
  return normalized;
}
function requireAlgebraicAtom(unit, what) {
  if (unit.conversion.kind !== "linear") {
    throw new ExpressionError(`Unit algebra cannot ${what} "${unit.symbol}" (${unit.conversion.kind} conversion): affine and nonlinear units are not multiplicative scales.`);
  }
}
function dimensionOfUnitExpr(expr, limits) {
  const norm = normalizeUnitExpr(expr, limits);
  let dim = {};
  for (const f of norm.factors) {
    requireAlgebraicAtom(f.unit, "combine dimensions of");
    dim = multiplyDim(dim, powDim(f.unit.dimension, f.exponent));
  }
  return dim;
}
function scaleOfUnitExpr(expr, limits) {
  const norm = normalizeUnitExpr(expr, limits);
  let scale = 1;
  for (const f of norm.factors) {
    requireAlgebraicAtom(f.unit, "scale");
    const s = Math.pow(linearScaleOf(f.unit), f.exponent);
    if (!Number.isFinite(s) || s === 0) {
      throw new ExpressionError(`Unit algebra produced a non-finite scale for "${f.unit.symbol}".`);
    }
    scale *= s;
  }
  if (!Number.isFinite(scale) || scale === 0) {
    throw new ExpressionError("Unit algebra produced a non-finite combined scale.");
  }
  return scale;
}
var EQUIVALENCE_REL_TOL = 1e-12;
function equivalentUnits(a, b, opts = {}) {
  const normA = normalizeUnitExpr(a, opts.limits);
  const normB = normalizeUnitExpr(b, opts.limits);
  if (normA.key === normB.key)
    return true;
  let dimA;
  let dimB;
  let scaleA;
  let scaleB;
  try {
    dimA = dimensionOfUnitExpr(a, opts.limits);
    dimB = dimensionOfUnitExpr(b, opts.limits);
    if (!dimensionsEqual(dimA, dimB))
      return false;
    scaleA = scaleOfUnitExpr(a, opts.limits);
    scaleB = scaleOfUnitExpr(b, opts.limits);
  } catch (error) {
    if (error instanceof ExpressionLimitError)
      throw error;
    return false;
  }
  const denom = Math.max(Math.abs(scaleA), Math.abs(scaleB), 1);
  if (Math.abs(scaleA - scaleB) / denom > EQUIVALENCE_REL_TOL)
    return false;
  const basisA = normA.factors.map((f) => f.unit.basis ?? "").filter((b2) => b2 !== "").sort();
  const basisB = normB.factors.map((f) => f.unit.basis ?? "").filter((b2) => b2 !== "").sort();
  if (JSON.stringify(basisA) !== JSON.stringify(basisB))
    return false;
  if (opts.ignoreKind === true)
    return true;
  const kindsA = normA.factors.map((f) => f.unit.metadata?.kind).filter((k) => k !== undefined);
  const kindsB = normB.factors.map((f) => f.unit.metadata?.kind).filter((k) => k !== undefined);
  if (kindsA.length === 0 && kindsB.length === 0)
    return true;
  if (kindsA.length !== kindsB.length)
    return false;
  const sortedA = [...kindsA].sort();
  const sortedB = [...kindsB].sort();
  const policy = opts.semanticPolicy ?? "semantic-aware";
  return sortedA.every((k, i) => areKindsCompatible(k, sortedB[i], policy));
}
var SUPERSCRIPT_VALUES = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁻": "-"
};
function tokenizeUnitExpr(input, limits) {
  if (input.length > limits.maxExpressionLength) {
    throw new ExpressionLimitError(`Unit expression exceeds maxExpressionLength ${limits.maxExpressionLength}.`);
  }
  const tokens = [];
  let i = 0;
  const pushOp = (op) => {
    tokens.push({ kind: "op", op });
  };
  while (i < input.length) {
    const ch = input[i];
    if (ch === " " || ch === "\t" || ch === `
`) {
      i++;
      continue;
    }
    if (ch === "(") {
      tokens.push({ kind: "lparen" });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ kind: "rparen" });
      i++;
      continue;
    }
    if (ch === "*" || ch === "·" || ch === "⋅" || ch === "×") {
      pushOp("*");
      i++;
      continue;
    }
    if (ch === "/") {
      pushOp("/");
      i++;
      continue;
    }
    if (ch === "^") {
      pushOp("^");
      i++;
      continue;
    }
    if (SUPERSCRIPT_VALUES[ch] !== undefined) {
      let digits = "";
      while (i < input.length && SUPERSCRIPT_VALUES[input[i]] !== undefined) {
        digits += SUPERSCRIPT_VALUES[input[i]];
        i++;
      }
      const value = Number.parseInt(digits, 10);
      if (!Number.isInteger(value)) {
        throw new ExpressionError(`Invalid superscript exponent "${digits}".`);
      }
      tokens.push({ kind: "int", value });
      continue;
    }
    if (ch === "-" || ch >= "0" && ch <= "9") {
      let j2 = i;
      if (input[j2] === "-")
        j2++;
      if (j2 >= input.length || input[j2] < "0" || input[j2] > "9") {
        throw new ExpressionError(`Unexpected character "${ch}" in unit expression.`);
      }
      while (j2 < input.length && input[j2] >= "0" && input[j2] <= "9")
        j2++;
      tokens.push({ kind: "int", value: Number.parseInt(input.slice(i, j2), 10) });
      i = j2;
      continue;
    }
    let j = i;
    while (j < input.length && !` 	
()*/·⋅×^`.includes(input[j]) && SUPERSCRIPT_VALUES[input[j]] === undefined && !(input[j] >= "0" && input[j] <= "9")) {
      j++;
    }
    if (j === i) {
      throw new ExpressionError(`Unexpected character "${input[i]}" in unit expression.`);
    }
    tokens.push({ kind: "unit", symbol: input.slice(i, j) });
    i = j;
  }
  return tokens;
}
var UnitExprParser = class {
  constructor(tokens, registry, limits) {
    this.tokens = tokens;
    this.registry = registry;
    this.limits = limits;
  }
  tokens;
  registry;
  limits;
  pos = 0;
  nodes = 0;
  parse() {
    if (this.tokens.length === 0) {
      throw new ExpressionError("Empty unit expression.");
    }
    const expr = this.parseMulDiv(1);
    if (this.pos < this.tokens.length) {
      throw new ExpressionError("Unexpected trailing tokens in unit expression.");
    }
    return expr;
  }
  countNode() {
    if (++this.nodes > this.limits.maxAstNodes) {
      throw new ExpressionLimitError(`Unit expression exceeds maxAstNodes ${this.limits.maxAstNodes}.`);
    }
  }
  parseMulDiv(depth) {
    this.checkDepth(depth);
    let left = this.parsePow(depth);
    for (;; ) {
      const t = this.tokens[this.pos];
      if (t?.kind !== "op" || t.op !== "*" && t.op !== "/")
        return left;
      const op = t.op;
      this.pos++;
      this.countNode();
      const right = this.parsePow(depth);
      left = op === "*" ? freeze({ kind: "mul", left, right }) : freeze({ kind: "div", numerator: left, denominator: right });
    }
  }
  checkDepth(depth) {
    if (depth > this.limits.maxDepth) {
      throw new ExpressionLimitError(`Unit expression exceeds maxDepth ${this.limits.maxDepth}.`);
    }
  }
  parsePow(depth) {
    let base = this.parsePrimary(depth);
    for (;; ) {
      const t = this.tokens[this.pos];
      if (t?.kind === "op" && t.op === "^") {
        this.pos++;
        const exp = this.tokens[this.pos];
        if (exp?.kind !== "int") {
          throw new ExpressionError('Expected integer exponent after "^".');
        }
        this.pos++;
        base = this.applyExponent(base, exp.value);
      } else if (t?.kind === "int") {
        this.pos++;
        base = this.applyExponent(base, t.value);
      } else {
        return base;
      }
    }
  }
  applyExponent(base, exponent) {
    this.countNode();
    if (Math.abs(exponent) > this.limits.maxExponent) {
      throw new ExpressionLimitError(`Unit power exponent |${exponent}| exceeds maxExponent ${this.limits.maxExponent}.`);
    }
    return freeze({ kind: "pow", base, exponent });
  }
  parsePrimary(depth) {
    this.checkDepth(depth);
    const t = this.tokens[this.pos];
    if (t?.kind === "lparen") {
      this.pos++;
      this.countNode();
      const inner = this.parseMulDiv(depth + 1);
      const close = this.tokens[this.pos];
      if (close?.kind !== "rparen") {
        throw new ExpressionError("Unbalanced parenthesis in unit expression.");
      }
      this.pos++;
      return inner;
    }
    if (t?.kind === "int" && t.value === 1) {
      this.pos++;
      this.countNode();
      return freeze({ kind: "one" });
    }
    if (t?.kind === "unit") {
      this.pos++;
      this.countNode();
      let unit;
      try {
        unit = this.registry.resolve(t.symbol);
      } catch (error) {
        throw new ExpressionError(`Unknown unit "${t.symbol}" in unit expression (${error.message}).`);
      }
      return freeze({ kind: "atom", unit });
    }
    throw new ExpressionError("Expected a unit or '(' in unit expression.");
  }
};
function parseUnitExpression(text, registry = defaultUnitRegistry, limits) {
  if (typeof text !== "string" || text.trim().length === 0) {
    throw new ExpressionError("Unit expression text must be a non-empty string.");
  }
  const resolved = resolveLimits2(limits);
  let core = text;
  let basis;
  const dmMatch = /^(.*)\s+DM$/.exec(text);
  const asFedMatch = /^(.*)\s+asFed$/.exec(text);
  if (dmMatch?.[1] !== undefined && dmMatch[1].trim().length > 0) {
    core = dmMatch[1].trim();
    basis = "DM";
  } else if (asFedMatch?.[1] !== undefined && asFedMatch[1].trim().length > 0) {
    core = asFedMatch[1].trim();
    basis = "asFed";
  }
  const tokens = tokenizeUnitExpr(core, resolved);
  const expr = new UnitExprParser(tokens, registry, resolved).parse();
  if (basis === undefined)
    return expr;
  if (expr.kind !== "atom") {
    throw new ExpressionError("Basis tags attach to single units in unit-factor expressions (use toUnit() for composites).");
  }
  return atom(makeUnit({
    id: expr.unit.id,
    symbol: expr.unit.symbol,
    name: expr.unit.name,
    aliases: [...expr.unit.aliases],
    dimension: expr.unit.dimension,
    conversion: expr.unit.conversion,
    basis,
    label: expr.unit.label,
    metadata: expr.unit.metadata ? { ...expr.unit.metadata } : undefined
  }));
}
var seedValidationRegistry = createRegistry({ packs: [SI_PACK] });
var DerivedUnitRegistry = class {
  defs = /* @__PURE__ */ new Map;
  constructor(seed2 = defaultDerivedUnits()) {
    for (const def of seed2)
      this.define(def);
  }
  define(def) {
    if (!def || typeof def !== "object" || Array.isArray(def)) {
      throw new UnitEngineError("Derived unit definition must be a plain object.");
    }
    if (typeof def.name !== "string" || def.name.trim().length === 0) {
      throw new UnitEngineError("Derived unit definition needs a non-empty name.");
    }
    if (this.defs.has(def.name)) {
      throw new UnitEngineError(`Derived unit "${def.name}" is already defined.`);
    }
    if (typeof def.definition !== "string" || def.definition.trim().length === 0) {
      throw new UnitEngineError(`Derived unit "${def.name}" needs a non-empty definition.`);
    }
    if (typeof def.description !== "string" && def.description !== undefined) {
      throw new UnitEngineError(`Derived unit "${def.name}" description must be a string.`);
    }
    parseUnitExpression(def.definition, seedValidationRegistry);
    this.defs.set(def.name, Object.freeze({ ...def }));
  }
  has(name) {
    return this.defs.has(name);
  }
  require(name) {
    const def = this.defs.get(name);
    if (!def)
      throw new UnitEngineError(`Unknown derived unit "${name}".`);
    return def;
  }
  list() {
    return [...this.defs.keys()].sort();
  }
  expand(name, registry = defaultUnitRegistry, limits) {
    const resolved = resolveLimits2(limits);
    const def = this.require(name);
    return this.expandText(def.definition, registry, resolved, 1);
  }
  expandText(text, registry, limits, depth) {
    if (depth > limits.maxDerivedExpansionDepth) {
      throw new ExpressionLimitError(`Derived-unit expansion exceeds maxDerivedExpansionDepth ${limits.maxDerivedExpansionDepth}.`);
    }
    const parsed = parseUnitExpression(text, registry, limits);
    const norm = normalizeUnitExpr(parsed, limits);
    let out = one();
    for (const f of norm.factors) {
      const nested = this.defs.get(f.unit.symbol);
      const base = nested !== undefined ? powUnitExpr(this.expandText(nested.definition, registry, limits, depth + 1), f.exponent) : powUnitExpr(atom(f.unit), f.exponent);
      out = multiplyUnits2(out, base);
    }
    return out;
  }
  matchDerived(expr, registry = defaultUnitRegistry, limits) {
    for (const name of this.list()) {
      try {
        const expanded = this.expand(name, registry, limits);
        if (equivalentUnits(expr, expanded, { limits, ignoreKind: true }))
          return name;
      } catch {
        continue;
      }
    }
    return;
  }
};
function defaultDerivedUnits() {
  return [
    { name: "N", definition: "kg*m/s^2", description: "newton" },
    { name: "Pa", definition: "N/m^2", description: "pascal" },
    {
      name: "J",
      definition: "N*m",
      description: "joule (structural; engine E dimension separate)"
    },
    { name: "W", definition: "J/s", description: "watt" },
    { name: "Hz", definition: "1/s", description: "hertz" },
    { name: "C", definition: "A*s", description: "coulomb" },
    { name: "V", definition: "W/A", description: "volt" },
    { name: "ohm", definition: "V/A", description: "ohm (ASCII name; symbol Ω)" }
  ];
}
var defaultDerivedUnitRegistry = new DerivedUnitRegistry;
var DEFAULT_LIMITS = Object.freeze({
  maxConstants: 1024,
  maxAliasesPerConstant: 8,
  maxMetadataKeys: 32,
  maxMetadataDepth: 4,
  maxSerializedChars: 1048576
});
var SI_PHYSICS_CONSTANT_DEFS = Object.freeze([
  {
    id: "speedOfLight",
    symbol: "c",
    aliases: ["lightspeed"],
    value: 299792458,
    unit: "m/s",
    exact: true,
    description: "Speed of light in vacuum",
    source: "SI Brochure (BIPM), 9th edition",
    reference: "SI defining constant (2019 redefinition)",
    version: 1
  },
  {
    id: "planckConstant",
    symbol: "h",
    value: 6.62607015e-34,
    unit: "J*s",
    exact: true,
    description: "Planck constant",
    source: "SI Brochure (BIPM), 9th edition",
    reference: "SI defining constant (2019 redefinition)",
    version: 1
  },
  {
    id: "elementaryCharge",
    symbol: "e",
    value: 1.602176634e-19,
    unit: "C",
    exact: true,
    description: "Elementary charge",
    source: "SI Brochure (BIPM), 9th edition",
    reference: "SI defining constant (2019 redefinition)",
    version: 1
  },
  {
    id: "avogadroConstant",
    symbol: "NA",
    value: 6.02214076e23,
    unit: "mol^-1",
    exact: true,
    description: "Avogadro constant",
    source: "SI Brochure (BIPM), 9th edition",
    reference: "SI defining constant (2019 redefinition)",
    version: 1
  },
  {
    id: "boltzmannConstant",
    symbol: "kB",
    value: 1.380649e-23,
    unit: "J/K",
    exact: true,
    description: "Boltzmann constant",
    source: "SI Brochure (BIPM), 9th edition",
    reference: "SI defining constant (2019 redefinition)",
    version: 1
  },
  {
    id: "standardGravity",
    symbol: "g0",
    value: 9.80665,
    unit: "m/s^2",
    exact: true,
    description: "Standard acceleration of gravity",
    source: "CGPM, 3rd meeting (1901); conventional exact value",
    reference: "Conventional exact value gn = 9.80665 m/s²",
    version: 1
  },
  {
    id: "newtonianGravitation",
    symbol: "G",
    value: 6.6743e-11,
    unit: "m^3/(kg*s^2)",
    uncertainty: 1.5e-15,
    exact: false,
    description: "Newtonian constant of gravitation",
    source: "CODATA 2018 recommended values (Tiesinga et al., RMP 2021)",
    reference: "CODATA 2018: 6.67430(15)e-11 m³·kg⁻¹·s⁻²",
    version: 1,
    provenance: {
      organization: "CODATA Task Group",
      publication: "RMP 93, 025010 (2021)",
      revision: "2018"
    }
  }
]);
var DEFAULT_LIMITS2 = Object.freeze({
  maxObservations: 1e5,
  maxMatrixDimension: 32,
  maxVariables: 256,
  maxSerializedChars: 1048576,
  maxMetadataDepth: 4
});
var DEFAULT_LIMITS3 = Object.freeze({
  maxProfiles: 64,
  maxUnitsPerProfile: 4096,
  maxMappings: 1024,
  maxInheritanceDepth: 16,
  maxSerializedChars: 1048576
});
var BASE_DIMENSION_CATEGORIES = Object.freeze({
  "M^1": "mass",
  "L^1": "length",
  "T^1": "time",
  "Temp^1": "temperature",
  "E^1": "energy",
  "I^1": "electric current",
  "Substance^1": "amount of substance",
  "J^1": "luminous intensity",
  "N^1": "count",
  "C^1": "currency"
});
function systemSymbols(system) {
  const symbols = /* @__PURE__ */ new Set;
  for (const u of system.units)
    symbols.add(u.symbol);
  if (system.aliases) {
    for (const target of Object.values(system.aliases))
      symbols.add(target);
  }
  return [...symbols].sort();
}
function buildProfile(id, version, displayName, description, unitSystem, system, preferredUnits) {
  return Object.freeze({
    id,
    version,
    displayName,
    description,
    unitSystem,
    preferredUnits: Object.freeze({ ...preferredUnits }),
    allowedUnits: Object.freeze(systemSymbols(system)),
    deprecatedUnits: Object.freeze({}),
    symbolConventions: Object.freeze({ multiplication: "·", power: "superscript" }),
    formatting: Object.freeze({ notation: "standard", decimals: 2 }),
    conversionPolicy: Object.freeze({ allowAffine: true, rejectNonlinear: true }),
    referenceData: Object.freeze({}),
    metadata: Object.freeze({ standard: displayName })
  });
}
function dk(dim) {
  return dimensionKey(defineDimension(dim));
}
var FORCE = { M: 1, L: 1, T: -2 };
var PRESSURE = { M: 1, L: -1, T: -2 };
var POWER = { E: 1, T: -1 };
var FREQUENCY = { T: -1 };
var SI_PROFILE = buildProfile("si", "1.0.0", "SI", "SI base and derived units with SI formatting conventions.", "si", SI_SYSTEM, {
  "M^1": "kg",
  "L^1": "m",
  "T^1": "s",
  "Temp^1": "K",
  "E^1": "J",
  "I^1": "A",
  "Substance^1": "mol",
  "J^1": "cd",
  "N^1": "IU",
  "C^1": "cur",
  [dk(FORCE)]: "N",
  [dk(PRESSURE)]: "Pa",
  [dk(POWER)]: "W",
  [dk(FREQUENCY)]: "Hz"
});
var CGS_PROFILE = buildProfile("cgs", "1.0.0", "CGS", "Centimetre–gram–second units.", "cgs", CGS_SYSTEM, {
  "M^1": "g",
  "L^1": "cm",
  "T^1": "s",
  "E^1": "erg",
  "Temp^1": "K",
  [dk(FORCE)]: "dyn",
  [dk(FREQUENCY)]: "Hz"
});
var IMPERIAL_PROFILE = buildProfile("imperial", "1.0.0", "Imperial", "Imperial customary units (UK).", "imperial", IMPERIAL_SYSTEM, {
  "M^1": "lb",
  "L^1": "ft",
  "T^1": "s",
  "Temp^1": "°F",
  [dk(FORCE)]: "lbf",
  [dk(PRESSURE)]: "psi",
  [dk(FREQUENCY)]: "Hz"
});
var US_CUSTOMARY_PROFILE = buildProfile("us-customary", "1.0.0", "US customary", "US customary units.", "us-customary", US_CUSTOMARY_SYSTEM, {
  "M^1": "lb",
  "L^1": "ft",
  "T^1": "s",
  "Temp^1": "°F",
  "L^3": "gal",
  [dk(FORCE)]: "lbf",
  [dk(PRESSURE)]: "psi",
  [dk(FREQUENCY)]: "Hz"
});
var DEFAULT_LIMITS4 = Object.freeze({
  maxExtensionEntries: 4096,
  maxSources: 64,
  maxInterchangeChars: 1048576,
  maxInterchangeObservations: 1e5
});
var DEG_PER_RAD = Math.PI / 180;
var ARCMIN_PER_RAD = DEG_PER_RAD / 60;
var ARCSEC_PER_RAD = ARCMIN_PER_RAD / 60;
var REV_PER_RAD = 2 * Math.PI;
var ANGLE_PACK = Object.freeze({
  name: "angle",
  version: "1.0.0",
  displayName: "Angle and solid-angle units",
  description: "Plane-angle (rad, deg, arcmin, arcsec, rev) and solid-angle (sr) units. Dimensionless per SI with explicit semantic kinds for opt-in safety.",
  units: Object.freeze([
    {
      symbol: "rad",
      dimension: DIMENSIONLESS,
      toBaseFactor: 1,
      label: "radian",
      metadata: { system: "SI", standard: "SI", category: "plane angle", kind: "angle" }
    },
    {
      symbol: "deg",
      dimension: DIMENSIONLESS,
      toBaseFactor: DEG_PER_RAD,
      label: "degree",
      metadata: { system: "SI", standard: "SI accepted", category: "plane angle", kind: "angle" }
    },
    {
      symbol: "arcmin",
      dimension: DIMENSIONLESS,
      toBaseFactor: ARCMIN_PER_RAD,
      label: "arcminute",
      metadata: { system: "general", category: "plane angle", kind: "angle" }
    },
    {
      symbol: "arcsec",
      dimension: DIMENSIONLESS,
      toBaseFactor: ARCSEC_PER_RAD,
      label: "arcsecond",
      metadata: { system: "general", category: "plane angle", kind: "angle" }
    },
    {
      symbol: "rev",
      dimension: DIMENSIONLESS,
      toBaseFactor: REV_PER_RAD,
      label: "revolution",
      metadata: { system: "general", category: "plane angle", kind: "angle" }
    },
    {
      symbol: "sr",
      dimension: DIMENSIONLESS,
      toBaseFactor: 1,
      label: "steradian",
      metadata: {
        system: "SI",
        standard: "SI",
        category: "solid angle",
        kind: "solid-angle"
      }
    }
  ]),
  aliases: Object.freeze({
    radian: "rad",
    degree: "deg",
    revolution: "rev",
    turn: "rev",
    steradian: "sr"
  }),
  metadata: Object.freeze({ standard: "SI", source: "SI Brochure (BIPM), 9th edition" })
});
var SECOND_PER_DAY3 = (() => {
  const def = ATOMIC_UNITS.find((d) => d.symbol === "s");
  if (!def)
    throw new Error('RADIATION pack: expected atomic unit "s" in ATOMIC_UNITS');
  return def.toBaseFactor;
})();
var BQ_PER_BASE = 1 / SECOND_PER_DAY3;
var CI_PER_BASE = 37000000000 * BQ_PER_BASE;
var JOULE_PER_MCAL3 = 0.239006 / 1e6;
var GY_PER_BASE = JOULE_PER_MCAL3;
var DOSE_DIM = defineDimension({ E: 1, M: -1 });
var RADIATION_PACK = Object.freeze({
  name: "radiation",
  version: "1.0.0",
  displayName: "Radioactivity and radiation-dose units",
  description: "Activity (Bq, Ci) and dose (Gy, rd, Sv, rem) units with explicit semantic kinds. No medical dosimetry logic — units and dimensions only.",
  units: Object.freeze([
    {
      symbol: "Bq",
      dimension: defineDimension({ T: -1 }),
      toBaseFactor: BQ_PER_BASE,
      label: "becquerel",
      metadata: {
        prefixable: true,
        system: "SI",
        standard: "SI",
        category: "activity",
        kind: "activity"
      }
    },
    {
      symbol: "Ci",
      dimension: defineDimension({ T: -1 }),
      toBaseFactor: CI_PER_BASE,
      label: "curie",
      metadata: { system: "general", category: "activity", kind: "activity" }
    },
    {
      symbol: "Gy",
      dimension: DOSE_DIM,
      toBaseFactor: GY_PER_BASE,
      label: "gray",
      metadata: {
        prefixable: true,
        system: "SI",
        standard: "SI",
        category: "absorbed dose",
        kind: "absorbed-dose"
      }
    },
    {
      symbol: "rd",
      dimension: DOSE_DIM,
      toBaseFactor: GY_PER_BASE / 100,
      label: "rad (radiation absorbed dose)",
      metadata: { system: "general", category: "absorbed dose", kind: "absorbed-dose" }
    },
    {
      symbol: "Sv",
      dimension: DOSE_DIM,
      toBaseFactor: GY_PER_BASE,
      label: "sievert",
      metadata: {
        prefixable: true,
        system: "SI",
        standard: "SI",
        category: "equivalent dose",
        kind: "equivalent-dose"
      }
    },
    {
      symbol: "rem",
      dimension: DOSE_DIM,
      toBaseFactor: GY_PER_BASE / 100,
      label: "rem",
      metadata: { system: "general", category: "equivalent dose", kind: "equivalent-dose" }
    }
  ]),
  aliases: Object.freeze({
    becquerel: "Bq",
    curie: "Ci",
    gray: "Gy",
    rad_dose: "rd",
    sievert: "Sv"
  }),
  metadata: Object.freeze({
    standard: "SI + conventional",
    source: "SI Brochure (Bq, Gy, Sv); 1 Ci = 3.7e10 Bq exact (conventional)"
  })
});
var AU_PER_M = 149597870700;
var LIGHT_YEAR_PER_M = 299792458 * 31557600;
var PARSEC_PER_M = 648000 / Math.PI * AU_PER_M;
var ASTRONOMY_PACK = Object.freeze({
  name: "astronomy",
  version: "1.0.0",
  displayName: "Astronomical distance units",
  description: "Generic astronomical distances (AU, light-year, parsec). Definitions and dimensions only — no formulas.",
  units: Object.freeze([
    {
      symbol: "AU",
      dimension: Dim.Length,
      toBaseFactor: AU_PER_M,
      label: "astronomical unit",
      metadata: { system: "astronomical", standard: "IAU 2012", category: "distance" }
    },
    {
      symbol: "lyr",
      dimension: Dim.Length,
      toBaseFactor: LIGHT_YEAR_PER_M,
      label: "light-year",
      metadata: { system: "astronomical", category: "distance" }
    },
    {
      symbol: "pc",
      dimension: Dim.Length,
      toBaseFactor: PARSEC_PER_M,
      label: "parsec",
      metadata: {
        prefixable: true,
        system: "astronomical",
        standard: "IAU 2015",
        category: "distance"
      }
    }
  ]),
  aliases: Object.freeze({
    astronomicalunit: "AU",
    lightyear: "lyr",
    parsec: "pc"
  }),
  metadata: Object.freeze({
    standard: "IAU",
    source: "IAU 2012 Resolution B2 (AU); IAU 2015 Resolution B2 (pc)"
  })
});
var INFO = Dim.Information;
var INFORMATION_PACK = Object.freeze({
  name: "information",
  version: "1.0.0",
  displayName: "Digital information units",
  description: "Bit/byte with explicit decimal-vs-binary prefix separation (IEC 80000-13). Dedicated Info dimension.",
  units: Object.freeze([
    {
      symbol: "bit",
      dimension: INFO,
      toBaseFactor: 1,
      label: "bit",
      metadata: {
        prefixable: true,
        system: "IEC",
        standard: "IEC 80000-13",
        category: "information",
        kind: "information"
      }
    },
    {
      symbol: "byte",
      dimension: INFO,
      toBaseFactor: 8,
      label: "byte",
      metadata: {
        prefixable: true,
        system: "IEC",
        standard: "IEC 80000-13",
        category: "information",
        kind: "information"
      }
    },
    {
      symbol: "KiB",
      dimension: INFO,
      toBaseFactor: 8 * 1024,
      label: "kibibyte",
      metadata: {
        system: "IEC",
        standard: "IEC 80000-13",
        category: "information",
        kind: "information"
      }
    },
    {
      symbol: "MiB",
      dimension: INFO,
      toBaseFactor: 8 * 1024 * 1024,
      label: "mebibyte",
      metadata: {
        system: "IEC",
        standard: "IEC 80000-13",
        category: "information",
        kind: "information"
      }
    },
    {
      symbol: "GiB",
      dimension: INFO,
      toBaseFactor: 8 * 1024 * 1024 * 1024,
      label: "gibibyte",
      metadata: {
        system: "IEC",
        standard: "IEC 80000-13",
        category: "information",
        kind: "information"
      }
    }
  ]),
  aliases: Object.freeze({
    octet: "byte",
    B: "byte"
  }),
  metadata: Object.freeze({ standard: "IEC 80000-13", source: "1 byte = 8 bit (conventional)" })
});

// calc/requirements/errors.ts
class RequirementsError extends Error {
  code;
  details;
  constructor(code, message, details = {}) {
    super(message);
    this.name = "RequirementsError";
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
}

class UnregisteredSpeciesError extends RequirementsError {
  constructor(species, registered) {
    super("UNREGISTERED_SPECIES", `Species "${String(species)}" is not registered. Registered species: ${registered.join(", ")}`, { species, registered });
  }
}

class WeightNotFoundError extends RequirementsError {
  constructor(species, weightKg, availableWeights) {
    super("WEIGHT_NOT_FOUND", `Weight ${weightKg} kg not found for species "${species}". Available weights: ${availableWeights.join(", ")}`, { species, weightKg, availableWeights });
  }
}

class StatusNotFoundError extends RequirementsError {
  constructor(species, weightKg, statusId, availableStatuses) {
    const w = weightKg === undefined ? "n/a" : `${weightKg} kg`;
    super("STATUS_NOT_FOUND", `Status "${statusId}" not found for species "${species}" at weight ${w}. Available statuses: ${availableStatuses.join(", ")}`, { species, weightKg, statusId, availableStatuses });
  }
}

class InvalidRequirementsDataError extends RequirementsError {
  constructor(species, field, reason, value) {
    super("INVALID_REQUIREMENTS_DATA", `Invalid requirements data for species "${species}" at field "${field}": ${reason}`, { species, field, reason, value });
  }
}

class UnsupportedDataSourceError extends RequirementsError {
  constructor(source, supported) {
    super("UNSUPPORTED_DATA_SOURCE", `Unsupported data source "${stringOrUnknown(source)}". Supported: ${supported.join(", ")}`, { source, supported });
  }
}

class UndeclaredUnitError extends RequirementsError {
  constructor(species, nutrientKey, declaredUnits) {
    super("UNDECLARED_UNIT", `Nutrient "${nutrientKey}" for species "${species}" has no declared unit in the shared requirements unit map. Declared units: ${declaredUnits.join(", ")}`, { species, nutrientKey, declaredUnits });
  }
}

class MissingRequirementsUnitsError extends RequirementsError {
  constructor(species, file) {
    super("MISSING_REQUIREMENTS_UNITS", `Species "${species}" in "${file}" has no requirementsUnits declaration in shared/units.json`, { species, file });
  }
}

class InvalidParametersError extends RequirementsError {
  constructor(field, reason, value) {
    super("INVALID_PARAMETERS", `Invalid parameter "${field}": ${reason}`, {
      field,
      reason,
      value
    });
  }
}

class UnsupportedUnitError2 extends RequirementsError {
  constructor(species, unitSymbol, reason) {
    super("UNSUPPORTED_UNIT", `Unit "${unitSymbol}" for species "${species}" is not supported by the unit engine${reason ? `: ${reason}` : ""}`, { species, unitSymbol, reason });
  }
}

class InvalidQuantityError extends RequirementsError {
  constructor(species, field, value) {
    super("INVALID_QUANTITY", `Invalid quantity value for species "${species}" at field "${field}": expected a finite number, received ${JSON.stringify(value)}`, { species, field, value });
  }
}

class IncompatibleDimensionError extends RequirementsError {
  constructor(species, nutrientKey, unitSymbol, expectedDimension, actualDimension) {
    super("INCOMPATIBLE_DIMENSION", `Unit "${unitSymbol}" for nutrient "${nutrientKey}" in species "${species}" has incompatible dimension. Expected: ${expectedDimension}, actual: ${actualDimension}`, { species, nutrientKey, unitSymbol, expectedDimension, actualDimension });
  }
}

class InvalidNutritionalBasisError extends RequirementsError {
  constructor(species, nutrientKey, basis) {
    super("INVALID_NUTRITIONAL_BASIS", `Invalid nutritional basis for nutrient "${nutrientKey}" in species "${species}": expected "asFed" or "DM", received ${JSON.stringify(basis)}`, { species, nutrientKey, basis });
  }
}

class UnsupportedNutritionalBasisError extends RequirementsError {
  constructor(species, nutrientKey, unit, reason) {
    super("UNSUPPORTED_NUTRITIONAL_BASIS", `Cannot normalize nutrient "${nutrientKey}" for species "${species}" from unit "${unit}": ${reason}`, { species, nutrientKey, unit, reason });
  }
}

class MissingRequiredMetadataError extends RequirementsError {
  constructor(species, nutrientKey, field) {
    super("MISSING_REQUIRED_METADATA", `Missing required metadata "${field}" for nutrient "${nutrientKey}" in species "${species}"`, { species, nutrientKey, field });
  }
}
function stringOrUnknown(value) {
  return value === null || value === undefined ? String(value) : String(value);
}
function assertFiniteNumber(value, species, field) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new InvalidRequirementsDataError(species, field, `expected a finite number, received ${typeof value}: ${JSON.stringify(value)}`, value);
  }
}
function assertDeclaredUnit(unitSymbol, species, declaredUnits) {
  if (!(unitSymbol in declaredUnits)) {
    throw new UndeclaredUnitError(species, unitSymbol, Object.keys(declaredUnits));
  }
}
function assertValidQuantity(value, species, field) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new InvalidQuantityError(species, field, value);
  }
}
function assertSupportedUnit(unitSymbol, species) {
  try {
    parseUnit(unitSymbol);
  } catch (error) {
    throw new UnsupportedUnitError2(species, unitSymbol, error instanceof Error ? error.message : String(error));
  }
}
function assertValidNutritionalBasis(basis, species, nutrientKey) {
  if (basis !== undefined && basis !== "asFed" && basis !== "DM") {
    throw new InvalidNutritionalBasisError(species, nutrientKey, basis);
  }
}
// calc/requirements/loader.ts
function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function buildUnitMap(requirementsUnits) {
  return { ...requirementsUnits };
}
function resolveUnit(nutrientKey, species, unitMap) {
  if (!(nutrientKey in unitMap)) {
    throw new UndeclaredUnitError(species, nutrientKey, Object.keys(unitMap));
  }
  return unitMap[nutrientKey];
}
function normalizeNutrientValues(species, nutrients, unitMap) {
  const result = new Map;
  for (const [key, rawValue] of Object.entries(nutrients)) {
    assertFiniteNumber(rawValue, species, key);
    const unit = resolveUnit(key, species, unitMap);
    result.set(key, {
      key,
      value: rawValue,
      unit
    });
  }
  return Object.freeze(result);
}
function normalizeHorse(species, data, unitMap, dataVersion) {
  const records = [];
  for (const [weightStr, statuses] of Object.entries(data)) {
    if (!isPlainObject(statuses)) {
      throw new InvalidRequirementsDataError(species, `$.${weightStr}`, "expected an object of statuses", statuses);
    }
    const weightKg = Number(weightStr);
    if (!isNumber(weightKg)) {
      throw new InvalidRequirementsDataError(species, `$.${weightStr}`, `invalid weight key "${weightStr}"`, weightStr);
    }
    for (const [statusId, nutrients] of Object.entries(statuses)) {
      if (!isPlainObject(nutrients)) {
        throw new InvalidRequirementsDataError(species, `$.${weightStr}.${statusId}`, "expected an object of nutrients", nutrients);
      }
      records.push({
        species,
        weightKg,
        statusId,
        nutrients: normalizeNutrientValues(species, nutrients, unitMap),
        source: { file: `${species}/requirements.json`, dataVersion }
      });
    }
  }
  return records;
}
function normalizeDairy(species, data, unitMap, dataVersion) {
  const records = [];
  for (const [statusId, weights] of Object.entries(data)) {
    if (!isPlainObject(weights)) {
      throw new InvalidRequirementsDataError(species, `$.${statusId}`, "expected an object of weights", weights);
    }
    for (const [weightStr, nutrients] of Object.entries(weights)) {
      if (!isPlainObject(nutrients)) {
        throw new InvalidRequirementsDataError(species, `$.${statusId}.${weightStr}`, "expected an object of nutrients", nutrients);
      }
      const weightKg = Number(weightStr);
      if (!isNumber(weightKg)) {
        throw new InvalidRequirementsDataError(species, `$.${statusId}.${weightStr}`, `invalid weight key "${weightStr}"`, weightStr);
      }
      records.push({
        species,
        weightKg,
        statusId,
        nutrients: normalizeNutrientValues(species, nutrients, unitMap),
        source: { file: `${species}/requirements.json`, dataVersion }
      });
    }
  }
  return records;
}
function normalizeBeef(species, data, unitMap, dataVersion) {
  const records = [];
  for (const [group, groupData] of Object.entries(data)) {
    if (!isPlainObject(groupData)) {
      throw new InvalidRequirementsDataError(species, `$.${group}`, "expected an object with requirements array", groupData);
    }
    const requirements = groupData["requirements"];
    if (!Array.isArray(requirements)) {
      throw new InvalidRequirementsDataError(species, `$.${group}.requirements`, "expected an array of requirement entries", requirements);
    }
    for (const entry of requirements) {
      if (!isPlainObject(entry)) {
        throw new InvalidRequirementsDataError(species, `$.${group}.requirements[?]`, "expected an object entry", entry);
      }
      const rawWeight = entry["weight"];
      const weightKg = isNumber(rawWeight) ? rawWeight : undefined;
      const statusId = `${group}_${String(rawWeight)}`;
      const nutrientKeys = Object.keys(entry).filter((k) => k !== "weight" && k !== "daily_gain");
      const nutrients = {};
      for (const k of nutrientKeys) {
        nutrients[k] = entry[k];
      }
      records.push({
        species,
        weightKg,
        statusId,
        nutrients: normalizeNutrientValues(species, nutrients, unitMap),
        source: { file: `${species}/requirements.json`, dataVersion }
      });
    }
  }
  return records;
}
function normalizeGoat(species, data, unitMap, dataVersion) {
  const records = [];
  const goatReq = data["goat_requirements"];
  if (isPlainObject(goatReq)) {
    for (const [statusId, weights] of Object.entries(goatReq)) {
      if (!isPlainObject(weights)) {
        throw new InvalidRequirementsDataError(species, `$.goat_requirements.${statusId}`, "expected an object of weights", weights);
      }
      for (const [weightStr, nutrients] of Object.entries(weights)) {
        if (!isPlainObject(nutrients)) {
          throw new InvalidRequirementsDataError(species, `$.goat_requirements.${statusId}.${weightStr}`, "expected an object of nutrients", nutrients);
        }
        const weightKg = Number(weightStr);
        if (!isNumber(weightKg)) {
          throw new InvalidRequirementsDataError(species, `$.goat_requirements.${statusId}.${weightStr}`, `invalid weight key "${weightStr}"`, weightStr);
        }
        records.push({
          species,
          weightKg,
          statusId,
          nutrients: normalizeNutrientValues(species, nutrients, unitMap),
          source: { file: `${species}/requirements.json`, dataVersion }
        });
      }
    }
  }
  const additional = data["additional_requirements"];
  if (isPlainObject(additional)) {
    for (const [sectionName, sectionData] of Object.entries(additional)) {
      if (!isPlainObject(sectionData))
        continue;
      for (const [weightStr, nutrients] of Object.entries(sectionData)) {
        if (!isPlainObject(nutrients))
          continue;
        const weightKg = Number(weightStr);
        if (!isNumber(weightKg))
          continue;
        records.push({
          species,
          weightKg,
          statusId: `${sectionName}`,
          nutrients: normalizeNutrientValues(species, nutrients, unitMap),
          source: { file: `${species}/requirements.json`, dataVersion }
        });
      }
    }
  }
  return records;
}
function normalizeSheep(species, data, unitMap, dataVersion) {
  const records = [];
  const requirements = data["requirements"];
  if (isPlainObject(requirements)) {
    for (const [statusId, weights] of Object.entries(requirements)) {
      if (!isPlainObject(weights)) {
        throw new InvalidRequirementsDataError(species, `$.requirements.${statusId}`, "expected an object of weights", weights);
      }
      for (const [weightStr, nutrients] of Object.entries(weights)) {
        if (!isPlainObject(nutrients)) {
          throw new InvalidRequirementsDataError(species, `$.requirements.${statusId}.${weightStr}`, "expected an object of nutrients", nutrients);
        }
        const weightKg = Number(weightStr);
        if (!isNumber(weightKg)) {
          throw new InvalidRequirementsDataError(species, `$.requirements.${statusId}.${weightStr}`, `invalid weight key "${weightStr}"`, weightStr);
        }
        records.push({
          species,
          weightKg,
          statusId,
          nutrients: normalizeNutrientValues(species, nutrients, unitMap),
          source: { file: `${species}/requirements.json`, dataVersion }
        });
      }
    }
  }
  return records;
}
function normalizeRabbit(species, data, unitMap, dataVersion) {
  const records = [];
  for (const [statusId, nutrients] of Object.entries(data)) {
    if (!isPlainObject(nutrients)) {
      throw new InvalidRequirementsDataError(species, `$.${statusId}`, "expected an object of nutrients", nutrients);
    }
    records.push({
      species,
      weightKg: undefined,
      statusId,
      nutrients: normalizeNutrientValues(species, nutrients, unitMap),
      source: { file: `${species}/requirements.json`, dataVersion }
    });
  }
  return records;
}
function normalizePoultry(dataVersion) {
  return [];
}
var NORMALIZERS = {
  horse: (data, unitMap, dataVersion) => normalizeHorse("horse", data, unitMap, dataVersion),
  dairy: (data, unitMap, dataVersion) => normalizeDairy("dairy", data, unitMap, dataVersion),
  beef: (data, unitMap, dataVersion) => normalizeBeef("beef", data, unitMap, dataVersion),
  goat: (data, unitMap, dataVersion) => normalizeGoat("goat", data, unitMap, dataVersion),
  sheep: (data, unitMap, dataVersion) => normalizeSheep("sheep", data, unitMap, dataVersion),
  rabbit: (data, unitMap, dataVersion) => normalizeRabbit("rabbit", data, unitMap, dataVersion),
  poultry: (data, unitMap, dataVersion) => normalizePoultry(dataVersion)
};
function normalizeSpeciesRequirements(species, data, unitMap, dataVersion) {
  const normalizer = NORMALIZERS[species];
  if (!normalizer) {
    throw new InvalidRequirementsDataError(species, "$", `no normalizer registered for species "${species}"`, species);
  }
  return normalizer(data, unitMap, dataVersion);
}
function buildRawSpeciesRequirements(species, data, requirementsUnits, dataVersion) {
  return {
    species,
    dataVersion,
    data,
    units: buildUnitMap(requirementsUnits)
  };
}
function fromGeneratedPackage(species, requirementsExport, requirementsUnits, dataVersion) {
  return buildRawSpeciesRequirements(species, requirementsExport, requirementsUnits, dataVersion);
}
// calc/requirements/provider.ts
class RequirementsProvider {
  speciesData = new Map;
  unitMaps = new Map;
  register(species, raw) {
    if (this.speciesData.has(species)) {
      throw new InvalidRequirementsDataError(species, "register", `Species "${species}" is already registered`, species);
    }
    const records = normalizeSpeciesRequirements(species, raw.data, raw.units, raw.dataVersion);
    const weights = new Set;
    const statusesByWeight = new Map;
    const recordMap = new Map;
    for (const rec of records) {
      recordMap.set(recordKey(rec.weightKg, rec.statusId), rec);
      if (rec.weightKg !== undefined) {
        weights.add(rec.weightKg);
        let set = statusesByWeight.get(rec.weightKg);
        if (!set) {
          set = new Set;
          statusesByWeight.set(rec.weightKg, set);
        }
        set.add(rec.statusId);
      }
    }
    this.speciesData.set(species, {
      records: recordMap,
      weights,
      statusesByWeight,
      source: raw
    });
    this.unitMaps.set(species, raw.units);
  }
  listSpecies() {
    return [...this.speciesData.keys()].sort();
  }
  hasSpecies(species) {
    return this.speciesData.has(species);
  }
  listWeights(species) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    return [...data.weights].sort((a, b) => a - b);
  }
  listStatuses(species, weightKg) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    const set = data.statusesByWeight.get(weightKg);
    if (!set) {
      throw new WeightNotFoundError(species, weightKg, this.listWeights(species));
    }
    return [...set].sort();
  }
  listStatusesWithoutWeight(species) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    const statuses = new Set;
    for (const [key, rec] of data.records) {
      if (rec.weightKg === undefined) {
        statuses.add(rec.statusId);
      }
    }
    if (statuses.size === 0) {
      throw new WeightNotFoundError(species, 0, []);
    }
    return [...statuses].sort();
  }
  getRequirements(species, weightKg, statusId) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    if (weightKg === undefined) {
      const rec = [...data.records.values()].find((r) => r.weightKg === undefined && r.statusId === statusId);
      if (!rec) {
        const available = [...data.records.values()].filter((r) => r.weightKg === undefined).map((r) => r.statusId);
        throw new StatusNotFoundError(species, undefined, statusId, available);
      }
      return this.toLookupResult(rec);
    }
    const key = recordKey(weightKg, statusId);
    const rec = data.records.get(key);
    if (!rec) {
      const availableWeights = this.listWeights(species);
      if (!availableWeights.includes(weightKg)) {
        throw new WeightNotFoundError(species, weightKg, availableWeights);
      }
      const availableStatuses = data.statusesByWeight.get(weightKg) ?? new Set;
      throw new StatusNotFoundError(species, weightKg, statusId, [
        ...availableStatuses
      ]);
    }
    return this.toLookupResult(rec);
  }
  listDeclaredNutrients(species) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    return Object.keys(data.source.units).sort();
  }
  validateNutrientUnit(species, nutrientKey) {
    const unitMap = this.unitMaps.get(species);
    if (!unitMap) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    assertDeclaredUnit(nutrientKey, species, unitMap);
  }
  validateNumericValue(species, field, value) {
    assertFiniteNumber(value, species, field);
  }
  toLookupResult(rec) {
    return {
      species: rec.species,
      weightKg: rec.weightKg,
      statusId: rec.statusId,
      nutrients: rec.nutrients,
      source: rec.source
    };
  }
}
function createRequirementsProvider(speciesData) {
  const provider = new RequirementsProvider;
  for (const [species, raw] of Object.entries(speciesData)) {
    provider.register(species, raw);
  }
  return provider;
}
// calc/animal-status/registry.ts
class SpeciesResolverRegistry {
  resolvers = new Map;
  register(config) {
    if (this.resolvers.has(config.species)) {
      throw new Error(`Species resolver already registered for "${config.species}". ` + "Duplicate registration is not permitted.");
    }
    this.resolvers.set(config.species, config);
  }
  get(species) {
    return this.resolvers.get(species);
  }
  has(species) {
    return this.resolvers.has(species);
  }
  listSpecies() {
    return Array.from(this.resolvers.keys());
  }
  clear() {
    this.resolvers.clear();
  }
  unregister(species) {
    this.resolvers.delete(species);
  }
}
var speciesResolverRegistry = new SpeciesResolverRegistry;

// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
  const numericValues = Object.values(entries).filter((v) => typeof v === "number");
  const values = Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
  return values;
}
function joinValues(array, separator = "|") {
  return array.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_, value) {
  if (typeof value === "bigint")
    return value.toString();
  return value;
}

class Cached {
  constructor(getter) {
    this._getter = getter;
    this._value = undefined;
  }
  get value() {
    const getter = this._getter;
    if (getter !== undefined) {
      this._value = getter();
      this._getter = undefined;
    }
    return this._value;
  }
}
function cached(getter) {
  return new Cached(getter);
}
function nullish(input) {
  return input === null || input === undefined;
}
function cleanRegex(source) {
  const start = source.startsWith("^") ? 1 : 0;
  const end = source.endsWith("$") ? source.length - 1 : source.length;
  return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
  const ratio = val / step;
  const roundedRatio = Math.round(ratio);
  const tolerance = 4 * Number.EPSILON * Math.max(Math.abs(ratio), 1);
  if (Math.abs(ratio - roundedRatio) < tolerance)
    return 0;
  return ratio - roundedRatio;
}
function assignProp(target, prop, value) {
  Object.defineProperty(target, prop, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
}
function rawShape(def) {
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  return desc?.get ? desc.get.raw : desc?.value;
}
function sourceShape(schema) {
  return rawShape(schema._zod.def) ?? schema._zod.def.shape;
}
function deferProp(target, key, getter) {
  Object.defineProperty(target, key, {
    get() {
      const value = getter();
      assignProp(this, key, value);
      return value;
    },
    enumerable: true,
    configurable: true
  });
}
function putProp(target, key, value) {
  if (key in target)
    assignProp(target, key, value);
  else
    target[key] = value;
}
function mirrorShape(target, source, keys, wrap) {
  const raw = sourceShape(source);
  for (const key of keys) {
    const desc = Object.getOwnPropertyDescriptor(raw, key);
    if (!desc.enumerable)
      continue;
    if (desc.get) {
      deferProp(target, key, () => {
        const value = source._zod.def.shape[key];
        return wrap ? wrap(value, key) : value;
      });
    } else
      putProp(target, key, wrap ? wrap(desc.value, key) : desc.value);
  }
}
function mirrorProps(target, source) {
  for (const key of Reflect.ownKeys(source)) {
    const desc = Object.getOwnPropertyDescriptor(source, key);
    if (!desc.enumerable)
      continue;
    if (desc.get)
      deferProp(target, key, () => source[key]);
    else
      putProp(target, key, desc.value);
  }
}
function mergeDefs(...defs) {
  const mergedDescriptors = {};
  for (const def of defs) {
    const descriptors = Object.getOwnPropertyDescriptors(def);
    Object.assign(mergedDescriptors, descriptors);
  }
  return Object.defineProperties({}, mergedDescriptors);
}
function esc(str) {
  return JSON.stringify(str);
}
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
  return typeof data === "object" && data !== null && !Array.isArray(data);
}
var allowsEval = /* @__PURE__ */ cached(() => {
  if (globalConfig.jitless) {
    return false;
  }
  if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) {
    return false;
  }
  try {
    const F = Function;
    new F("");
    return true;
  } catch (_) {
    return false;
  }
});
function isPlainObject2(o) {
  if (isObject(o) === false)
    return false;
  const ctor = o.constructor;
  if (ctor === undefined)
    return true;
  if (typeof ctor !== "function")
    return true;
  const prot = ctor.prototype;
  if (isObject(prot) === false)
    return false;
  if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) {
    return false;
  }
  return true;
}
function shallowClone(o) {
  if (isPlainObject2(o))
    return { ...o };
  if (Array.isArray(o))
    return [...o];
  if (o instanceof Map)
    return new Map(o);
  if (o instanceof Set)
    return new Set(o);
  return o;
}
var propertyKeyTypes = /* @__PURE__ */ new Set(["string", "number", "symbol"]);
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
  const cl = new inst._zod.constr(def ?? inst._zod.def);
  if (!def || params?.parent)
    cl._zod.parent = inst;
  return cl;
}
function normalizeParams(_params) {
  const params = _params;
  if (!params)
    return {};
  if (typeof params === "string")
    return { error: () => params };
  if (params?.message !== undefined) {
    if (params?.error !== undefined)
      throw new Error("Cannot specify both `message` and `error` params");
    params.error = params.message;
  }
  delete params.message;
  if (typeof params.error === "string")
    return { ...params, error: () => params.error };
  return params;
}
function stringifyPrimitive(value) {
  if (typeof value === "bigint")
    return value.toString() + "n";
  if (typeof value === "string")
    return `"${value}"`;
  return `${value}`;
}
function optionalKeys(shape) {
  return Object.keys(shape).filter((k) => {
    return shape[k]._zod.optin !== undefined && shape[k]._zod.optout === "optional";
  });
}
var NUMBER_FORMAT_RANGES = /* @__PURE__ */ (() => ({
  safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  int32: [-2147483648, 2147483647],
  uint32: [0, 4294967295],
  float32: [-3.4028234663852886e38, 3.4028234663852886e38],
  float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}))();
var BIGINT_FORMAT_RANGES = {
  int64: [/* @__PURE__ */ BigInt("-9223372036854775808"), /* @__PURE__ */ BigInt("9223372036854775807")],
  uint64: [/* @__PURE__ */ BigInt(0), /* @__PURE__ */ BigInt("18446744073709551615")]
};
function pick(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".pick() cannot be used on object schemas containing refinements");
  }
  const newShape = {};
  mirrorShape(newShape, schema, maskedKeys(schema, mask));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function maskedKeys(schema, mask) {
  const raw = sourceShape(schema);
  const keys = [];
  for (const key of Reflect.ownKeys(mask)) {
    if (!Object.getOwnPropertyDescriptor(raw, key)?.enumerable) {
      throw new Error(`Unrecognized key: "${String(key)}"`);
    }
    if (mask[key])
      keys.push(key);
  }
  return keys;
}
function omit(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".omit() cannot be used on object schemas containing refinements");
  }
  const omitted = new Set(maskedKeys(schema, mask));
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)).filter((key) => !omitted.has(key)));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function extend(schema, shape) {
  if (!isPlainObject2(shape)) {
    throw new Error("Invalid input to extend: expected a plain object");
  }
  const checks = schema._zod.def.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    const existingShape = sourceShape(schema);
    for (const key of Reflect.ownKeys(shape)) {
      if (Object.getOwnPropertyDescriptor(existingShape, key) !== undefined) {
        throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
      }
    }
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function extended(schema, shape) {
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)));
  mirrorProps(newShape, shape);
  return newShape;
}
function safeExtend(schema, shape) {
  if (!isPlainObject2(shape)) {
    throw new Error("Invalid input to safeExtend: expected a plain object");
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function merge(a, b) {
  if (!b?._zod?.def) {
    throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
  }
  if (a._zod.def.checks?.length) {
    throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
  }
  const newShape = {};
  mirrorShape(newShape, a, Reflect.ownKeys(sourceShape(a)));
  mirrorShape(newShape, b, Reflect.ownKeys(sourceShape(b)));
  const def = mergeDefs(a._zod.def, {
    shape: newShape,
    get catchall() {
      return b._zod.def.catchall;
    },
    checks: b._zod.def.checks ?? []
  });
  return clone(a, def);
}
function partial(Class, schema, mask, name = "partial") {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(`.${name}() cannot be used on object schemas containing refinements`);
  }
  const selected = mask ? new Set(maskedKeys(schema, mask)) : undefined;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), Class && ((value, key) => selected && !selected.has(key) ? value : new Class({ type: "optional", innerType: value })));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape, checks: [] }));
}
function required(Class, schema, mask) {
  const selected = mask ? new Set(maskedKeys(schema, mask)) : undefined;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), (value, key) => selected && !selected.has(key) ? value : new Class({ type: "nonoptional", innerType: value }));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape }));
}
function aborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue !== true) {
      return true;
    }
  }
  return false;
}
function explicitlyAborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue === false) {
      return true;
    }
  }
  return false;
}
function prefixIssues(path, issues) {
  return issues.map((iss) => {
    var _a;
    (_a = iss).path ?? (_a.path = []);
    iss.path.unshift(path);
    return iss;
  });
}
function unwrapMessage(message) {
  return typeof message === "string" ? message : message?.message;
}
function sizeCaps(defChecks) {
  const caps = [];
  for (const ch of defChecks ?? []) {
    const d = ch._zod.def;
    if (!/_(length|size)$|_equals$/.test(d.check))
      break;
    const max = d.maximum ?? d.length ?? d.size;
    if (max >= 0)
      caps.push([max, ch]);
  }
  return caps;
}
function attachSchema(issues, start, inst) {
  var _a;
  for (let i = start;i < issues.length; i++) {
    (_a = issues[i]).schema ?? (_a.schema = inst);
  }
}
function finalizeIssue(iss, ctx, config) {
  var _a;
  const traits = iss.inst?._zod?.traits;
  if (traits?.has("$ZodType")) {
    if (traits.has("$ZodCheck"))
      (_a = iss).schema ?? (_a.schema = iss.inst);
    else
      iss.schema = iss.inst;
  }
  const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : undefined;
  const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
  const full = {};
  for (const k of Object.keys(iss)) {
    if (k === "inst" || k === "schema" || k === "continue" || k === "input" || k === "__proto__")
      continue;
    full[k] = iss[k];
  }
  full.path ?? (full.path = []);
  full.message = message;
  if (ctx?.reportInput) {
    full.input = iss.input;
  }
  return full;
}
var highSurrogate = /[\uD800-\uDBFF]/;
function codePointLength(str) {
  const units = str.length;
  if (!highSurrogate.test(str))
    return units;
  let count = units;
  for (let i = 0;i < units - 1; i++) {
    if ((str.charCodeAt(i) & 64512) === 55296 && (str.charCodeAt(i + 1) & 64512) === 56320) {
      count--;
      i++;
    }
  }
  return count;
}
function getLengthableOrigin(input) {
  if (Array.isArray(input))
    return "array";
  if (typeof input === "string")
    return "string";
  return "unknown";
}
function parsedType(data) {
  const t = typeof data;
  switch (t) {
    case "number": {
      return Number.isNaN(data) ? "nan" : "number";
    }
    case "object": {
      if (data === null) {
        return "null";
      }
      if (Array.isArray(data)) {
        return "array";
      }
      const obj = data;
      if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) {
        return obj.constructor.name;
      }
    }
  }
  return t;
}
function issue(...args) {
  const [iss, input, inst] = args;
  if (typeof iss === "string") {
    return {
      message: iss,
      code: "custom",
      input,
      inst
    };
  }
  return { ...iss };
}
function members(proto, table) {
  for (const key in table) {
    const desc = Object.getOwnPropertyDescriptor(table, key);
    if (desc.get)
      Object.defineProperty(proto, key, { ...desc, enumerable: false });
    else
      defineBound(proto, key, desc.value);
  }
}
function own(inst, key, value, enumerable = true) {
  Object.defineProperty(inst, key, { configurable: true, writable: true, enumerable, value });
  return value;
}
function hide(inst, key, value) {
  return own(inst, key, value, false);
}
// @__NO_SIDE_EFFECTS__
function derived(computes, table) {
  for (const key in computes) {
    const compute = computes[key];
    Object.defineProperty(table, key, {
      configurable: true,
      enumerable: true,
      get() {
        return own(this, key, compute(this));
      },
      set(value) {
        own(this, key, value);
      }
    });
  }
  return table;
}
function defineBound(proto, key, fn) {
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      return this == null ? fn : own(this, key, fn.bind(this));
    },
    set(value) {
      own(this, key, value);
    }
  });
}
function claim(inst, sentinel) {
  const proto = Object.getPrototypeOf(inst);
  return sentinel in proto ? undefined : proto;
}
var installing;
var broke = false;
var breaker = {
  configurable: true,
  get() {
    broke = true;
    return;
  }
};
function defineLazyInternal(inst, key, compute) {
  const proto = Object.getPrototypeOf(inst._zod);
  if (key in proto && installing !== inst._zod) {
    installing = undefined;
    return;
  }
  installing = inst._zod;
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      Object.defineProperty(this, key, breaker);
      const outer = broke;
      broke = false;
      try {
        const value = compute(this);
        if (broke)
          delete this[key];
        else
          Object.defineProperty(this, key, { configurable: true, writable: true, value });
        broke = broke || outer;
        return value;
      } catch (err) {
        delete this[key];
        broke = broke || outer;
        throw err;
      }
    },
    set(value) {
      Object.defineProperty(this, key, { configurable: true, writable: true, value });
    }
  });
}
function installLazyProp(inst, key, make, enumerable) {
  const proto = claim(inst, key);
  if (!proto)
    return;
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      const desc = { configurable: true, writable: true, enumerable, value: undefined };
      Object.defineProperty(this, key, desc);
      desc.value = make(this);
      Object.defineProperty(this, key, desc);
      return desc.value;
    },
    set(value) {
      Object.defineProperty(this, key, { configurable: true, writable: true, enumerable, value });
    }
  });
}
var CONSTANT_CATCH = "~constantCatch";
function constantCatch(value) {
  const fn = () => value;
  fn[CONSTANT_CATCH] = true;
  return fn;
}

// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/core.js
var _a;
var _zodDesc = { value: undefined, enumerable: false };
var _E = "captureStackTrace" in Error ? Error : null;
function newError(Definition) {
  const E = _E;
  if (E) {
    const saved = E.stackTraceLimit;
    if (typeof saved === "number") {
      try {
        E.stackTraceLimit = 0;
      } catch {
        _E = null;
        return new Definition;
      }
      try {
        return new Definition;
      } finally {
        E.stackTraceLimit = saved;
      }
    }
  }
  return new Definition;
}
// @__NO_SIDE_EFFECTS__
function $constructor(name, initializer, proto, params) {
  const zodProto = {};
  function Internals(def) {
    this.def = def;
    this.constr = _;
    this.traits = new Set;
  }
  Internals.prototype = zodProto;
  const protoMembers = proto;
  const initialized = protoMembers && new WeakSet;
  function init(inst, def) {
    if (!inst._zod) {
      _zodDesc.value = new Internals(def);
      try {
        Object.defineProperty(inst, "_zod", _zodDesc);
      } finally {
        _zodDesc.value = undefined;
      }
    } else if (inst._zod.traits.has(name)) {
      return;
    }
    inst._zod.traits.add(name);
    initializer(inst, def);
    if (initialized) {
      const own = Object.getPrototypeOf(inst);
      const ctorProto = inst._zod.constr.prototype;
      let up = own;
      while (up && up !== ctorProto)
        up = Object.getPrototypeOf(up);
      const target = up ?? own;
      if (!initialized.has(target)) {
        initialized.add(target);
        members(target, protoMembers);
      }
    }
    const proto = _.prototype;
    for (const k in proto) {
      if (!Object.prototype.hasOwnProperty.call(proto, k))
        continue;
      if (!(k in inst)) {
        inst[k] = proto[k].bind(inst);
      }
    }
  }
  const Parent = params?.Parent ?? Object;

  class Definition extends Parent {
  }
  Object.defineProperty(Definition, "name", { value: name });
  function _(def) {
    const inst = params?.Parent ? newError(Definition) : this;
    init(inst, def);
    const deferred = inst._zod.deferred;
    if (deferred) {
      for (const fn of deferred) {
        fn();
      }
      inst._zod.deferred = undefined;
    }
    const pp = globalThis.__zod_globalConfig?.postProcessor;
    if (pp)
      pp(inst);
    return inst;
  }
  Object.defineProperty(_, "init", { value: init });
  Object.defineProperty(_, Symbol.hasInstance, {
    value: (inst) => {
      if (params?.Parent && inst instanceof params.Parent)
        return true;
      return inst?._zod?.traits?.has(name);
    }
  });
  Object.defineProperty(_, "name", { value: name });
  return _;
}
class $ZodAsyncError extends Error {
  constructor() {
    super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
  }
}

class $ZodEncodeError extends Error {
  constructor(name) {
    super(`Encountered unidirectional transform during encode: ${name}`);
    this.name = "ZodEncodeError";
  }
}
(_a = globalThis).__zod_globalConfig ?? (_a.__zod_globalConfig = {});
var globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
  if (newConfig)
    Object.assign(globalConfig, newConfig);
  return globalConfig;
}
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/errors.js
function _getMessage() {
  const internals = this._zod;
  internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
  return internals.message;
}
function _setMessage(value) {
  this._zod.message = value;
}
var _messageDesc = {
  get: _getMessage,
  set: _setMessage,
  enumerable: true,
  configurable: true
};
var _issuesDesc = { value: undefined, enumerable: false };
var _installedToString = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
var initializer = (inst, def) => {
  inst.name = "$ZodError";
  _issuesDesc.value = def;
  Object.defineProperty(inst, "issues", _issuesDesc);
  _issuesDesc.value = undefined;
  Object.defineProperty(inst, "message", _messageDesc);
  const proto = Object.getPrototypeOf(inst);
  if (!_installedToString.has(proto)) {
    _installedToString.add(proto);
    Object.defineProperty(proto, "toString", {
      configurable: true,
      enumerable: false,
      get() {
        const value = () => this.message;
        Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
        return value;
      },
      set(value) {
        Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
      }
    });
  }
};
var $ZodError = $constructor("$ZodError", initializer);
var $ZodRealError = $constructor("$ZodError", initializer, undefined, {
  Parent: Error
});
function node(obj, key, make) {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) {
    if (key === "__proto__") {
      Object.defineProperty(obj, key, { value: make(), writable: true, enumerable: true, configurable: true });
    } else {
      obj[key] = make();
    }
  }
  return obj[key];
}
function flattenError(error, mapper = (issue) => issue.message) {
  const fieldErrors = {};
  const formErrors = [];
  for (const sub of error.issues) {
    if (sub.path.length > 0) {
      node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
    } else {
      formErrors.push(mapper(sub));
    }
  }
  return { formErrors, fieldErrors };
}
function formatError(error, mapper = (issue) => issue.message) {
  const fieldErrors = { _errors: [] };
  const processError = (error, path = []) => {
    for (const issue of error.issues) {
      if (issue.code === "invalid_union" && issue.errors.length) {
        issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
      } else if (issue.code === "invalid_key") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else if (issue.code === "invalid_element") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else {
        const fullpath = [...path, ...issue.path];
        if (fullpath.length === 0) {
          fieldErrors._errors.push(mapper(issue));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < fullpath.length) {
            const el = fullpath[i];
            const terminal = i === fullpath.length - 1;
            if (el === "_errors") {
              if (terminal)
                curr._errors.push(mapper(issue));
              i++;
              continue;
            }
            if (!Object.prototype.hasOwnProperty.call(curr, el)) {
              Object.defineProperty(curr, el, {
                value: { _errors: [] },
                enumerable: true,
                writable: true,
                configurable: true
              });
            }
            const node = curr[el];
            if (terminal) {
              node._errors.push(mapper(issue));
            }
            curr = node;
            i++;
          }
        }
      }
    }
  };
  processError(error);
  return fieldErrors;
}

// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/parse.js
function finalizeParams(callee, params) {
  return { callee: params?.callee ?? callee, Err: params?.Err };
}
var _parse = (_Err) => {
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
    const result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise) {
      throw new $ZodAsyncError;
    }
    if (result.issues.length) {
      const e = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, _params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
};
var _parseAsync = (_Err) => {
  const fn = async (schema, value, _ctx, params) => {
    const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
    let result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise)
      result = await result;
    if (result.issues.length) {
      const e = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
};
var _safeParse = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
};
function failure(Err, issues, ctx) {
  let error;
  return {
    success: false,
    get error() {
      if (!error) {
        error = new Err(issues.map((iss) => finalizeIssue(iss, ctx, config())));
        issues = undefined;
        ctx = undefined;
      }
      return error;
    },
    set error(e) {
      error = e;
      issues = undefined;
      ctx = undefined;
    }
  };
}
var _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
};
var COMPILE_INVALID = /* @__PURE__ */ Symbol.for("zod.compile.invalid");
var COMPILE_FALLBACK = /* @__PURE__ */ Symbol.for("zod.compile.fallback");
var validate = (schema, value, _ctx) => {
  const validator = schema._zod.bag.validator;
  if (validator !== undefined) {
    if (validator(value) !== COMPILE_INVALID)
      return true;
    if (validator.definite === true && _ctx === undefined)
      return false;
  }
  return validateFallback(schema, value, _ctx);
};
function validateFallback(schema, value, _ctx) {
  const ctx = _ctx ? { ..._ctx, async: false, abortEarly: true } : { async: false, abortEarly: true };
  const fallbackRun = schema._zod.bag.fallbackRun;
  let result;
  if (fallbackRun) {
    ctx[COMPILE_FALLBACK] = true;
    result = fallbackRun({ value, issues: [] }, ctx);
  } else {
    result = schema._zod.run({ value, issues: [] }, ctx);
  }
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  return result.issues.length === 0;
}
var validateAsync = async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true, abortEarly: true } : { async: true, abortEarly: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length === 0;
};
var _encode = (_Err) => {
  const parse = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return parse(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _decode = (_Err) => {
  const parse = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    return parse(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _encodeAsync = (_Err) => {
  const parseAsync = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return await parseAsync(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _decodeAsync = (_Err) => {
  const parseAsync = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    return await parseAsync(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _safeEncode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParse(_Err)(schema, value, ctx);
};
var _safeDecode = (_Err) => (schema, value, _ctx) => {
  return _safeParse(_Err)(schema, value, _ctx);
};
var _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParseAsync(_Err)(schema, value, ctx);
};
var _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _safeParseAsync(_Err)(schema, value, _ctx);
};
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/regexes.js
var cuid = /^[cC][0-9a-z]{6,}$/;
var cuid2 = /^[0-9a-z]+$/;
var ulid = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/;
var xid = /^[0-9a-vA-V]{20}$/;
var ksuid = /^[A-Za-z0-9]{27}$/;
var nanoid = /^[a-zA-Z0-9_-]{21}$/;
function nanoidOfLength(length) {
  return new RegExp(`^[a-zA-Z0-9_-]{${length}}$`);
}
var duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
var guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
var uuid = (version) => {
  if (!version)
    return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
  return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
var email = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
var _emoji = `^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`;
function emoji() {
  return new RegExp(_emoji, "u");
}
var ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
var cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
var cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
var base64url = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;
var httpProtocol = /^https?$/;
var e164 = /^\+[1-9]\d{6,14}$/;
var dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
function anchor(source) {
  return new RegExp(`^${source}$`);
}
var date = /* @__PURE__ */ anchor(dateSource);
function timeSource(args) {
  const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
  const regex = typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : args.seconds ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
  return regex;
}
function time(args) {
  return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
  const opts = ["Z"];
  if (args.offset)
    opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
  const qualified = `${timeSource({ precision: args.precision, seconds: true })}(?:${opts.join("|")})`;
  const timeRegex = args.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified;
  return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
var anyString = /^[\s\S]{0,}$/;
var integer = /^-?\d+$/;
var number = /^-?\d+(?:\.\d+)?$/;
var boolean = /^(?:true|false)$/i;
var lowercase = /^[^A-Z]*$/;
var uppercase = /^[^a-z]*$/;

// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/checks.js
var $ZodCheck = /* @__PURE__ */ $constructor("$ZodCheck", (inst, def) => {
  var _a;
  inst._zod ?? (inst._zod = {});
  inst._zod.def = def;
  (_a = inst._zod).onattach ?? (_a.onattach = []);
});
var _whenHasLength = (payload) => {
  const val = payload.value;
  return !nullish(val) && val.length !== undefined;
};
var numericOriginMap = {
  number: "number",
  bigint: "bigint",
  object: "date"
};
var $ZodCheckLessThan = /* @__PURE__ */ $constructor("$ZodCheckLessThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value <= def.value : payload.value < def.value) {
      return;
    }
    payload.issues.push({
      origin: numericOriginMap[typeof payload.value] ?? origin,
      code: "too_big",
      maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckGreaterThan = /* @__PURE__ */ $constructor("$ZodCheckGreaterThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value >= def.value : payload.value > def.value) {
      return;
    }
    payload.issues.push({
      origin: numericOriginMap[typeof payload.value] ?? origin,
      code: "too_small",
      minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMultipleOf = /* @__PURE__ */ $constructor("$ZodCheckMultipleOf", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    if (typeof payload.value !== typeof def.value)
      throw new Error("Cannot mix number and bigint in multiple_of check.");
    const isMultiple = typeof payload.value === "bigint" ? def.value !== BigInt(0) && payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0;
    if (isMultiple)
      return;
    payload.issues.push({
      origin: typeof payload.value,
      code: "not_multiple_of",
      divisor: def.value,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckNumberFormat = /* @__PURE__ */ $constructor("$ZodCheckNumberFormat", (inst, def) => {
  $ZodCheck.init(inst, def);
  def.format = def.format || "float64";
  const isInt = def.format?.includes("int");
  const origin = isInt ? "int" : "number";
  const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
  inst._zod.check = (payload) => {
    const input = payload.value;
    if (isInt) {
      if (!Number.isInteger(input)) {
        payload.issues.push({
          expected: origin,
          format: def.format,
          code: "invalid_type",
          continue: false,
          input,
          inst
        });
        return;
      }
      if (!Number.isSafeInteger(input)) {
        if (input > 0) {
          payload.issues.push({
            input,
            code: "too_big",
            maximum: Number.MAX_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        } else {
          payload.issues.push({
            input,
            code: "too_small",
            minimum: Number.MIN_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        }
        return;
      }
    }
    if (input < minimum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_small",
        minimum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
    if (input > maximum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_big",
        maximum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCheckMaxLength = /* @__PURE__ */ $constructor("$ZodCheckMaxLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units > def.maximum ? codePointLength(input) : units;
    if (length <= def.maximum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_big",
      maximum: def.maximum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMinLength = /* @__PURE__ */ $constructor("$ZodCheckMinLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units >= def.minimum && units < def.minimum * 2 ? codePointLength(input) : units;
    if (length >= def.minimum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_small",
      minimum: def.minimum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLengthEquals = /* @__PURE__ */ $constructor("$ZodCheckLengthEquals", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units >= def.length && units <= def.length * 2 ? codePointLength(input) : units;
    if (length === def.length)
      return;
    const origin = getLengthableOrigin(input);
    const tooBig = length > def.length;
    payload.issues.push({
      origin,
      ...tooBig ? { code: "too_big", maximum: def.length } : { code: "too_small", minimum: def.length },
      inclusive: true,
      exact: true,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStringFormat = /* @__PURE__ */ $constructor("$ZodCheckStringFormat", (inst, def) => {
  var _a, _b;
  $ZodCheck.init(inst, def);
  if (def.pattern)
    (_a = inst._zod).check ?? (_a.check = (payload) => {
      def.pattern.lastIndex = 0;
      if (def.pattern.test(payload.value))
        return;
      payload.issues.push({
        origin: "string",
        code: "invalid_format",
        format: def.format,
        input: payload.value,
        ...def.pattern ? { pattern: def.pattern.toString() } : {},
        inst,
        continue: !def.abort
      });
    });
  else
    (_b = inst._zod).check ?? (_b.check = () => {});
});
var $ZodCheckRegex = /* @__PURE__ */ $constructor("$ZodCheckRegex", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    def.pattern.lastIndex = 0;
    if (def.pattern.test(payload.value))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "regex",
      input: payload.value,
      pattern: def.pattern.toString(),
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLowerCase = /* @__PURE__ */ $constructor("$ZodCheckLowerCase", (inst, def) => {
  def.pattern ?? (def.pattern = lowercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckUpperCase = /* @__PURE__ */ $constructor("$ZodCheckUpperCase", (inst, def) => {
  def.pattern ?? (def.pattern = uppercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckIncludes = /* @__PURE__ */ $constructor("$ZodCheckIncludes", (inst, def) => {
  $ZodCheck.init(inst, def);
  const escapedRegex = escapeRegex(def.includes);
  const pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position},}${escapedRegex}` : escapedRegex);
  def.pattern = pattern;
  inst._zod.check = (payload) => {
    if (payload.value.includes(def.includes, def.position))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "includes",
      includes: def.includes,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStartsWith = /* @__PURE__ */ $constructor("$ZodCheckStartsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.check = (payload) => {
    if (payload.value.startsWith(def.prefix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "starts_with",
      prefix: def.prefix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckEndsWith = /* @__PURE__ */ $constructor("$ZodCheckEndsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.check = (payload) => {
    if (payload.value.endsWith(def.suffix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "ends_with",
      suffix: def.suffix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckOverwrite = /* @__PURE__ */ $constructor("$ZodCheckOverwrite", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    payload.value = def.tx(payload.value);
  };
});

// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/doc.js
class Doc {
  constructor(args = [], closed = {}) {
    this.content = [];
    this.indent = 0;
    this.args = args;
    this.closed = closed;
  }
  indented(fn) {
    this.indent += 1;
    try {
      fn(this);
    } finally {
      this.indent -= 1;
    }
  }
  write(arg) {
    if (typeof arg === "function") {
      arg(this, { execution: "sync" });
      arg(this, { execution: "async" });
      return;
    }
    const content = arg;
    const lines = content.split(`
`).filter((x) => x);
    const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
    const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
    for (const line of dedented) {
      this.content.push(line);
    }
  }
  compile() {
    const F = Function;
    const content = this?.content ?? [``];
    const factory = new F(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {
${content.join(`
`)}
};`);
    return factory(...Object.values(this.closed));
  }
}

// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/versions.js
var version = {
  major: 4,
  minor: 6,
  patch: 7
};

// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/schemas.js
var $ZodType = /* @__PURE__ */ $constructor("$ZodType", (inst, def) => {
  var _a;
  inst ?? (inst = {});
  inst._zod.def = def;
  inst._zod.bag = inst._zod.bag || {};
  inst._zod.version = version;
  const defChecks = inst._zod.def.checks;
  const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
  for (const ch of checks) {
    for (const fn of ch._zod.onattach) {
      fn(inst);
    }
  }
  if (checks.length === 0) {
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred?.push(() => {
      inst._zod.run = inst._zod.parse;
    });
  } else {
    const runChecks = (payload, checks, ctx) => {
      if (payload.memo)
        return payload;
      let isAborted = aborted(payload);
      let asyncResult;
      for (const ch of checks) {
        if (ch._zod.def.when) {
          if (explicitlyAborted(payload))
            continue;
          const shouldRun = ch._zod.def.when(payload);
          if (!shouldRun)
            continue;
        } else if (isAborted) {
          continue;
        }
        const currLen = payload.issues.length;
        const _ = ch._zod.check(payload);
        if (_ instanceof Promise && ctx?.async === false) {
          throw new $ZodAsyncError;
        }
        if (asyncResult || _ instanceof Promise) {
          asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
            await _;
            const nextLen = payload.issues.length;
            if (nextLen === currLen)
              return;
            attachSchema(payload.issues, currLen, inst);
            if (!isAborted)
              isAborted = aborted(payload, currLen);
          });
        } else {
          const nextLen = payload.issues.length;
          if (nextLen === currLen)
            continue;
          attachSchema(payload.issues, currLen, inst);
          if (!isAborted)
            isAborted = aborted(payload, currLen);
        }
      }
      if (asyncResult) {
        return asyncResult.then(() => {
          return payload;
        });
      }
      return payload;
    };
    const handleCanaryResult = (canary, payload, ctx) => {
      if (aborted(canary)) {
        canary.aborted = true;
        return canary;
      }
      const checkResult = runChecks(payload, checks, ctx);
      if (checkResult instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
      }
      return inst._zod.parse(checkResult, ctx);
    };
    inst._zod.run = (payload, ctx) => {
      if (ctx.skipChecks) {
        return inst._zod.parse(payload, ctx);
      }
      if (ctx.direction === "backward") {
        const canary = inst._zod.parse({ value: payload.value, issues: [] }, { ...ctx, skipChecks: true });
        if (canary instanceof Promise) {
          return canary.then((canary) => {
            return handleCanaryResult(canary, payload, ctx);
          });
        }
        return handleCanaryResult(canary, payload, ctx);
      }
      const result = inst._zod.parse(payload, ctx);
      if (result instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return result.then((result) => runChecks(result, checks, ctx));
      }
      return runChecks(result, checks, ctx);
    };
  }
}, {
  get "~standard"() {
    return hide(this, "~standard", standardProps(this));
  },
  set "~standard"(value) {
    own(this, "~standard", value);
  }
});
var toStandardResult = (r, ctx) => r.issues.length ? { issues: r.issues.map((iss) => finalizeIssue(iss, ctx, config())) } : { value: r.value };
async function validateAsync2(inst, value) {
  const ctx = { async: true };
  return toStandardResult(await inst._zod.run({ value, issues: [] }, ctx), ctx);
}
function standardProps(inst) {
  return {
    validate: (value) => {
      const ctx = { async: false };
      try {
        const r = inst._zod.run({ value, issues: [] }, ctx);
        if (!(r instanceof Promise))
          return toStandardResult(r, ctx);
      } catch (_) {}
      return validateAsync2(inst, value);
    },
    vendor: "zod",
    version: 1
  };
}
var $ZodString = /* @__PURE__ */ $constructor("$ZodString", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = def.pattern ?? anyString;
  inst._zod.parse = (payload, _) => {
    if (def.coerce)
      try {
        payload.value = String(payload.value);
      } catch (_) {}
    if (typeof payload.value === "string")
      return payload;
    payload.issues.push({
      expected: "string",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
var $ZodStringFormat = /* @__PURE__ */ $constructor("$ZodStringFormat", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  $ZodString.init(inst, def);
});
var $ZodGUID = /* @__PURE__ */ $constructor("$ZodGUID", (inst, def) => {
  def.pattern ?? (def.pattern = guid);
  $ZodStringFormat.init(inst, def);
});
var $ZodUUID = /* @__PURE__ */ $constructor("$ZodUUID", (inst, def) => {
  if (def.version) {
    const versionMap = {
      v1: 1,
      v2: 2,
      v3: 3,
      v4: 4,
      v5: 5,
      v6: 6,
      v7: 7,
      v8: 8
    };
    const v = versionMap[def.version];
    if (v === undefined)
      throw new Error(`Invalid UUID version: "${def.version}"`);
    def.pattern ?? (def.pattern = uuid(v));
  } else
    def.pattern ?? (def.pattern = uuid());
  $ZodStringFormat.init(inst, def);
});
var $ZodEmail = /* @__PURE__ */ $constructor("$ZodEmail", (inst, def) => {
  def.pattern ?? (def.pattern = email);
  $ZodStringFormat.init(inst, def);
});
var URL_BAD_FORMAT = 1;
var URL_UNPARSEABLE = 2;
function canParseURL(input) {
  try {
    if (typeof URL !== "undefined" && typeof URL.canParse === "function")
      return URL.canParse(input);
    new URL(input);
    return true;
  } catch {
    return false;
  }
}
function validateURL(trimmed, def) {
  if (!("normalize" in def) && !("hostname" in def) && !("protocol" in def)) {
    return canParseURL(trimmed) || URL_UNPARSEABLE;
  }
  return parseURLObject(trimmed, def);
}
function parseURLObject(trimmed, def) {
  if (!def.normalize && def.protocol?.source === httpProtocol.source && !/^https?:\/\//i.test(trimmed)) {
    return URL_BAD_FORMAT;
  }
  try {
    if (typeof URL !== "undefined") {
      const URLStatic = URL;
      if (typeof URLStatic.parse === "function")
        return URLStatic.parse(trimmed) ?? URL_UNPARSEABLE;
    }
    return new URL(trimmed);
  } catch {
    return URL_UNPARSEABLE;
  }
}
var asciiTabOrNewline = /[\t\n\r]/g;
function stripTabAndNewline(value) {
  return value.replace(asciiTabOrNewline, "");
}
function urlHostnameOk(url, hostname) {
  hostname.lastIndex = 0;
  return hostname.test(url.hostname);
}
function urlProtocolOk(url, protocol) {
  protocol.lastIndex = 0;
  return protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol);
}
var $ZodURL = /* @__PURE__ */ $constructor("$ZodURL", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    try {
      const trimmed = payload.value.trim();
      const url = validateURL(trimmed, def);
      if (url === URL_BAD_FORMAT) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid URL format",
          input: payload.value,
          inst,
          continue: !def.abort
        });
        return;
      }
      if (url === URL_UNPARSEABLE) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          input: payload.value,
          inst,
          continue: !def.abort
        });
        return;
      }
      if (url === true) {
        payload.value = stripTabAndNewline(trimmed);
        return;
      }
      if (def.hostname && !urlHostnameOk(url, def.hostname)) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid hostname",
          pattern: def.hostname.source,
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
      if (def.protocol && !urlProtocolOk(url, def.protocol)) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid protocol",
          pattern: def.protocol.source,
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
      payload.value = def.normalize ? url.href : stripTabAndNewline(trimmed);
      return;
    } catch (_) {
      payload.issues.push({
        code: "invalid_format",
        format: "url",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodEmoji = /* @__PURE__ */ $constructor("$ZodEmoji", (inst, def) => {
  def.pattern ?? (def.pattern = emoji());
  $ZodStringFormat.init(inst, def);
});
var $ZodNanoID = /* @__PURE__ */ $constructor("$ZodNanoID", (inst, def) => {
  if (def.length !== undefined && (!Number.isInteger(def.length) || def.length < 1))
    throw new Error(`Invalid nanoid length: ${def.length}`);
  def.pattern ?? (def.pattern = def.length === undefined ? nanoid : nanoidOfLength(def.length));
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID = /* @__PURE__ */ $constructor("$ZodCUID", (inst, def) => {
  def.pattern ?? (def.pattern = cuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID2 = /* @__PURE__ */ $constructor("$ZodCUID2", (inst, def) => {
  def.pattern ?? (def.pattern = cuid2);
  $ZodStringFormat.init(inst, def);
});
var $ZodULID = /* @__PURE__ */ $constructor("$ZodULID", (inst, def) => {
  def.pattern ?? (def.pattern = ulid);
  $ZodStringFormat.init(inst, def);
});
var $ZodXID = /* @__PURE__ */ $constructor("$ZodXID", (inst, def) => {
  def.pattern ?? (def.pattern = xid);
  $ZodStringFormat.init(inst, def);
});
var $ZodKSUID = /* @__PURE__ */ $constructor("$ZodKSUID", (inst, def) => {
  def.pattern ?? (def.pattern = ksuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodISODateTime = /* @__PURE__ */ $constructor("$ZodISODateTime", (inst, def) => {
  def.pattern ?? (def.pattern = datetime(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODate = /* @__PURE__ */ $constructor("$ZodISODate", (inst, def) => {
  def.pattern ?? (def.pattern = date);
  $ZodStringFormat.init(inst, def);
});
var $ZodISOTime = /* @__PURE__ */ $constructor("$ZodISOTime", (inst, def) => {
  def.pattern ?? (def.pattern = time(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODuration = /* @__PURE__ */ $constructor("$ZodISODuration", (inst, def) => {
  def.pattern ?? (def.pattern = duration);
  $ZodStringFormat.init(inst, def);
});
var $ZodIPv4 = /* @__PURE__ */ $constructor("$ZodIPv4", (inst, def) => {
  def.pattern ?? (def.pattern = ipv4);
  $ZodStringFormat.init(inst, def);
});
var ipv6Alphabet = /^[0-9a-fA-F:.]+$/;
function isValidIPv6(value) {
  if (!ipv6Alphabet.test(value))
    return false;
  return canParseURL(`http://[${value}]`);
}
var $ZodIPv6 = /* @__PURE__ */ $constructor("$ZodIPv6", (inst, def) => {
  def.pattern ?? (def.pattern = ipv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (!isValidIPv6(payload.value)) {
      payload.issues.push({
        code: "invalid_format",
        format: "ipv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCIDRv4 = /* @__PURE__ */ $constructor("$ZodCIDRv4", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv4);
  $ZodStringFormat.init(inst, def);
});
function isValidCIDRv6(value) {
  const parts = value.split("/");
  if (parts.length !== 2)
    return false;
  const [address, prefix] = parts;
  if (!prefix)
    return false;
  const prefixNum = Number(prefix);
  if (`${prefixNum}` !== prefix)
    return false;
  if (prefixNum < 0 || prefixNum > 128)
    return false;
  return isValidIPv6(address);
}
var $ZodCIDRv6 = /* @__PURE__ */ $constructor("$ZodCIDRv6", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (!isValidCIDRv6(payload.value)) {
      payload.issues.push({
        code: "invalid_format",
        format: "cidrv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
function isValidBase64(data) {
  if (data === "")
    return true;
  if (/\s/.test(data))
    return false;
  if (data.length % 4 !== 0)
    return false;
  try {
    atob(data);
    return true;
  } catch {
    return false;
  }
}
var base64Charset = /^[0-9a-zA-Z+/]*={0,2}$/;
var $ZodBase64 = /* @__PURE__ */ $constructor("$ZodBase64", (inst, def) => {
  def.pattern ?? (def.pattern = base64Charset);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidBase64(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var base64urlCharset = /^[A-Za-z0-9_-]*$/;
function isValidBase64URL(data) {
  if (!base64urlCharset.test(data))
    return false;
  const base64 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return isValidBase64(padded);
}
var $ZodBase64URL = /* @__PURE__ */ $constructor("$ZodBase64URL", (inst, def) => {
  def.pattern ?? (def.pattern = base64urlCharset);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidBase64URL(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64url",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodE164 = /* @__PURE__ */ $constructor("$ZodE164", (inst, def) => {
  def.pattern ?? (def.pattern = e164);
  $ZodStringFormat.init(inst, def);
});
function isValidJWT(token, algorithm = null) {
  try {
    const tokensParts = token.split(".");
    if (tokensParts.length !== 3)
      return false;
    const [header] = tokensParts;
    if (!header)
      return false;
    const parsedHeader = JSON.parse(atob(header));
    if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT")
      return false;
    if (!parsedHeader.alg)
      return false;
    if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm))
      return false;
    return true;
  } catch {
    return false;
  }
}
var $ZodJWT = /* @__PURE__ */ $constructor("$ZodJWT", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidJWT(payload.value, def.alg))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "jwt",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodNumber = /* @__PURE__ */ $constructor("$ZodNumber", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = number;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Number(payload.value);
      } catch (_) {}
    const input = payload.value;
    if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) {
      return payload;
    }
    const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : undefined : undefined;
    payload.issues.push({
      expected: "number",
      code: "invalid_type",
      input,
      inst,
      ...received ? { received } : {}
    });
    return payload;
  };
});
var $ZodNumberFormat = /* @__PURE__ */ $constructor("$ZodNumberFormat", (inst, def) => {
  $ZodCheckNumberFormat.init(inst, def);
  $ZodNumber.init(inst, def);
});
var $ZodBoolean = /* @__PURE__ */ $constructor("$ZodBoolean", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = boolean;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Boolean(payload.value);
      } catch (_) {}
    const input = payload.value;
    if (typeof input === "boolean")
      return payload;
    payload.issues.push({
      expected: "boolean",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodUnknown = /* @__PURE__ */ $constructor("$ZodUnknown", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload) => payload;
});
var $ZodNever = /* @__PURE__ */ $constructor("$ZodNever", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    payload.issues.push({
      expected: "never",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
function capSize(inst, size) {
  const caps = sizeCaps(inst._zod.def.checks);
  if (!caps.length)
    return;
  const cap = Math.min(...caps.map((c) => c[0]));
  const parse = inst._zod.parse;
  inst._zod.parse = (payload, ctx) => {
    const n = size(payload.value);
    if (n > cap && !ctx?.skipChecks && ctx?.direction !== "backward") {
      for (const [max, ch] of sizeCaps(inst._zod.def.checks)) {
        if (n > max && ch._zod.def.when(payload)) {
          const start = payload.issues.length;
          ch._zod.check(payload);
          payload.issues[start].continue = false;
          attachSchema(payload.issues, start, inst);
          return payload;
        }
      }
    }
    return parse(payload, ctx);
  };
}
var arraySize = (input) => Array.isArray(input) ? input.length : -1;
function handleArrayResult(result, final, index) {
  if (result.issues.length) {
    final.issues.push(...prefixIssues(index, result.issues));
  }
  final.value[index] = result.value;
}
var $ZodArray = /* @__PURE__ */ $constructor("$ZodArray", (inst, def) => {
  $ZodType.init(inst, def);
  const memo = globalConfig.memoizer;
  memo?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!Array.isArray(input)) {
      payload.issues.push({
        expected: "array",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = memo ? memo.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
    const proms = [];
    const abortEarly = ctx?.abortEarly;
    for (let i = 0;i < input.length; i++) {
      const item = input[i];
      const result = def.element._zod.run({
        value: item,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        proms.push(result.then((result) => handleArrayResult(result, payload, i)));
      } else {
        handleArrayResult(result, payload, i);
        if (abortEarly && result.issues.length !== 0 && aborted(result))
          break;
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
  capSize(inst, arraySize);
});
function handlePropertyResult(result, final, key, input, optin, optout) {
  const isPresent = key in input;
  const isOptionalOut = optout === "optional";
  if (!isPresent && isOptionalOut && optin === "optional") {
    return;
  }
  if (result.issues.length) {
    if (optin !== undefined && isOptionalOut && !isPresent) {
      return;
    }
    final.issues.push(...prefixIssues(key, result.issues));
  }
  if (!isPresent && optin === undefined) {
    if (!result.issues.length) {
      final.issues.push({
        code: "invalid_type",
        expected: "nonoptional",
        input: undefined,
        path: [key]
      });
    }
    return;
  }
  if (result.value === undefined) {
    if (isPresent || optin === "defaulted" && !isOptionalOut) {
      final.value[key] = undefined;
    }
  } else {
    final.value[key] = result.value;
  }
}
var NO_SYMBOL_KEYS = [];
function normalizeDef(def) {
  const keys = Object.keys(def.shape);
  const ownSymbols = Object.getOwnPropertySymbols(def.shape);
  const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
  const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
  for (const k of allKeys) {
    if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) {
      throw new Error(`Invalid element at key "${String(k)}": expected a Zod schema`);
    }
  }
  const okeys = optionalKeys(def.shape);
  return {
    ...def,
    allKeys,
    symbolKeys,
    keySet: new Set(keys),
    numKeys: keys.length,
    optionalKeys: new Set(okeys)
  };
}
function handleCatchall(proms, input, payload, ctx, def, inst, abortEarly) {
  const unrecognized = [];
  const keySet = def.keySet;
  const _catchall = def.catchall._zod;
  const t = _catchall.def.type;
  const optin = _catchall.optin;
  const optout = _catchall.optout;
  let seen = 0;
  for (const key in input) {
    if (abortEarly && payload.issues.length !== seen) {
      if (aborted(payload, seen))
        break;
      seen = payload.issues.length;
    }
    if (keySet.has(key))
      continue;
    if (key === "__proto__") {
      if (t === "never")
        unrecognized.push(key);
      continue;
    }
    if (t === "never") {
      unrecognized.push(key);
      continue;
    }
    const r = _catchall.run({ value: input[key], issues: [] }, ctx);
    if (r instanceof Promise) {
      proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
    } else {
      handlePropertyResult(r, payload, key, input, optin, optout);
    }
  }
  if (unrecognized.length) {
    payload.issues.push({
      code: "unrecognized_keys",
      keys: unrecognized,
      input,
      inst,
      continue: true
    });
  }
  if (!proms.length)
    return payload;
  return Promise.all(proms).then(() => {
    return payload;
  });
}
var $ZodObject = /* @__PURE__ */ $constructor("$ZodObject", (inst, def) => {
  $ZodType.init(inst, def);
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  const sh = desc?.get ? desc.get.raw : def.shape ?? {};
  if (sh) {
    const get = () => {
      const newSh = { ...sh };
      Object.defineProperty(def, "shape", { value: newSh });
      get.raw = newSh;
      return newSh;
    };
    get.raw = sh;
    Object.defineProperty(def, "shape", { get });
  }
  const _normalized = cached(() => normalizeDef(def));
  defineLazyInternal(inst, "propValues", (zod) => {
    const shape = zod.def.shape;
    const propValues = {};
    for (const key in shape) {
      const field = shape[key]._zod;
      if (field.values) {
        if (!Object.prototype.hasOwnProperty.call(propValues, key)) {
          assignProp(propValues, key, new Set);
        }
        for (const v of field.values)
          propValues[key].add(v);
        if (field.optin !== undefined)
          propValues[key].add(undefined);
      }
    }
    return propValues;
  });
  const isObject2 = isObject;
  const catchall = def.catchall;
  let value;
  const memo = globalConfig.memoizer;
  memo?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
    const proms = [];
    const shape = value.shape;
    const abortEarly = ctx?.abortEarly;
    let seen = payload.issues.length;
    for (const key of value.allKeys) {
      if (abortEarly && payload.issues.length !== seen) {
        if (aborted(payload, seen))
          break;
        seen = payload.issues.length;
      }
      if (key === "__proto__")
        continue;
      const el = shape[key];
      const optin = el._zod.optin;
      const optout = el._zod.optout;
      const r = el._zod.run({ value: input[key], issues: [] }, ctx);
      if (r instanceof Promise) {
        proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
      } else {
        handlePropertyResult(r, payload, key, input, optin, optout);
      }
    }
    if (!catchall) {
      return proms.length ? Promise.all(proms).then(() => payload) : payload;
    }
    return handleCatchall(proms, input, payload, ctx, _normalized.value, inst, abortEarly === true);
  };
});
var $ZodObjectJIT = /* @__PURE__ */ $constructor("$ZodObjectJIT", (inst, def) => {
  $ZodObject.init(inst, def);
  const superParse = inst._zod.parse;
  const _normalized = cached(() => normalizeDef(def));
  const memo = globalConfig.memoizer;
  const generateFastpass = (shape) => {
    const normalized = _normalized.value;
    const syms = normalized.symbolKeys;
    const doc = new Doc(["payload", "ctx"], { shape, inst, memo, syms });
    const parseStr = (k) => `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
    const prefixStr = (id, k) => `
          let ${id}_ab = false;
          for (let i = 0; i < ${id}.issues.length; i++) {
            const iss = ${id}.issues[i];
            iss.path = iss.path ? [${k}, ...iss.path] : [${k}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${id}_ab = true;
          }
          if (${id}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
    doc.write(`const input = payload.value;`);
    const ids = Object.create(null);
    let counter = 0;
    for (const key of normalized.allKeys) {
      ids[key] = `key_${counter++}`;
    }
    doc.write(memo ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`);
    for (const key of normalized.allKeys) {
      if (key === "__proto__")
        continue;
      const id = ids[key];
      const k = typeof key === "symbol" ? `syms[${syms.indexOf(key)}]` : esc(key);
      const isPresent = `${k} in input`;
      const schema = shape[key];
      const optin = schema?._zod?.optin;
      const isOptionalIn = optin !== undefined;
      const isOptionalOut = schema?._zod?.optout === "optional";
      doc.write(`const ${id} = ${parseStr(k)};`);
      if (isOptionalIn && isOptionalOut) {
        const assign = optin === "optional" ? `${id}_present` : `${id}.value !== undefined || ${id}_present`;
        doc.write(`
        const ${id}_present = ${isPresent};
        if (!${id}.issues.length || ${id}_present) {
          if (${id}.issues.length) {${prefixStr(id, k)}
          }

          if (${assign}) {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
      } else if (!isOptionalIn) {
        doc.write(`
        const ${id}_present = ${isPresent};
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${id}_present) {
          newResult[${k}] = ${id}.value;
        }

      `);
      } else {
        doc.write(`
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
      `);
        if (optin === "defaulted") {
          doc.write(`newResult[${k}] = ${id}.value;`);
        } else {
          doc.write(`
        if (${id}.value !== undefined || ${isPresent}) {
          newResult[${k}] = ${id}.value;
        }
      `);
        }
      }
    }
    doc.write(`payload.value = newResult;`);
    doc.write(`return payload;`);
    return doc.compile();
  };
  let fastpass;
  const isObject2 = isObject;
  const jit = !globalConfig.jitless;
  const allowsEval2 = allowsEval;
  const fastEnabled = jit && allowsEval2.value;
  const catchall = def.catchall;
  let value;
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
      if (!fastpass)
        fastpass = generateFastpass(def.shape);
      payload = fastpass(payload, ctx);
      if (!catchall)
        return payload;
      return handleCatchall([], input, payload, ctx, value, inst, ctx?.abortEarly === true);
    }
    return superParse(payload, ctx);
  };
});
function handleUnionResults(results, final, inst, ctx) {
  for (const result of results) {
    if (result.issues.length === 0) {
      final.value = result.value;
      return final;
    }
  }
  const nonaborted = results.filter((r) => !aborted(r));
  if (nonaborted.length === 1) {
    final.value = nonaborted[0].value;
    return nonaborted[0];
  }
  final.issues.push({
    code: "invalid_union",
    input: final.value,
    inst,
    errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  });
  return final;
}
var $ZodUnion = /* @__PURE__ */ $constructor("$ZodUnion", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o) => o._zod.optin !== undefined) ? "optional" : undefined);
  defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o) => o._zod.optout === "optional") ? "optional" : undefined);
  defineLazyInternal(inst, "values", (zod) => {
    if (zod.def.options.every((o) => o._zod.values)) {
      return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
    }
    return;
  });
  defineLazyInternal(inst, "pattern", (zod) => {
    if (zod.def.options.every((o) => o._zod.pattern)) {
      const patterns = zod.def.options.map((o) => o._zod.pattern);
      return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
    }
    return;
  });
  const first = def.options.length === 1 ? def.options[0]._zod.run : null;
  inst._zod.parse = (payload, ctx) => {
    if (first) {
      return first(payload, ctx);
    }
    let async = false;
    const results = [];
    for (const option of def.options) {
      const result = option._zod.run({
        value: payload.value,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        results.push(result);
        async = true;
      } else {
        if (result.issues.length === 0)
          return result;
        results.push(result);
      }
    }
    if (!async)
      return handleUnionResults(results, payload, inst, ctx);
    return Promise.all(results).then((results) => {
      return handleUnionResults(results, payload, inst, ctx);
    });
  };
});
var $ZodIntersection = /* @__PURE__ */ $constructor("$ZodIntersection", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    const left = def.left._zod.run({ value: input, issues: [] }, ctx);
    const right = def.right._zod.run({ value: input, issues: [] }, ctx);
    const async = left instanceof Promise || right instanceof Promise;
    if (async) {
      return Promise.all([left, right]).then(([left, right]) => {
        return handleIntersectionResults(payload, left, right);
      });
    }
    return handleIntersectionResults(payload, left, right);
  };
});
function mergeValues(a, b) {
  if (a === b) {
    return { valid: true, data: a };
  }
  if (a instanceof Date && b instanceof Date && +a === +b) {
    return { valid: true, data: a };
  }
  if (isPlainObject2(a) && isPlainObject2(b)) {
    const bKeys = Object.keys(b);
    const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    if (Object.prototype.hasOwnProperty.call(newObj, "__proto__"))
      delete newObj.__proto__;
    for (const key of sharedKeys) {
      if (key === "__proto__")
        continue;
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
        };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return { valid: false, mergeErrorPath: [] };
    }
    const newArray = [];
    for (let index = 0;index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
        };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  }
  return { valid: false, mergeErrorPath: [] };
}
function handleIntersectionResults(result, left, right) {
  const unrecKeys = new Map;
  let unrecIssue;
  const keyIssues = new Map;
  const collect = (iss, side) => {
    let keys;
    if (iss.code === "unrecognized_keys" && !iss.path?.length) {
      unrecIssue ?? (unrecIssue = iss);
      keys = iss.keys;
    } else if (iss.code === "invalid_key" && iss.origin === "record" && iss.path?.length === 1) {
      const k = String(iss.path[0]);
      if (!keyIssues.has(k))
        keyIssues.set(k, iss);
      keys = [k];
    } else {
      return false;
    }
    for (const k of keys) {
      if (!unrecKeys.has(k))
        unrecKeys.set(k, {});
      unrecKeys.get(k)[side] = true;
    }
    return true;
  };
  for (const iss of left.issues) {
    if (!collect(iss, "l"))
      result.issues.push(iss);
  }
  for (const iss of right.issues) {
    if (!collect(iss, "r"))
      result.issues.push(iss);
  }
  const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
  if (bothKeys.length) {
    const aggregated = unrecIssue ? bothKeys.filter((k) => unrecIssue.keys.includes(k)) : [];
    if (aggregated.length)
      result.issues.push({ ...unrecIssue, keys: aggregated });
    for (const k of bothKeys) {
      if (!aggregated.includes(k) && keyIssues.has(k))
        result.issues.push(keyIssues.get(k));
    }
  }
  const merged = mergeValues(left.value, right.value);
  if (!merged.valid) {
    if (aborted(result))
      return result;
    throw new Error(`Unmergable intersection. Error path: ` + `${JSON.stringify(merged.mergeErrorPath)}`);
  }
  result.value = merged.data;
  return result;
}
var $ZodRecord = /* @__PURE__ */ $constructor("$ZodRecord", (inst, def) => {
  $ZodType.init(inst, def);
  const memo = globalConfig.memoizer;
  memo?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!isPlainObject2(input)) {
      payload.issues.push({
        expected: "record",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    const proms = [];
    const values = def.keyType._zod.values;
    if (values && !def.partial) {
      payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
      const recordKeys = new Set;
      for (const key of values) {
        if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
          recordKeys.add(typeof key === "number" ? key.toString() : key);
          if (key === "__proto__")
            continue;
          const keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
          if (keyResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (keyResult.issues.length) {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
            continue;
          }
          const outKey = keyResult.value;
          if (outKey === "__proto__")
            continue;
          const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
          if (result instanceof Promise) {
            proms.push(result.then((result) => {
              if (result.issues.length) {
                payload.issues.push(...prefixIssues(key, result.issues));
              }
              payload.value[outKey] = result.value;
            }));
          } else {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[outKey] = result.value;
          }
        }
      }
      let unrecognized;
      for (const key in input) {
        if (!recordKeys.has(key)) {
          if (def.mode === "loose") {
            if (key === "__proto__")
              continue;
            payload.value[key] = input[key];
          } else {
            unrecognized = unrecognized ?? [];
            unrecognized.push(key);
          }
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({
          code: "unrecognized_keys",
          input,
          inst,
          keys: unrecognized,
          continue: true
        });
      }
    } else {
      payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
      let unrecognized;
      for (const key of Reflect.ownKeys(input)) {
        if (key === "__proto__")
          continue;
        if (!Object.prototype.propertyIsEnumerable.call(input, key))
          continue;
        let keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
        if (keyResult instanceof Promise) {
          throw new Error("Async schemas not supported in object keys currently");
        }
        const checkNumericKey = typeof key === "string" && number.test(key) && keyResult.issues.length;
        if (checkNumericKey) {
          const retryResult = def.keyType._zod.run({ value: Number(key), issues: [] }, ctx);
          if (retryResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (retryResult.issues.length === 0) {
            keyResult = retryResult;
          }
        }
        if (keyResult.issues.length) {
          if (def.mode === "loose") {
            payload.value[key] = input[key];
          } else if (values) {
            unrecognized = unrecognized ?? [];
            unrecognized.push(key);
          } else {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
          }
          continue;
        }
        const outKey = keyResult.value;
        if (outKey === "__proto__")
          continue;
        const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
        if (result instanceof Promise) {
          proms.push(result.then((result) => {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[outKey] = result.value;
          }));
        } else {
          if (result.issues.length) {
            payload.issues.push(...prefixIssues(key, result.issues));
          }
          payload.value[outKey] = result.value;
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({
          code: "unrecognized_keys",
          input,
          inst,
          keys: unrecognized,
          continue: true
        });
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
});
var $ZodEnum = /* @__PURE__ */ $constructor("$ZodEnum", (inst, def) => {
  $ZodType.init(inst, def);
  const values = getEnumValues(def.entries);
  const valuesSet = new Set(values);
  inst._zod.values = valuesSet;
  defineLazyInternal(inst, "pattern", (zod) => {
    const patternValues = getEnumValues(zod.def.entries).filter((k) => propertyKeyTypes.has(typeof k));
    return new RegExp(patternValues.length ? `^(${patternValues.map((o) => escapeRegex(o.toString())).join("|")})$` : "^[^\\s\\S]$");
  });
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (valuesSet.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodTransform = /* @__PURE__ */ $constructor("$ZodTransform", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  globalConfig.memoizer?.guard(inst);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    const _out = def.transform(payload.value, payload);
    if (ctx.async) {
      const output = _out instanceof Promise ? _out : Promise.resolve(_out);
      return output.then((output) => {
        payload.value = output;
        return payload;
      });
    }
    if (_out instanceof Promise) {
      throw new $ZodAsyncError;
    }
    payload.value = _out;
    return payload;
  };
});
function handleOptionalResult(payload, result) {
  payload.value = result.issues.length ? undefined : result.value;
  return payload;
}
var $ZodOptional = /* @__PURE__ */ $constructor("$ZodOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
  inst._zod.optout = "optional";
  defineLazyInternal(inst, "values", (zod) => {
    const values = zod.def.innerType._zod.values;
    return values ? new Set([...values, undefined]) : undefined;
  });
  defineLazyInternal(inst, "pattern", (zod) => {
    const pattern = zod.def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === undefined) {
      if (def.innerType._zod.optin !== "defaulted")
        return payload;
      const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
      if (result instanceof Promise)
        return result.then((result) => handleOptionalResult(payload, result));
      return handleOptionalResult(payload, result);
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodExactOptional = /* @__PURE__ */ $constructor("$ZodExactOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  defineLazyInternal(inst, "pattern", (zod) => zod.def.innerType._zod.pattern);
  inst._zod.parse = (payload, ctx) => {
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNullable = /* @__PURE__ */ $constructor("$ZodNullable", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
  defineLazyInternal(inst, "pattern", (zod) => {
    const pattern = zod.def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : undefined;
  });
  defineLazyInternal(inst, "values", (zod) => {
    return zod.def.innerType._zod.values ? new Set([...zod.def.innerType._zod.values, null]) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === null)
      return payload;
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodDefault = /* @__PURE__ */ $constructor("$ZodDefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "defaulted";
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
      return payload;
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleDefaultResult(result, def));
    }
    return handleDefaultResult(result, def);
  };
});
function handleDefaultResult(payload, def) {
  if (payload.value === undefined) {
    payload.value = def.defaultValue;
  }
  return payload;
}
var $ZodPrefault = /* @__PURE__ */ $constructor("$ZodPrefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "defaulted";
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNonOptional = /* @__PURE__ */ $constructor("$ZodNonOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => {
    const v = zod.def.innerType._zod.values;
    return v ? new Set([...v].filter((x) => x !== undefined)) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleNonOptionalResult(result, inst));
    }
    return handleNonOptionalResult(result, inst);
  };
});
function handleNonOptionalResult(payload, inst) {
  if (!payload.issues.length && payload.value === undefined) {
    payload.issues.push({
      code: "invalid_type",
      expected: "nonoptional",
      input: payload.value,
      inst
    });
  }
  return payload;
}
function handleCatchResult(payload, result, def, ctx) {
  if (!result.issues.length) {
    payload.value = result.value;
    if (result.memo)
      payload.memo = true;
    return payload;
  }
  payload.value = def.catchValue({
    ...result,
    value: payload.value,
    error: {
      issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
    },
    input: payload.value
  });
  return payload;
}
var $ZodCatch = /* @__PURE__ */ $constructor("$ZodCatch", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleCatchResult(payload, result, def, ctx));
    }
    return handleCatchResult(payload, result, def, ctx);
  };
});
var $ZodPipe = /* @__PURE__ */ $constructor("$ZodPipe", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      const right = def.out._zod.run(payload, ctx);
      if (right instanceof Promise) {
        return right.then((right) => handlePipeResult(right, def.in, ctx));
      }
      return handlePipeResult(right, def.in, ctx);
    }
    const left = def.in._zod.run(payload, ctx);
    if (left instanceof Promise) {
      return left.then((left) => handlePipeResult(left, def.out, ctx));
    }
    return handlePipeResult(left, def.out, ctx);
  };
});
function handlePipeResult(left, next, ctx) {
  if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
    left.aborted = true;
    return left;
  }
  return next._zod.run({ value: left.value, issues: left.issues }, ctx);
}
var $ZodReadonly = /* @__PURE__ */ $constructor("$ZodReadonly", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.innerType._zod.propValues);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType?._zod?.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType?._zod?.optout);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then(handleReadonlyResult);
    }
    return handleReadonlyResult(result);
  };
});
function handleReadonlyResult(payload) {
  if (!payload.memo)
    payload.value = Object.freeze(payload.value);
  return payload;
}
var $ZodCustom = /* @__PURE__ */ $constructor("$ZodCustom", (inst, def) => {
  $ZodCheck.init(inst, def);
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _) => {
    return payload;
  };
  inst._zod.check = (payload) => {
    const input = payload.value;
    const r = def.fn(input);
    if (r instanceof Promise) {
      return r.then((r) => handleRefineResult(r, payload, input, inst));
    }
    handleRefineResult(r, payload, input, inst);
    return;
  };
});
function handleRefineResult(result, payload, input, inst) {
  if (!result) {
    const _iss = {
      code: "custom",
      input,
      inst,
      path: [...inst._zod.def.path ?? []],
      continue: !inst._zod.def.abort
    };
    if (inst._zod.def.params)
      _iss.params = inst._zod.def.params;
    payload.issues.push(issue(_iss));
  }
}
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/memoizer.js
class $ZodCyclicError extends Error {
  constructor() {
    super(`Cannot parse a reference cycle that closes through a transform`);
    this.name = "ZodCyclicError";
  }
}
var STATE = "~memo";
var NO_ISSUES = [];
function isRef(value) {
  return value !== null && typeof value === "object";
}
function cloneIssues(issues) {
  return issues.map((iss) => iss.path ? { ...iss, path: iss.path.slice() } : { ...iss });
}
var recursive = /* @__PURE__ */ new WeakMap;
var NONE = 0;
var ASSUMED = 1;
var PROVEN = 2;
function isRecursive(inst, stack, resolve) {
  const cached = recursive.get(inst);
  if (cached !== undefined)
    return cached ? PROVEN : NONE;
  if (stack.has(inst))
    return PROVEN;
  stack.add(inst);
  let result = NONE;
  const check = (child) => {
    if (result !== PROVEN && child?._zod) {
      const answer = isRecursive(child, stack, resolve);
      if (answer > result)
        result = answer;
    }
  };
  const shape = (sh, spread) => {
    let answer = NONE;
    for (const key of Reflect.ownKeys(sh)) {
      const desc = Object.getOwnPropertyDescriptor(sh, key);
      if (spread && !desc.enumerable)
        continue;
      const child = desc.get ? ASSUMED : desc.value?._zod ? isRecursive(desc.value, stack, resolve) : NONE;
      if (child > answer)
        answer = child;
    }
    return answer;
  };
  const merge = (answer) => {
    if (answer > result)
      result = answer;
  };
  const def = inst._zod.def;
  const kind = def.type;
  switch (kind) {
    case "object": {
      const raw = rawShape(def);
      merge(raw ? shape(raw, true) : ASSUMED);
      check(def.catchall);
      break;
    }
    case "array":
      check(def.element);
      break;
    case "tuple":
      for (const el of def.items)
        check(el);
      check(def.rest);
      break;
    case "record":
    case "map":
      check(def.keyType);
      check(def.valueType);
      break;
    case "set":
      check(def.valueType);
      break;
    case "union":
      for (const el of def.options)
        check(el);
      break;
    case "intersection":
      check(def.left);
      check(def.right);
      break;
    case "optional":
    case "nullable":
    case "default":
    case "prefault":
    case "catch":
    case "readonly":
    case "nonoptional":
    case "promise":
    case "success":
      check(def.innerType);
      break;
    case "pipe":
      check(def.in);
      check(def.out);
      break;
    case "function":
      check(def.input);
      check(def.output);
      break;
    case "lazy": {
      const inner = def._cachedInner ?? (resolve ? inst._zod.innerType : undefined);
      merge(inner ? isRecursive(inner, stack, false) : ASSUMED);
      break;
    }
    case "template_literal":
    case "string":
    case "number":
    case "int":
    case "boolean":
    case "bigint":
    case "symbol":
    case "undefined":
    case "null":
    case "void":
    case "never":
    case "any":
    case "unknown":
    case "date":
    case "nan":
    case "enum":
    case "literal":
    case "file":
    case "transform":
    case "custom":
      break;
    default: {
      for (const key in def) {
        const desc = Object.getOwnPropertyDescriptor(def, key);
        if (!desc || desc.get)
          continue;
        const value = desc.value;
        if (!value || typeof value !== "object")
          continue;
        if (value._zod)
          check(value);
        else if (Array.isArray(value))
          for (const el of value)
            check(el);
      }
    }
  }
  stack.delete(inst);
  return settle(inst, result);
}
function settle(inst, answer) {
  if (answer !== ASSUMED)
    recursive.set(inst, answer === PROVEN);
  return answer;
}
function bucketFor(state, inst) {
  let bucket = state.buckets.get(inst);
  if (!bucket) {
    bucket = new WeakMap;
    state.buckets.set(inst, bucket);
  }
  return bucket;
}
var handoff;
var open = [];
var memo = {
  alloc(_inst, payload, empty) {
    const bucket = handoff;
    if (!bucket)
      return empty;
    handoff = undefined;
    const entry = { value: empty, issues: null };
    bucket.set(payload.value, entry);
    open.push(entry);
    return empty;
  },
  guard(inst) {
    var _a;
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred.push(() => {
      const base = inst._zod.parse;
      const wrapped = (payload, ctx) => {
        if (ctx.direction !== "backward" && isBackEdge(ctx, payload.value))
          throw new $ZodCyclicError;
        return base(payload, ctx);
      };
      inst._zod.parse = wrapped;
      if (inst._zod.run === base)
        inst._zod.run = wrapped;
    });
  },
  attach(inst) {
    var _a;
    let isRecursiveInst;
    let rechecked = false;
    let lastCtx;
    let lastBucket;
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred.push(() => {
      const base = inst._zod.parse;
      const wrapped = (payload, ctx) => {
        if (isRecursiveInst === undefined) {
          const walked = isRecursive(inst, new Set, false);
          if (walked === NONE) {
            inst._zod.parse = base;
            if (inst._zod.run === wrapped)
              inst._zod.run = base;
            return base(payload, ctx);
          }
          if (walked === PROVEN || rechecked)
            isRecursiveInst = true;
          else
            rechecked = true;
        }
        const input = payload.value;
        if (!isRef(input))
          return base(payload, ctx);
        let state = ctx[STATE];
        if (!state) {
          state = { buckets: new WeakMap, backEdges: undefined };
          ctx[STATE] = state;
        }
        let bucket;
        if (lastCtx === ctx) {
          bucket = lastBucket;
        } else {
          bucket = bucketFor(state, inst);
          lastCtx = ctx;
          lastBucket = bucket;
        }
        const hit = bucket.get(input);
        if (hit) {
          payload.value = hit.value;
          if (hit.issues) {
            if (hit.issues.length)
              payload.issues.push(...cloneIssues(hit.issues));
          } else {
            payload.memo = true;
            state.backEdges ?? (state.backEdges = new WeakSet);
            state.backEdges.add(hit.value);
          }
          return payload;
        }
        handoff = bucket;
        const depth = open.length;
        const result = base(payload, ctx);
        handoff = undefined;
        const entry = open.length > depth ? open.pop() : undefined;
        if (result instanceof Promise) {
          return result.then((r) => {
            if (entry)
              entry.issues = r.issues.length ? cloneIssues(r.issues) : NO_ISSUES;
            return r;
          });
        }
        if (entry)
          entry.issues = result.issues.length ? cloneIssues(result.issues) : NO_ISSUES;
        return result;
      };
      inst._zod.parse = wrapped;
      if (inst._zod.run === base)
        inst._zod.run = wrapped;
    });
  }
};
function memoizer() {
  return memo;
}
function isBackEdge(ctx, value) {
  const backEdges = ctx[STATE]?.backEdges;
  return backEdges !== undefined && isRef(value) && backEdges.has(value);
}
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/locales/en.js
var error = () => {
  const Sizable = {
    string: { unit: "characters", verb: "to have" },
    file: { unit: "bytes", verb: "to have" },
    array: { unit: "items", verb: "to have" },
    set: { unit: "items", verb: "to have" },
    map: { unit: "entries", verb: "to have" }
  };
  function getSizing(origin) {
    return Sizable[origin] ?? null;
  }
  const FormatDictionary = {
    regex: "input",
    email: "email address",
    url: "URL",
    emoji: "emoji",
    uuid: "UUID",
    uuidv4: "UUIDv4",
    uuidv6: "UUIDv6",
    nanoid: "nanoid",
    guid: "GUID",
    cuid: "cuid",
    cuid2: "cuid2",
    ulid: "ULID",
    xid: "XID",
    ksuid: "KSUID",
    datetime: "ISO datetime",
    date: "ISO date",
    time: "ISO time",
    duration: "ISO duration",
    ipv4: "IPv4 address",
    ipv6: "IPv6 address",
    mac: "MAC address",
    cidrv4: "IPv4 range",
    cidrv6: "IPv6 range",
    base64: "base64-encoded string",
    base64url: "base64url-encoded string",
    json_string: "JSON string",
    e164: "E.164 number",
    currency_code: "currency code",
    credit_card: "credit card number",
    iban: "IBAN",
    jwt: "JWT",
    template_literal: "input"
  };
  const TypeDictionary = {
    nan: "NaN"
  };
  function getTypeName(type, input) {
    if (type === "number" && typeof input === "number" && !Number.isFinite(input)) {
      return String(input);
    }
    return TypeDictionary[type] ?? type;
  }
  return (issue) => {
    switch (issue.code) {
      case "invalid_type": {
        const expected = getTypeName(issue.expected);
        const receivedType = parsedType(issue.input);
        const received = getTypeName(receivedType, issue.input);
        return `Invalid input: expected ${expected}, received ${received}`;
      }
      case "invalid_value":
        if (issue.values.length === 1)
          return `Invalid input: expected ${stringifyPrimitive(issue.values[0])}`;
        return `Invalid option: expected one of ${joinValues(issue.values, "|")}`;
      case "too_big": {
        const adj = issue.exact ? "exactly " : issue.inclusive ? "<=" : "<";
        const sizing = getSizing(issue.origin);
        if (sizing)
          return `Too big: expected ${issue.origin ?? "value"} to have ${adj}${issue.maximum.toString()} ${sizing.unit ?? "elements"}`;
        return `Too big: expected ${issue.origin ?? "value"} to be ${adj}${issue.maximum.toString()}`;
      }
      case "too_small": {
        const adj = issue.exact ? "exactly " : issue.inclusive ? ">=" : ">";
        const sizing = getSizing(issue.origin);
        if (sizing) {
          return `Too small: expected ${issue.origin} to have ${adj}${issue.minimum.toString()} ${sizing.unit}`;
        }
        return `Too small: expected ${issue.origin} to be ${adj}${issue.minimum.toString()}`;
      }
      case "invalid_format": {
        const _issue = issue;
        if (_issue.format === "starts_with") {
          return `Invalid string: must start with "${_issue.prefix}"`;
        }
        if (_issue.format === "ends_with")
          return `Invalid string: must end with "${_issue.suffix}"`;
        if (_issue.format === "includes")
          return `Invalid string: must include "${_issue.includes}"`;
        if (_issue.format === "regex")
          return `Invalid string: must match pattern ${_issue.pattern}`;
        return `Invalid ${FormatDictionary[_issue.format] ?? issue.format}`;
      }
      case "not_multiple_of":
        return `Invalid number: must be a multiple of ${issue.divisor}`;
      case "unrecognized_keys":
        return `Unrecognized key${issue.keys.length > 1 ? "s" : ""}: ${joinValues(issue.keys, ", ")}`;
      case "invalid_key":
        return `Invalid key in ${issue.origin}`;
      case "invalid_union":
        if (issue.options && Array.isArray(issue.options) && issue.options.length > 0) {
          const opts = issue.options.map((o) => `'${o}'`).join(" | ");
          return `Invalid discriminator value. Expected ${opts}`;
        }
        if (issue.inclusive === false) {
          return "Invalid input: more than one option matched";
        }
        return "Invalid input";
      case "invalid_element":
        return `Invalid value in ${issue.origin}`;
      default:
        return `Invalid input`;
    }
  };
};
function en_default() {
  return {
    localeError: error()
  };
}
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/registries.js
var _a2;
class $ZodRegistry {
  constructor() {
    this._map = new WeakMap;
    this._idmap = new Map;
  }
  add(schema, ..._meta) {
    const meta = _meta[0];
    this._map.set(schema, meta);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.set(meta.id, schema);
    }
    return this;
  }
  clear() {
    this._map = new WeakMap;
    this._idmap = new Map;
    return this;
  }
  remove(schema) {
    const meta = this._map.get(schema);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.delete(meta.id);
    }
    this._map.delete(schema);
    return this;
  }
  get(schema) {
    const p = schema._zod.parent;
    if (p) {
      const pm = { ...this.get(p) ?? {} };
      delete pm.id;
      const f = { ...pm, ...this._map.get(schema) };
      return Object.keys(f).length ? f : undefined;
    }
    return this._map.get(schema);
  }
  has(schema) {
    return this._map.has(schema);
  }
}
function registry() {
  return new $ZodRegistry;
}
(_a2 = globalThis).__zod_globalRegistry ?? (_a2.__zod_globalRegistry = registry());
var globalRegistry = globalThis.__zod_globalRegistry;
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/api.js
function snapshotChecks(def) {
  if (def.checks)
    def.checks = [...def.checks];
  return def;
}
// @__NO_SIDE_EFFECTS__
function _string(Class, params) {
  return new Class(snapshotChecks({ type: "string", ...normalizeParams(params) }));
}
// @__NO_SIDE_EFFECTS__
function _email(Class, params) {
  return new Class({
    type: "string",
    format: "email",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _guid(Class, params) {
  return new Class({
    type: "string",
    format: "guid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuid(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuidv4(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v4",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuidv6(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v6",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuidv7(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v7",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _url(Class, params) {
  return new Class({
    type: "string",
    format: "url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _emoji2(Class, params) {
  return new Class({
    type: "string",
    format: "emoji",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _nanoid(Class, params) {
  return new Class({
    type: "string",
    format: "nanoid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cuid(Class, params) {
  return new Class({
    type: "string",
    format: "cuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cuid2(Class, params) {
  return new Class({
    type: "string",
    format: "cuid2",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ulid(Class, params) {
  return new Class({
    type: "string",
    format: "ulid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _xid(Class, params) {
  return new Class({
    type: "string",
    format: "xid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ksuid(Class, params) {
  return new Class({
    type: "string",
    format: "ksuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ipv4(Class, params) {
  return new Class({
    type: "string",
    format: "ipv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ipv6(Class, params) {
  return new Class({
    type: "string",
    format: "ipv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cidrv4(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cidrv6(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _base64(Class, params) {
  return new Class({
    type: "string",
    format: "base64",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _base64url(Class, params) {
  return new Class({
    type: "string",
    format: "base64url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _e164(Class, params) {
  return new Class({
    type: "string",
    format: "e164",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _jwt(Class, params) {
  return new Class({
    type: "string",
    format: "jwt",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoDateTime(Class, params) {
  return new Class({
    type: "string",
    format: "datetime",
    check: "string_format",
    offset: false,
    local: false,
    precision: null,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoDate(Class, params) {
  return new Class({
    type: "string",
    format: "date",
    check: "string_format",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoTime(Class, params) {
  return new Class({
    type: "string",
    format: "time",
    check: "string_format",
    precision: null,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoDuration(Class, params) {
  return new Class({
    type: "string",
    format: "duration",
    check: "string_format",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _number(Class, params) {
  return new Class(snapshotChecks({ type: "number", checks: [], ...normalizeParams(params) }));
}
// @__NO_SIDE_EFFECTS__
function _int(Class, params) {
  return new Class({
    type: "number",
    check: "number_format",
    abort: false,
    format: "safeint",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _boolean(Class, params) {
  return new Class({
    type: "boolean",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _unknown(Class) {
  return new Class({
    type: "unknown"
  });
}
// @__NO_SIDE_EFFECTS__
function _never(Class, params) {
  return new Class({
    type: "never",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _lt(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
// @__NO_SIDE_EFFECTS__
function _lte(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
// @__NO_SIDE_EFFECTS__
function _gt(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
// @__NO_SIDE_EFFECTS__
function _gte(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
// @__NO_SIDE_EFFECTS__
function _multipleOf(value, params) {
  return new $ZodCheckMultipleOf({
    check: "multiple_of",
    ...normalizeParams(params),
    value
  });
}
// @__NO_SIDE_EFFECTS__
function _maxLength(maximum, params) {
  const ch = new $ZodCheckMaxLength({
    check: "max_length",
    ...normalizeParams(params),
    maximum
  });
  return ch;
}
// @__NO_SIDE_EFFECTS__
function _minLength(minimum, params) {
  return new $ZodCheckMinLength({
    check: "min_length",
    ...normalizeParams(params),
    minimum
  });
}
// @__NO_SIDE_EFFECTS__
function _length(length, params) {
  return new $ZodCheckLengthEquals({
    check: "length_equals",
    ...normalizeParams(params),
    length
  });
}
// @__NO_SIDE_EFFECTS__
function _regex(pattern, params) {
  return new $ZodCheckRegex({
    check: "string_format",
    format: "regex",
    ...normalizeParams(params),
    pattern
  });
}
// @__NO_SIDE_EFFECTS__
function _lowercase(params) {
  return new $ZodCheckLowerCase({
    check: "string_format",
    format: "lowercase",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uppercase(params) {
  return new $ZodCheckUpperCase({
    check: "string_format",
    format: "uppercase",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _includes(includes, params) {
  return new $ZodCheckIncludes({
    check: "string_format",
    format: "includes",
    ...normalizeParams(params),
    includes
  });
}
// @__NO_SIDE_EFFECTS__
function _startsWith(prefix, params) {
  return new $ZodCheckStartsWith({
    check: "string_format",
    format: "starts_with",
    ...normalizeParams(params),
    prefix
  });
}
// @__NO_SIDE_EFFECTS__
function _endsWith(suffix, params) {
  return new $ZodCheckEndsWith({
    check: "string_format",
    format: "ends_with",
    ...normalizeParams(params),
    suffix
  });
}
// @__NO_SIDE_EFFECTS__
function _overwrite(tx) {
  return new $ZodCheckOverwrite({
    check: "overwrite",
    tx
  });
}
// @__NO_SIDE_EFFECTS__
function _normalize(form) {
  return _overwrite((input) => input.normalize(form));
}
// @__NO_SIDE_EFFECTS__
function _trim() {
  return _overwrite((input) => input.trim());
}
// @__NO_SIDE_EFFECTS__
function _toLowerCase() {
  return _overwrite((input) => input.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function _toUpperCase() {
  return _overwrite((input) => input.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function _slugify() {
  return _overwrite((input) => slugify(input));
}
// @__NO_SIDE_EFFECTS__
function _array(Class, element, params) {
  return new Class({
    type: "array",
    element,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _refine(Class, fn, _params) {
  const schema = new Class({
    type: "custom",
    check: "custom",
    fn,
    ...normalizeParams(_params)
  });
  return schema;
}
// @__NO_SIDE_EFFECTS__
function _superRefine(fn, params) {
  const ch = _check((payload) => {
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, ch._zod.def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue))
          _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = ch);
        _issue.continue ?? (_issue.continue = !ch._zod.def.abort);
        payload.issues.push(issue(_issue));
      }
    };
    return fn(payload.value, payload);
  }, params);
  return ch;
}
// @__NO_SIDE_EFFECTS__
function _check(fn, params) {
  const ch = new $ZodCheck({
    check: "custom",
    ...normalizeParams(params)
  });
  ch._zod.check = fn;
  return ch;
}
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/to-json-schema.js
function assignProps(target, ...sources) {
  for (const source of sources) {
    for (const key of Reflect.ownKeys(source)) {
      if (Object.prototype.propertyIsEnumerable.call(source, key)) {
        assignProp(target, key, source[key]);
      }
    }
  }
  return target;
}
function initializeContext(params) {
  let target = params?.target ?? "draft-2020-12";
  if (target === "draft-4")
    target = "draft-04";
  if (target === "draft-7")
    target = "draft-07";
  return {
    processors: params.processors ?? {},
    metadataRegistry: params?.metadata ?? globalRegistry,
    target,
    unrepresentable: params?.unrepresentable ?? "throw",
    override: params?.override ?? (() => {}),
    io: params?.io ?? "output",
    counter: 0,
    seen: new Map,
    sharedDefsExtractedFor: undefined,
    sharedEmitDoneFor: undefined,
    cycles: params?.cycles ?? "ref",
    reused: params?.reused ?? "inline",
    intersections: [],
    deferred: [],
    external: params?.external ?? undefined
  };
}
function handleUnrepresentable(schema, ctx, json, params, message) {
  const result = typeof ctx.unrepresentable === "function" ? ctx.unrepresentable({ zodSchema: schema, path: params.path, message }) : ctx.unrepresentable;
  if (result === "any")
    return false;
  if (result === undefined || result === "throw")
    throw new Error(message);
  Object.assign(json, result);
  return true;
}
function processSchema(schema, ctx, _params = { path: [], schemaPath: [] }) {
  var _a;
  const def = schema._zod.def;
  const seen = ctx.seen.get(schema);
  if (seen) {
    seen.count++;
    const isCycle = _params.schemaPath.includes(schema);
    if (isCycle) {
      seen.cycle = _params.path;
    }
    return seen.schema;
  }
  const result = { schema: {}, count: 1, cycle: undefined, path: _params.path };
  ctx.seen.set(schema, result);
  ctx.sharedDefsExtractedFor = undefined;
  ctx.sharedEmitDoneFor = undefined;
  const overrideSchema = schema._zod.toJSONSchema?.();
  if (overrideSchema) {
    result.schema = overrideSchema;
  } else {
    const params = {
      ..._params,
      schemaPath: [..._params.schemaPath, schema],
      path: _params.path
    };
    if (schema._zod.processJSONSchema) {
      schema._zod.processJSONSchema(ctx, result.schema, params);
    } else {
      const _json = result.schema;
      const processor = ctx.processors[def.type];
      if (!processor) {
        throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
      }
      processor(schema, ctx, _json, params);
    }
    const parent = schema._zod.parent;
    if (parent) {
      if (!result.ref)
        result.ref = parent;
      processSchema(parent, ctx, params);
      ctx.seen.get(parent).isParent = true;
    }
  }
  const meta = ctx.metadataRegistry.get(schema);
  if (meta)
    assignProps(result.schema, meta);
  if (ctx.io === "input" && isTransforming(schema)) {
    delete result.schema.examples;
    delete result.schema.default;
  }
  if (ctx.io === "input" && "_prefault" in result.schema)
    (_a = result.schema).default ?? (_a.default = result.schema._prefault);
  delete result.schema._prefault;
  const _result = ctx.seen.get(schema);
  return _result.schema;
}
function encodeJSONPointerSegment(segment) {
  return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function extractDefs(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  if (ctx.external && ctx.sharedDefsExtractedFor === ctx.external)
    return;
  const idToSchema = new Map;
  for (const entry of ctx.seen.entries()) {
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      const existing = idToSchema.get(id);
      if (existing && existing !== entry[0]) {
        throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
      }
      idToSchema.set(id, entry[0]);
    }
  }
  const makeURI = (entry) => {
    const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
    if (ctx.external) {
      const externalId = ctx.external.registry.get(entry[0])?.id;
      const uriGenerator = ctx.external.uri ?? ((id) => id);
      if (externalId) {
        return { ref: uriGenerator(externalId) };
      }
      const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
      entry[1].defId = id;
      return { defId: id, ref: `${uriGenerator("__shared")}#/${defsSegment}/${encodeJSONPointerSegment(id)}` };
    }
    const uriPrefix = `#`;
    const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
    if (entry[1] === root && !entry[1].schema.id) {
      return { ref: uriPrefix };
    }
    const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
    return { defId, ref: defUriPrefix + encodeJSONPointerSegment(defId) };
  };
  const extractToDef = (entry) => {
    if (entry[1].schema.$ref) {
      return;
    }
    const seen = entry[1];
    const { ref, defId } = makeURI(entry);
    seen.def = { ...seen.schema };
    if (defId)
      seen.defId = defId;
    const schema = seen.schema;
    for (const key in schema) {
      delete schema[key];
    }
    schema.$ref = ref;
  };
  if (ctx.cycles === "throw") {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.cycle) {
        throw new Error("Cycle detected: " + `#/${seen.cycle?.join("/")}/<root>` + '\n\nSet the `cycles` parameter to `"ref"` to resolve cyclical schemas with defs.');
      }
    }
  }
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (schema === entry[0]) {
      extractToDef(entry);
      continue;
    }
    if (ctx.external) {
      const ext = ctx.external.registry.get(entry[0])?.id;
      if (schema !== entry[0] && ext) {
        extractToDef(entry);
        continue;
      }
    }
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      extractToDef(entry);
      continue;
    }
    if (seen.cycle) {
      extractToDef(entry);
      continue;
    }
    if (seen.count > 1) {
      if (ctx.reused === "ref") {
        extractToDef(entry);
      }
    }
  }
  if (ctx.external)
    ctx.sharedDefsExtractedFor = ctx.external;
}
function compactTypeUnion(schema) {
  const options = schema.anyOf;
  if (!Array.isArray(options) || options.length === 0 || schema.type !== undefined)
    return;
  const types = [];
  for (const option of options) {
    if (!option || typeof option !== "object")
      return;
    compactTypeUnion(option);
    const keys = Object.keys(option);
    if (keys.length !== 1 || keys[0] !== "type")
      return;
    const type = option.type;
    for (const member of Array.isArray(type) ? type : [type]) {
      if (typeof member !== "string")
        return;
      if (!types.includes(member))
        types.push(member);
    }
  }
  delete schema.anyOf;
  schema.type = types.length === 1 ? types[0] : types;
}
var FOLDABLE_KEYS = new Set(["type", "properties", "required", "additionalProperties"]);
var UNION_KEYS = ["oneOf", "anyOf"];
function undeclaredConstraint(member) {
  const extra = member.additionalProperties;
  if (extra === undefined || extra === false || typeof extra !== "object" || extra === null)
    return null;
  return Object.keys(extra).length ? extra : null;
}
function foldObjects(members) {
  const objects = [];
  for (const member of members) {
    if (typeof member !== "object" || member.type !== "object")
      return null;
    for (const key in member) {
      if (!FOLDABLE_KEYS.has(key))
        return null;
    }
    objects.push(member);
  }
  const properties = {};
  const required = new Set;
  for (const object of objects) {
    for (const key in object.properties) {
      if (Object.prototype.hasOwnProperty.call(properties, key))
        continue;
      const parts = [];
      for (const other of objects) {
        const part = other.properties?.[key] ?? undeclaredConstraint(other);
        if (part === null || part === undefined)
          continue;
        if (!parts.some((seen) => JSON.stringify(seen) === JSON.stringify(part)))
          parts.push(part);
      }
      const merged = parts.length === 1 ? parts[0] : foldObjects(parts) ?? { allOf: parts };
      assignProp(properties, key, merged);
    }
    for (const key of object.required ?? [])
      required.add(key);
  }
  const folded = { type: "object", properties };
  if (required.size)
    folded.required = [...required];
  if (objects.every((object) => object.additionalProperties === false)) {
    folded.additionalProperties = false;
  } else {
    const constraints = [];
    for (const object of objects) {
      const constraint = undeclaredConstraint(object);
      if (constraint && !constraints.some((seen) => JSON.stringify(seen) === JSON.stringify(constraint)))
        constraints.push(constraint);
    }
    if (constraints.length === 1)
      folded.additionalProperties = constraints[0];
    else if (constraints.length > 1)
      folded.additionalProperties = { allOf: constraints };
  }
  return folded;
}
function foldIntersection(json) {
  const allOf = json.allOf;
  if (!Array.isArray(allOf) || allOf.length < 2)
    return;
  for (const key of FOLDABLE_KEYS)
    if (key in json)
      return;
  const unions = allOf.filter((m) => UNION_KEYS.some((k) => Array.isArray(m[k])));
  let folded = null;
  if (!unions.length) {
    folded = foldObjects(allOf);
  } else {
    const union = unions[0];
    const keyword = UNION_KEYS.find((k) => Array.isArray(union[k]));
    if (Object.keys(union).length !== 1)
      return;
    const rest = allOf.filter((m) => m !== union);
    const branches = union[keyword].map((branch) => foldObjects([...rest, branch]));
    if (branches.some((b) => !b))
      return;
    folded = { [keyword]: branches };
  }
  if (!folded)
    return;
  delete json.allOf;
  assignProps(json, folded);
}
function finalize(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const flattenRef = (zodSchema) => {
    const seen = ctx.seen.get(zodSchema);
    if (seen.ref === null)
      return;
    const schema = seen.def ?? seen.schema;
    const _cached = { ...schema };
    const ref = seen.ref;
    seen.ref = null;
    if (ref) {
      flattenRef(ref);
      const refSeen = ctx.seen.get(ref);
      const refSchema = refSeen.schema;
      if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
        schema.allOf = schema.allOf ?? [];
        schema.allOf.push(refSchema);
      } else {
        assignProps(schema, refSchema);
      }
      assignProps(schema, _cached);
      const isParentRef = zodSchema._zod.parent === ref;
      if (isParentRef) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (!(key in _cached)) {
            delete schema[key];
          }
        }
      }
      if (refSchema.$ref && refSeen.def) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) {
            delete schema[key];
          }
        }
      }
    }
    const parent = zodSchema._zod.parent;
    if (parent && parent !== ref) {
      flattenRef(parent);
      const parentSeen = ctx.seen.get(parent);
      if (parentSeen?.schema.$ref) {
        schema.$ref = parentSeen.schema.$ref;
        if (parentSeen.def) {
          for (const key in schema) {
            if (key === "$ref" || key === "allOf")
              continue;
            if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) {
              delete schema[key];
            }
          }
        }
      }
    }
    ctx.override({
      zodSchema,
      jsonSchema: schema,
      path: seen.path ?? []
    });
  };
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of [...ctx.seen.entries()].reverse()) {
      flattenRef(entry[0]);
    }
    if (ctx.target !== "openapi-3.0") {
      for (const entry of ctx.seen.entries()) {
        compactTypeUnion(entry[1].def ?? entry[1].schema);
      }
    }
    for (const rewrite of ctx.deferred)
      rewrite();
    if (ctx.intersections.length) {
      const carriers = new Map;
      for (const seen of ctx.seen.values()) {
        for (const json of [seen.schema, seen.def]) {
          const allOf = json?.allOf;
          if (!Array.isArray(allOf))
            continue;
          const existing = carriers.get(allOf);
          if (existing)
            existing.push(json);
          else
            carriers.set(allOf, [json]);
        }
      }
      for (const allOf of ctx.intersections) {
        for (const json of carriers.get(allOf) ?? [])
          foldIntersection(json);
      }
    }
  }
  const result = {};
  if (ctx.target === "draft-2020-12") {
    result.$schema = "https://json-schema.org/draft/2020-12/schema";
  } else if (ctx.target === "draft-07") {
    result.$schema = "http://json-schema.org/draft-07/schema#";
  } else if (ctx.target === "draft-04") {
    result.$schema = "http://json-schema.org/draft-04/schema#";
  } else if (ctx.target === "openapi-3.0") {}
  if (ctx.external?.uri) {
    const id = ctx.external.registry.get(schema)?.id;
    if (!id)
      throw new Error("Schema is missing an `id` property");
    result.$id = ctx.external.uri(id);
  }
  assignProps(result, root.defId ? root.schema : root.def ?? root.schema);
  const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
  if (rootMetaId !== undefined && result.id === rootMetaId)
    delete result.id;
  const defs = ctx.external?.defs ?? {};
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.def && seen.defId) {
        if (seen.def.id === seen.defId)
          delete seen.def.id;
        assignProp(defs, seen.defId, seen.def);
      }
    }
  }
  if (ctx.external)
    ctx.sharedEmitDoneFor = ctx.external;
  if (ctx.external) {} else {
    if (Object.keys(defs).length > 0) {
      if (ctx.target === "draft-2020-12") {
        result.$defs = defs;
      } else {
        result.definitions = defs;
      }
    }
  }
  try {
    const finalized = JSON.parse(JSON.stringify(result));
    Object.defineProperty(finalized, "~standard", {
      value: {
        ...schema["~standard"],
        jsonSchema: {
          input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
          output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
        }
      },
      enumerable: false,
      writable: false
    });
    return finalized;
  } catch (_err) {
    throw new Error("Error converting schema to JSON.");
  }
}
function isTransforming(_schema, _ctx) {
  const ctx = _ctx ?? { seen: new Set };
  if (ctx.seen.has(_schema))
    return false;
  ctx.seen.add(_schema);
  const def = _schema._zod.def;
  if (def.type === "transform")
    return true;
  if (def.type === "array")
    return isTransforming(def.element, ctx);
  if (def.type === "set")
    return isTransforming(def.valueType, ctx);
  if (def.type === "lazy")
    return isTransforming(def.getter(), ctx);
  if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault" || def.type === "catch") {
    return isTransforming(def.innerType, ctx);
  }
  if (def.type === "intersection") {
    return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
  }
  if (def.type === "record" || def.type === "map") {
    return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
  }
  if (def.type === "pipe") {
    if (_schema._zod.traits.has("$ZodCodec"))
      return true;
    return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
  }
  if (def.type === "object") {
    for (const key in def.shape) {
      if (isTransforming(def.shape[key], ctx))
        return true;
    }
    return false;
  }
  if (def.type === "union") {
    for (const option of def.options) {
      if (isTransforming(option, ctx))
        return true;
    }
    return false;
  }
  if (def.type === "tuple") {
    for (const item of def.items) {
      if (isTransforming(item, ctx))
        return true;
    }
    if (def.rest && isTransforming(def.rest, ctx))
      return true;
    return false;
  }
  return false;
}
var createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
  const ctx = initializeContext({ ...params, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
var createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
  const { libraryOptions, target } = params ?? {};
  const ctx = initializeContext({ ...libraryOptions ?? {}, target, io, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/json-schema-processors.js
var narrowMin = (agg, key, value) => {
  if (agg[key] === undefined || value > agg[key])
    agg[key] = value;
};
var narrowMax = (agg, key, value) => {
  if (agg[key] === undefined || value < agg[key])
    agg[key] = value;
};
var narrowBoth = (agg, value) => {
  narrowMin(agg, "minimum", value);
  narrowMax(agg, "maximum", value);
};
var addDivisor = (agg, value) => {
  agg.multipleOf ?? (agg.multipleOf = []);
  if (!agg.multipleOf.includes(value))
    agg.multipleOf.push(value);
};
var addPattern = (agg, pattern) => {
  agg.patterns ?? (agg.patterns = new Set);
  agg.patterns.add(pattern);
};
var intersectMime = (agg, mime) => {
  agg.mime = agg.mime ? agg.mime.filter((m) => mime.includes(m)) : [...mime];
};
var setFormat = (agg, format) => {
  agg.format = format;
  if (format.includes("int"))
    agg.isInt = true;
};
var minContributor = (agg, def) => narrowMin(agg, "minimum", def.minimum);
var maxContributor = (agg, def) => narrowMax(agg, "maximum", def.maximum);
var formatContributor = (ranges) => (agg, def) => {
  setFormat(agg, def.format);
  const [minimum, maximum] = ranges[def.format];
  narrowMin(agg, "minimum", minimum);
  narrowMax(agg, "maximum", maximum);
};
var contributors = {
  greater_than: (agg, def) => narrowMin(agg, def.inclusive ? "minimum" : "exclusiveMinimum", def.value),
  less_than: (agg, def) => narrowMax(agg, def.inclusive ? "maximum" : "exclusiveMaximum", def.value),
  multiple_of: (agg, def) => addDivisor(agg, def.value),
  number_format: formatContributor(NUMBER_FORMAT_RANGES),
  bigint_format: formatContributor(BIGINT_FORMAT_RANGES),
  min_length: minContributor,
  max_length: maxContributor,
  length_equals: (agg, def) => narrowBoth(agg, def.length),
  min_size: minContributor,
  max_size: maxContributor,
  size_equals: (agg, def) => narrowBoth(agg, def.size),
  string_format: (agg, def) => {
    setFormat(agg, def.format);
    if (def.pattern)
      addPattern(agg, def.pattern);
    if (def.format === "base64" || def.format === "base64url")
      agg.contentEncoding = def.format;
    if (def.local || def.precision === -1)
      agg.laxFormat = true;
  },
  mime_type: (agg, def) => intersectMime(agg, def.mime)
};
function aggregateChecks(schema) {
  const agg = {};
  const def = schema._zod.def;
  const list = schema._zod.traits.has("$ZodCheck") ? [schema, ...def.checks ?? []] : def.checks ?? [];
  for (const ch of list)
    contributors[ch._zod.def.check]?.(agg, ch._zod.def);
  const bag = schema._zod.bag;
  if (bag.minimum !== undefined)
    narrowMin(agg, "minimum", bag.minimum);
  if (bag.exclusiveMinimum !== undefined)
    narrowMin(agg, "exclusiveMinimum", bag.exclusiveMinimum);
  if (bag.maximum !== undefined)
    narrowMax(agg, "maximum", bag.maximum);
  if (bag.exclusiveMaximum !== undefined)
    narrowMax(agg, "exclusiveMaximum", bag.exclusiveMaximum);
  if (bag.multipleOf !== undefined)
    addDivisor(agg, bag.multipleOf);
  if (bag.format !== undefined) {
    agg.format ?? (agg.format = bag.format);
    if (bag.format.includes("int"))
      agg.isInt = true;
  }
  if (bag.mime)
    intersectMime(agg, bag.mime);
  for (const pattern of bag.patterns ?? [])
    addPattern(agg, pattern);
  return agg;
}
var formatMap = {
  guid: "uuid",
  url: "uri",
  datetime: "date-time",
  json_string: "json-string",
  regex: ""
};
var exactPatterns = new Map([
  [base64Charset, base64],
  [base64urlCharset, base64url]
]);
var exactPattern = (p) => exactPatterns.get(p) ?? p;
var stringProcessor = (schema, ctx, _json, _params) => {
  const json = _json;
  json.type = "string";
  const { minimum, maximum, format, patterns, contentEncoding, laxFormat } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json.minLength = minimum;
  if (typeof maximum === "number")
    json.maxLength = maximum;
  if (format) {
    json.format = formatMap[format] ?? format;
    if (json.format === "")
      delete json.format;
    if (format === "time" || laxFormat) {
      delete json.format;
    }
  }
  if (contentEncoding)
    json.contentEncoding = contentEncoding;
  if (patterns && patterns.size > 0) {
    const patternList = [...patterns].map(exactPattern);
    if (patternList.length === 1)
      json.pattern = patternList[0].source;
    else if (patternList.length > 1) {
      json.allOf = [
        ...patternList.map((regex) => ({
          ...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
          pattern: regex.source
        }))
      ];
    }
  }
};
var numberProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const { minimum, maximum, multipleOf, exclusiveMaximum, exclusiveMinimum, isInt } = aggregateChecks(schema);
  json.type = isInt ? "integer" : "number";
  const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
  const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
  const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
  if (exMin) {
    if (legacy) {
      json.minimum = exclusiveMinimum;
      json.exclusiveMinimum = true;
    } else {
      json.exclusiveMinimum = exclusiveMinimum;
    }
  } else if (typeof minimum === "number") {
    json.minimum = minimum;
  }
  if (exMax) {
    if (legacy) {
      json.maximum = exclusiveMaximum;
      json.exclusiveMaximum = true;
    } else {
      json.exclusiveMaximum = exclusiveMaximum;
    }
  } else if (typeof maximum === "number") {
    json.maximum = maximum;
  }
  if (multipleOf) {
    const divisors = new Set;
    for (const divisor of multipleOf) {
      if (Number.isFinite(divisor) && divisor !== 0)
        divisors.add(Math.abs(divisor));
      else
        handleUnrepresentable(schema, ctx, json, params, `A multipleOf divisor of ${divisor} cannot be represented in JSON Schema`);
    }
    const [first, ...rest] = divisors;
    if (first !== undefined)
      json.multipleOf = first;
    if (rest.length)
      json.allOf = [...json.allOf ?? [], ...rest.map((m) => ({ multipleOf: m }))];
  }
};
var booleanProcessor = (_schema, _ctx, json, _params) => {
  json.type = "boolean";
};
var neverProcessor = (_schema, _ctx, json, _params) => {
  json.not = {};
};
var unknownProcessor = (_schema, _ctx, _json, _params) => {};
var enumProcessor = (schema, _ctx, json, _params) => {
  const def = schema._zod.def;
  const values = getEnumValues(def.entries);
  if (values.length === 0) {
    json.not = {};
    return;
  }
  if (values.every((v) => typeof v === "number"))
    json.type = "number";
  if (values.every((v) => typeof v === "string"))
    json.type = "string";
  json.enum = values;
};
var customProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Custom types cannot be represented in JSON Schema");
};
var transformProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Transforms cannot be represented in JSON Schema");
};
var arrayProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const { minimum, maximum } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json.minItems = minimum;
  if (typeof maximum === "number")
    json.maxItems = maximum;
  json.type = "array";
  json.items = processSchema(def.element, ctx, {
    ...params,
    path: [...params.path, "items"]
  });
};
function inputOptin(schema) {
  const def = schema._zod.def;
  if (def.type === "pipe" && def.in._zod.traits.has("$ZodTransform")) {
    return inputOptin(def.out);
  }
  if (def.type === "catch") {
    return inputOptin(def.innerType);
  }
  return schema._zod.optin;
}
var objectProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const shape = def.shape;
  const symbolKeys = Object.getOwnPropertySymbols(shape);
  if (symbolKeys.length && handleUnrepresentable(schema, ctx, json, params, "Symbol keys cannot be represented in JSON Schema")) {
    return;
  }
  json.type = "object";
  json.properties = {};
  for (const key in shape) {
    assignProp(json.properties, key, processSchema(shape[key], ctx, {
      ...params,
      path: [...params.path, "properties", key]
    }));
  }
  const requiredKeys = [];
  for (const key of Object.keys(shape)) {
    const field = def.shape[key];
    if (ctx.io === "input" ? inputOptin(field) === undefined : field._zod.optout === undefined) {
      requiredKeys.push(key);
    }
  }
  if (requiredKeys.length > 0) {
    json.required = requiredKeys;
  }
  if (def.catchall?._zod.def.type === "never") {
    json.additionalProperties = false;
  } else if (!def.catchall) {
    if (ctx.io === "output")
      json.additionalProperties = false;
  } else if (def.catchall) {
    json.additionalProperties = processSchema(def.catchall, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
};
var unionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const isExclusive = def.inclusive === false;
  const options = def.options.map((x, i) => processSchema(x, ctx, {
    ...params,
    path: [...params.path, isExclusive ? "oneOf" : "anyOf", i]
  }));
  if (isExclusive) {
    json.oneOf = options;
  } else {
    json.anyOf = options;
  }
};
var intersectionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const a = processSchema(def.left, ctx, {
    ...params,
    path: [...params.path, "allOf", 0]
  });
  const b = processSchema(def.right, ctx, {
    ...params,
    path: [...params.path, "allOf", 1]
  });
  const isSimpleIntersection = (val) => "allOf" in val && Object.keys(val).length === 1;
  const allOf = [
    ...isSimpleIntersection(a) ? a.allOf : [a],
    ...isSimpleIntersection(b) ? b.allOf : [b]
  ];
  json.allOf = allOf;
  ctx.intersections.push(allOf);
};
function stringifyKeyNames(bySchema, json, visited) {
  if (json.$ref) {
    if (visited.has(json))
      return json;
    visited.add(json);
    const def = bySchema.get(json)?.def;
    if (!def)
      return json;
    const inlined = stringifyKeyNames(bySchema, def, visited);
    return inlined === def ? json : inlined;
  }
  for (const keyword of ["anyOf", "oneOf"]) {
    const branches = json[keyword];
    if (!Array.isArray(branches))
      continue;
    const mapped = branches.map((branch) => stringifyKeyNames(bySchema, branch, visited));
    if (mapped.some((branch, i) => branch !== branches[i]))
      json = { ...json, [keyword]: mapped };
  }
  const types = Array.isArray(json.type) ? json.type : [json.type];
  const numericType = !types.includes("string") && types.some((t) => t === "number" || t === "integer");
  const values = json.enum ?? (json.const !== undefined ? [json.const] : undefined);
  if (!numericType && !values?.some((v) => typeof v === "number"))
    return json;
  const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf, format, id, ...rest } = json;
  if (rest.enum)
    rest.enum = rest.enum.map((v) => typeof v === "number" ? String(v) : v);
  else if (typeof rest.const === "number")
    rest.const = String(rest.const);
  if (!numericType)
    return rest;
  rest.type = "string";
  if (!values)
    rest.pattern = (types.includes("number") ? number : integer).source;
  return rest;
}
var pendingRecords = new WeakMap;
function rewriteKeyNames(ctx) {
  const bySchema = new Map;
  for (const entry of ctx.seen.values()) {
    if (entry.def && !bySchema.has(entry.schema))
      bySchema.set(entry.schema, entry);
  }
  const rewrites = new Map;
  for (const record of pendingRecords.get(ctx) ?? []) {
    const seen = ctx.seen.get(record);
    const names = (seen?.def ?? seen?.schema)?.propertyNames;
    if (!names || names === true || rewrites.has(names))
      continue;
    const rewritten = stringifyKeyNames(bySchema, names, new Set);
    if (rewritten !== names)
      rewrites.set(names, rewritten);
  }
  if (!rewrites.size)
    return;
  for (const entry of ctx.seen.values()) {
    for (const carrier of [entry.schema, entry.def]) {
      const rewritten = carrier && rewrites.get(carrier.propertyNames);
      if (rewritten)
        carrier.propertyNames = rewritten;
    }
  }
}
var recordProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  json.type = "object";
  const keyType = def.keyType;
  const patterns = aggregateChecks(keyType).patterns;
  if (def.mode === "loose" && patterns && patterns.size > 0) {
    const valueSchema = processSchema(def.valueType, ctx, {
      ...params,
      path: [...params.path, "patternProperties", "*"]
    });
    json.patternProperties = {};
    for (const pattern of patterns) {
      assignProp(json.patternProperties, exactPattern(pattern).source, valueSchema);
    }
  } else {
    if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
      json.propertyNames = processSchema(def.keyType, ctx, {
        ...params,
        path: [...params.path, "propertyNames"]
      });
      let pending = pendingRecords.get(ctx);
      if (!pending) {
        pending = [];
        pendingRecords.set(ctx, pending);
        ctx.deferred.push(() => rewriteKeyNames(ctx));
      }
      pending.push(schema);
    }
    json.additionalProperties = processSchema(def.valueType, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
  const keyValues = keyType._zod.values;
  const omittableOnInput = ctx.io === "input" && inputOptin(def.valueType) !== undefined;
  if (keyValues && !def.partial && !omittableOnInput) {
    const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
    if (validKeyValues.length > 0) {
      json.required = validKeyValues.map(String);
    }
  }
};
var nullableProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const inner = processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  if (ctx.target === "openapi-3.0") {
    seen.ref = def.innerType;
    json.nullable = true;
  } else {
    json.anyOf = [inner, { type: "null" }];
  }
};
var nonoptionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var UNREPRESENTABLE_DEFAULT = /* @__PURE__ */ Symbol();
function serializeDefaultValue(value, schema, ctx, json, params) {
  let unrepresentable = false;
  const serialized = JSON.stringify(value, (_, val) => {
    if (typeof val !== "bigint")
      return val;
    unrepresentable = true;
    return null;
  });
  if (!unrepresentable)
    return JSON.parse(serialized);
  handleUnrepresentable(schema, ctx, json, params, "BigInt defaults cannot be represented in JSON Schema");
  return UNREPRESENTABLE_DEFAULT;
}
var defaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
  if (value !== UNREPRESENTABLE_DEFAULT)
    json.default = value;
};
var prefaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  if (ctx.io !== "input")
    return;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
  if (value !== UNREPRESENTABLE_DEFAULT)
    json._prefault = value;
};
var catchProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  let catchValue;
  try {
    catchValue = def.catchValue(undefined);
  } catch {
    handleUnrepresentable(schema, ctx, json, params, "Dynamic catch values are not supported in JSON Schema");
    return;
  }
  json.default = catchValue;
};
var pipeProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  const inIsTransform = def.in._zod.traits.has("$ZodTransform");
  const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
  processSchema(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
var readonlyProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.readOnly = true;
};
var optionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/errors.js
var _installedErrorProtos = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function _lazyMethod(proto, key, make) {
  Object.defineProperty(proto, key, {
    configurable: true,
    enumerable: false,
    get() {
      const value = make(this);
      Object.defineProperty(this, key, { value, configurable: true, writable: true });
      return value;
    },
    set(value) {
      Object.defineProperty(this, key, { value, configurable: true, writable: true });
    }
  });
}
var initializer2 = (inst, issues) => {
  $ZodError.init(inst, issues);
  inst.name = "ZodError";
  const proto = Object.getPrototypeOf(inst);
  if (_installedErrorProtos.has(proto))
    return;
  _installedErrorProtos.add(proto);
  _lazyMethod(proto, "format", (self) => (mapper) => formatError(self, mapper));
  _lazyMethod(proto, "flatten", (self) => (mapper) => flattenError(self, mapper));
  _lazyMethod(proto, "addIssue", (self) => (issue) => {
    self.issues.push(issue);
    self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
  });
  _lazyMethod(proto, "addIssues", (self) => (issues) => {
    self.issues.push(...issues);
    self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
  });
  Object.defineProperty(proto, "isEmpty", {
    configurable: true,
    enumerable: false,
    get() {
      return this.issues.length === 0;
    }
  });
};
var ZodRealError = /* @__PURE__ */ $constructor("ZodError", initializer2, undefined, {
  Parent: Error
});

// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/parse.js
var parse2 = /* @__PURE__ */ _parse(ZodRealError);
var parseAsync = /* @__PURE__ */ _parseAsync(ZodRealError);
var safeParse = /* @__PURE__ */ _safeParse(ZodRealError);
var safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
var encode = /* @__PURE__ */ _encode(ZodRealError);
var decode = /* @__PURE__ */ _decode(ZodRealError);
var encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
var decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
var safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
var safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
var safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
var safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);

// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/schemas.js
function _ensureDefaultLocale() {
  if (!globalConfig.localeError)
    config(en_default());
}
function _ensureDefaultMemoizer() {
  if (!globalConfig.memoizer)
    config({ memoizer: memoizer() });
}
var ZodType = /* @__PURE__ */ $constructor("ZodType", (inst, def) => {
  _ensureDefaultLocale();
  $ZodType.init(inst, def);
  inst.def = def;
  inst.type = def.type;
  return inst;
}, {
  check(...chks) {
    const def = this.def;
    return this.clone(mergeDefs(def, {
      checks: [
        ...def.checks ?? [],
        ...chks.map((ch) => typeof ch === "function" ? { _zod: { check: ch, def: { check: "custom" }, onattach: [] } } : ch)
      ]
    }), { parent: true });
  },
  with(...chks) {
    return this.check(...chks);
  },
  clone(def, params) {
    return clone(this, def, params);
  },
  brand() {
    return this;
  },
  register(reg, meta) {
    reg.add(this, meta);
    return this;
  },
  refine(check, params) {
    return this.check(refine(check, params));
  },
  superRefine(refinement, params) {
    return this.check(superRefine(refinement, params));
  },
  overwrite(fn) {
    return this.check(_overwrite(fn));
  },
  optional() {
    return optional(this);
  },
  exactOptional() {
    return exactOptional(this);
  },
  nullable() {
    return nullable(this);
  },
  nullish() {
    return optional(nullable(this));
  },
  nonoptional(params) {
    return nonoptional(this, params);
  },
  array() {
    return array(this);
  },
  or(arg) {
    return union([this, arg]);
  },
  and(arg) {
    return intersection(this, arg);
  },
  transform(tx) {
    return pipe(this, transform(tx));
  },
  default(d) {
    return _default(this, d);
  },
  prefault(d) {
    return prefault(this, d);
  },
  catch(params) {
    return _catch(this, params);
  },
  pipe(target) {
    return pipe(this, target);
  },
  readonly() {
    return readonly(this);
  },
  describe(description) {
    const cl = this.clone();
    globalRegistry.add(cl, { description });
    return cl;
  },
  meta(...args) {
    if (args.length === 0)
      return globalRegistry.get(this);
    const cl = this.clone();
    globalRegistry.add(cl, args[0]);
    return cl;
  },
  isOptional() {
    return this.safeParse(undefined).success;
  },
  isNullable() {
    return this.safeParse(null).success;
  },
  apply(fn, ...args) {
    return args.length === 0 ? fn(this) : fn(this, ...args);
  },
  get "~standard"() {
    return hide(this, "~standard", {
      ...standardProps(this),
      jsonSchema: {
        input: createStandardJSONSchemaMethod(this, "input"),
        output: createStandardJSONSchemaMethod(this, "output")
      }
    });
  },
  set "~standard"(value) {
    own(this, "~standard", value);
  },
  parse: function _parse(data, params) {
    return parse2(this, data, params, { callee: _parse });
  },
  parseAsync: async function _parseAsync(data, params) {
    return await parseAsync(this, data, params, { callee: _parseAsync });
  },
  safeParse(data, params) {
    return safeParse(this, data, params);
  },
  async safeParseAsync(data, params) {
    return safeParseAsync(this, data, params);
  },
  get spa() {
    return this?.safeParseAsync;
  },
  set spa(value) {
    own(this, "spa", value);
  },
  validate(data, params) {
    return validate(this, data, params);
  },
  validateAsync(data, params) {
    return validateAsync(this, data, params);
  },
  encode: function _encode(data, params) {
    return encode(this, data, params, { callee: _encode });
  },
  decode: function _decode(data, params) {
    return decode(this, data, params, { callee: _decode });
  },
  encodeAsync: async function _encodeAsync(data, params) {
    return await encodeAsync(this, data, params, { callee: _encodeAsync });
  },
  decodeAsync: async function _decodeAsync(data, params) {
    return await decodeAsync(this, data, params, { callee: _decodeAsync });
  },
  safeEncode(data, params) {
    return safeEncode(this, data, params);
  },
  safeDecode(data, params) {
    return safeDecode(this, data, params);
  },
  async safeEncodeAsync(data, params) {
    return safeEncodeAsync(this, data, params);
  },
  async safeDecodeAsync(data, params) {
    return safeDecodeAsync(this, data, params);
  },
  toJSONSchema(params) {
    return createToJSONSchemaMethod(this, {})(params);
  },
  get description() {
    return globalRegistry.get(this)?.description;
  },
  get _def() {
    return this._zod.def;
  }
});
var _ZodString = /* @__PURE__ */ $constructor("_ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
}, /* @__PURE__ */ derived({
  format: (inst) => aggregateChecks(inst).format ?? null,
  minLength: (inst) => aggregateChecks(inst).minimum ?? null,
  maxLength: (inst) => aggregateChecks(inst).maximum ?? null
}, {
  regex(...args) {
    return this.check(_regex(...args));
  },
  includes(...args) {
    return this.check(_includes(...args));
  },
  startsWith(...args) {
    return this.check(_startsWith(...args));
  },
  endsWith(...args) {
    return this.check(_endsWith(...args));
  },
  min(...args) {
    return this.check(_minLength(...args));
  },
  max(...args) {
    return this.check(_maxLength(...args));
  },
  length(...args) {
    return this.check(_length(...args));
  },
  nonempty(...args) {
    return this.check(_minLength(1, ...args));
  },
  lowercase(params) {
    return this.check(_lowercase(params));
  },
  uppercase(params) {
    return this.check(_uppercase(params));
  },
  trim() {
    return this.check(_trim());
  },
  normalize(...args) {
    return this.check(_normalize(...args));
  },
  toLowerCase() {
    return this.check(_toLowerCase());
  },
  toUpperCase() {
    return this.check(_toUpperCase());
  },
  slugify() {
    return this.check(_slugify());
  }
}));
var ZodString = /* @__PURE__ */ $constructor("ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  _ZodString.init(inst, def);
}, {
  email(params) {
    return this.check(_email(ZodEmail, params));
  },
  url(params) {
    return this.check(_url(ZodURL, params));
  },
  jwt(params) {
    return this.check(_jwt(ZodJWT, params));
  },
  emoji(params) {
    return this.check(_emoji2(ZodEmoji, params));
  },
  guid(params) {
    return this.check(_guid(ZodGUID, params));
  },
  uuid(params) {
    return this.check(_uuid(ZodUUID, params));
  },
  uuidv4(params) {
    return this.check(_uuidv4(ZodUUID, params));
  },
  uuidv6(params) {
    return this.check(_uuidv6(ZodUUID, params));
  },
  uuidv7(params) {
    return this.check(_uuidv7(ZodUUID, params));
  },
  nanoid(params) {
    return this.check(_nanoid(ZodNanoID, params));
  },
  cuid(params) {
    return this.check(_cuid(ZodCUID, params));
  },
  cuid2(params) {
    return this.check(_cuid2(ZodCUID2, params));
  },
  ulid(params) {
    return this.check(_ulid(ZodULID, params));
  },
  base64(params) {
    return this.check(_base64(ZodBase64, params));
  },
  base64url(params) {
    return this.check(_base64url(ZodBase64URL, params));
  },
  xid(params) {
    return this.check(_xid(ZodXID, params));
  },
  ksuid(params) {
    return this.check(_ksuid(ZodKSUID, params));
  },
  ipv4(params) {
    return this.check(_ipv4(ZodIPv4, params));
  },
  ipv6(params) {
    return this.check(_ipv6(ZodIPv6, params));
  },
  cidrv4(params) {
    return this.check(_cidrv4(ZodCIDRv4, params));
  },
  cidrv6(params) {
    return this.check(_cidrv6(ZodCIDRv6, params));
  },
  e164(params) {
    return this.check(_e164(ZodE164, params));
  },
  datetime(params) {
    return this.check(_isoDateTime(ZodISODateTime, params));
  },
  date(params) {
    return this.check(_isoDate(ZodISODate, params));
  },
  time(params) {
    return this.check(_isoTime(ZodISOTime, params));
  },
  duration(params) {
    return this.check(_isoDuration(ZodISODuration, params));
  }
});
function string2(params) {
  return _string(ZodString, params);
}
var ZodStringFormat = /* @__PURE__ */ $constructor("ZodStringFormat", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  _ZodString.init(inst, def);
});
var ZodISODateTime = /* @__PURE__ */ $constructor("ZodISODateTime", (inst, def) => {
  $ZodISODateTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISODate = /* @__PURE__ */ $constructor("ZodISODate", (inst, def) => {
  $ZodISODate.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISOTime = /* @__PURE__ */ $constructor("ZodISOTime", (inst, def) => {
  $ZodISOTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISODuration = /* @__PURE__ */ $constructor("ZodISODuration", (inst, def) => {
  $ZodISODuration.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmail = /* @__PURE__ */ $constructor("ZodEmail", (inst, def) => {
  $ZodEmail.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodGUID = /* @__PURE__ */ $constructor("ZodGUID", (inst, def) => {
  $ZodGUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodUUID = /* @__PURE__ */ $constructor("ZodUUID", (inst, def) => {
  $ZodUUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodURL = /* @__PURE__ */ $constructor("ZodURL", (inst, def) => {
  $ZodURL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmoji = /* @__PURE__ */ $constructor("ZodEmoji", (inst, def) => {
  $ZodEmoji.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNanoID = /* @__PURE__ */ $constructor("ZodNanoID", (inst, def) => {
  $ZodNanoID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID = /* @__PURE__ */ $constructor("ZodCUID", (inst, def) => {
  $ZodCUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID2 = /* @__PURE__ */ $constructor("ZodCUID2", (inst, def) => {
  $ZodCUID2.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodULID = /* @__PURE__ */ $constructor("ZodULID", (inst, def) => {
  $ZodULID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodXID = /* @__PURE__ */ $constructor("ZodXID", (inst, def) => {
  $ZodXID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodKSUID = /* @__PURE__ */ $constructor("ZodKSUID", (inst, def) => {
  $ZodKSUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv4 = /* @__PURE__ */ $constructor("ZodIPv4", (inst, def) => {
  $ZodIPv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv6 = /* @__PURE__ */ $constructor("ZodIPv6", (inst, def) => {
  $ZodIPv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv4 = /* @__PURE__ */ $constructor("ZodCIDRv4", (inst, def) => {
  $ZodCIDRv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv6 = /* @__PURE__ */ $constructor("ZodCIDRv6", (inst, def) => {
  $ZodCIDRv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64 = /* @__PURE__ */ $constructor("ZodBase64", (inst, def) => {
  $ZodBase64.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64URL = /* @__PURE__ */ $constructor("ZodBase64URL", (inst, def) => {
  $ZodBase64URL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodE164 = /* @__PURE__ */ $constructor("ZodE164", (inst, def) => {
  $ZodE164.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodJWT = /* @__PURE__ */ $constructor("ZodJWT", (inst, def) => {
  $ZodJWT.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNumber = /* @__PURE__ */ $constructor("ZodNumber", (inst, def) => {
  $ZodNumber.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
  inst.isFinite = true;
}, /* @__PURE__ */ derived({
  minValue: (inst) => {
    const { minimum, exclusiveMinimum } = aggregateChecks(inst);
    return Math.max(minimum ?? Number.NEGATIVE_INFINITY, exclusiveMinimum ?? Number.NEGATIVE_INFINITY);
  },
  maxValue: (inst) => {
    const { maximum, exclusiveMaximum } = aggregateChecks(inst);
    return Math.min(maximum ?? Number.POSITIVE_INFINITY, exclusiveMaximum ?? Number.POSITIVE_INFINITY);
  },
  isInt: (inst) => {
    const { isInt, multipleOf } = aggregateChecks(inst);
    return !!isInt || !!multipleOf?.some(Number.isSafeInteger);
  },
  format: (inst) => aggregateChecks(inst).format ?? null
}, {
  gt(value, params) {
    return this.check(_gt(value, params));
  },
  gte(value, params) {
    return this.check(_gte(value, params));
  },
  min(value, params) {
    return this.check(_gte(value, params));
  },
  lt(value, params) {
    return this.check(_lt(value, params));
  },
  lte(value, params) {
    return this.check(_lte(value, params));
  },
  max(value, params) {
    return this.check(_lte(value, params));
  },
  int(params) {
    return this.check(int(params));
  },
  safe(params) {
    return this.check(int(params));
  },
  positive(params) {
    return this.check(_gt(0, params));
  },
  nonnegative(params) {
    return this.check(_gte(0, params));
  },
  negative(params) {
    return this.check(_lt(0, params));
  },
  nonpositive(params) {
    return this.check(_lte(0, params));
  },
  multipleOf(value, params) {
    return this.check(_multipleOf(value, params));
  },
  step(value, params) {
    return this.check(_multipleOf(value, params));
  },
  finite() {
    return this;
  }
}));
function number2(params) {
  return _number(ZodNumber, params);
}
var ZodNumberFormat = /* @__PURE__ */ $constructor("ZodNumberFormat", (inst, def) => {
  $ZodNumberFormat.init(inst, def);
  ZodNumber.init(inst, def);
});
function int(params) {
  return _int(ZodNumberFormat, params);
}
var ZodBoolean = /* @__PURE__ */ $constructor("ZodBoolean", (inst, def) => {
  $ZodBoolean.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
});
function boolean2(params) {
  return _boolean(ZodBoolean, params);
}
var ZodUnknown = /* @__PURE__ */ $constructor("ZodUnknown", (inst, def) => {
  $ZodUnknown.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unknownProcessor(inst, ctx, json, params);
});
function unknown() {
  return _unknown(ZodUnknown);
}
var ZodNever = /* @__PURE__ */ $constructor("ZodNever", (inst, def) => {
  $ZodNever.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
  return _never(ZodNever, params);
}
var ZodArray = /* @__PURE__ */ $constructor("ZodArray", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodArray.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
  inst.element = def.element;
}, {
  min(n, params) {
    return this.check(_minLength(n, params));
  },
  nonempty(params) {
    return this.check(_minLength(1, params));
  },
  max(n, params) {
    return this.check(_maxLength(n, params));
  },
  length(n, params) {
    return this.check(_length(n, params));
  },
  unwrap() {
    return this.element;
  }
});
function array(element, params) {
  return _array(ZodArray, element, params);
}
var ZodObject = /* @__PURE__ */ $constructor("ZodObject", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodObjectJIT.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
  installLazyProp(inst, "shape", (self) => self._zod.def.shape, false);
}, {
  keyof() {
    return _enum(Object.keys(this._zod.def.shape));
  },
  catchall(catchall) {
    return this.clone(mergeDefs(this._zod.def, { catchall }));
  },
  passthrough() {
    return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
  },
  loose() {
    return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
  },
  strict() {
    return this.clone(mergeDefs(this._zod.def, { catchall: never() }));
  },
  strip() {
    return this.clone(mergeDefs(this._zod.def, { catchall: undefined }));
  },
  extend(incoming) {
    return extend(this, incoming);
  },
  safeExtend(incoming) {
    return safeExtend(this, incoming);
  },
  merge(other) {
    return merge(this, other);
  },
  pick(mask) {
    return pick(this, mask);
  },
  omit(mask) {
    return omit(this, mask);
  },
  partial(...args) {
    return partial(ZodOptional, this, args[0]);
  },
  exactPartial(...args) {
    return partial(ZodExactOptional, this, args[0], "exactPartial");
  },
  required(...args) {
    return required(ZodNonOptional, this, args[0]);
  }
});
function object(shape, params) {
  const def = {
    type: "object",
    shape: shape ?? {},
    ...normalizeParams(params)
  };
  return new ZodObject(def);
}
var ZodUnion = /* @__PURE__ */ $constructor("ZodUnion", (inst, def) => {
  $ZodUnion.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
  inst.options = def.options;
});
function union(options, params) {
  return new ZodUnion({
    type: "union",
    options,
    ...normalizeParams(params)
  });
}
var ZodIntersection = /* @__PURE__ */ $constructor("ZodIntersection", (inst, def) => {
  $ZodIntersection.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
  return new ZodIntersection({
    type: "intersection",
    left,
    right
  });
}
var ZodRecord = /* @__PURE__ */ $constructor("ZodRecord", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodRecord.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
  inst.keyType = def.keyType;
  inst.valueType = def.valueType;
});
function record(keyType, valueType, params) {
  if (!valueType || !valueType._zod) {
    return new ZodRecord({
      type: "record",
      keyType: string2(),
      valueType: keyType,
      ...normalizeParams(valueType)
    });
  }
  return new ZodRecord({
    type: "record",
    keyType,
    valueType,
    ...normalizeParams(params)
  });
}
var ZodEnum = /* @__PURE__ */ $constructor("ZodEnum", (inst, def) => {
  $ZodEnum.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
  inst.enum = def.entries;
  inst.options = [...inst._zod.values];
  const keys = new Set(Object.keys(def.entries));
  inst.extract = (values, params) => {
    const newEntries = {};
    for (const value of values) {
      if (keys.has(value)) {
        newEntries[value] = def.entries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
  inst.exclude = (values, params) => {
    const newEntries = { ...def.entries };
    for (const value of values) {
      if (keys.has(value)) {
        delete newEntries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
});
function _enum(values, params) {
  const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
  return new ZodEnum({
    type: "enum",
    entries,
    ...normalizeParams(params)
  });
}
var ZodTransform = /* @__PURE__ */ $constructor("ZodTransform", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodTransform.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
  inst._zod.parse = (payload, _ctx) => {
    if (_ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue))
          _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = inst);
        payload.issues.push(issue(_issue));
      }
    };
    const output = def.transform(payload.value, payload);
    if (output instanceof Promise) {
      return output.then((output) => {
        payload.value = output;
        return payload;
      });
    }
    payload.value = output;
    return payload;
  };
});
function transform(fn) {
  return new ZodTransform({
    type: "transform",
    transform: fn
  });
}
var ZodOptional = /* @__PURE__ */ $constructor("ZodOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
  return new ZodOptional({
    type: "optional",
    innerType
  });
}
var ZodExactOptional = /* @__PURE__ */ $constructor("ZodExactOptional", (inst, def) => {
  $ZodExactOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
  return new ZodExactOptional({
    type: "optional",
    innerType
  });
}
var ZodNullable = /* @__PURE__ */ $constructor("ZodNullable", (inst, def) => {
  $ZodNullable.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
  return new ZodNullable({
    type: "nullable",
    innerType
  });
}
var ZodDefault = /* @__PURE__ */ $constructor("ZodDefault", (inst, def) => {
  $ZodDefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
  return new ZodDefault({
    type: "default",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodPrefault = /* @__PURE__ */ $constructor("ZodPrefault", (inst, def) => {
  $ZodPrefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
  return new ZodPrefault({
    type: "prefault",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodNonOptional = /* @__PURE__ */ $constructor("ZodNonOptional", (inst, def) => {
  $ZodNonOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
  return new ZodNonOptional({
    type: "nonoptional",
    innerType,
    ...normalizeParams(params)
  });
}
var ZodCatch = /* @__PURE__ */ $constructor("ZodCatch", (inst, def) => {
  $ZodCatch.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
  return new ZodCatch({
    type: "catch",
    innerType,
    catchValue: typeof catchValue === "function" ? catchValue : constantCatch(catchValue)
  });
}
var ZodPipe = /* @__PURE__ */ $constructor("ZodPipe", (inst, def) => {
  $ZodPipe.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
  inst.in = def.in;
  inst.out = def.out;
});
function pipe(in_, out) {
  return new ZodPipe({
    type: "pipe",
    in: in_,
    out
  });
}
var ZodReadonly = /* @__PURE__ */ $constructor("ZodReadonly", (inst, def) => {
  $ZodReadonly.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
  return new ZodReadonly({
    type: "readonly",
    innerType
  });
}
var ZodCustom = /* @__PURE__ */ $constructor("ZodCustom", (inst, def) => {
  $ZodCustom.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function refine(fn, _params = {}) {
  return _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
  return _superRefine(fn, params);
}
// calc/animal-status/types.ts
var MINIMUM_FORMULATION_AGE_MONTHS = 4;
var AnimalStatusErrorCode = {
  UNSUPPORTED_SPECIES: "UNSUPPORTED_SPECIES",
  UNREGISTERED_SPECIES: "UNREGISTERED_SPECIES",
  MISSING_DEFINITIONS: "MISSING_DEFINITIONS",
  MALFORMED_DEFINITIONS: "MALFORMED_DEFINITIONS",
  INVALID_PARAMETERS: "INVALID_PARAMETERS",
  MISSING_REQUIRED_PARAMETER: "MISSING_REQUIRED_PARAMETER",
  INSUFFICIENT_INFORMATION: "INSUFFICIENT_INFORMATION",
  INVALID_STATUS_RESULT: "INVALID_STATUS_RESULT",
  RESOLVER_ERROR: "RESOLVER_ERROR",
  AGE_BELOW_FORMULATION_MINIMUM: "AGE_BELOW_FORMULATION_MINIMUM"
};

class AnimalStatusError extends Error {
  code;
  species;
  field;
  parameterDetails;
  constructor({
    code,
    message,
    species,
    field,
    parameterDetails
  }) {
    super(message);
    this.name = "AnimalStatusError";
    this.code = code;
    this.species = species;
    this.field = field;
    this.parameterDetails = parameterDetails;
  }
}
var SharedInputSchema = object({
  species: string2().min(1, "Species is required."),
  season: _enum(["summer", "winter"]),
  weightKg: number2().finite("Weight must be a finite number.").gt(0, "Weight must be greater than zero.")
});

// calc/animal-status/horse/schema.ts
var HorseAgeMonthsSchema = number2().finite("Age must be a finite number.").min(0, "Age cannot be negative.");
var HorseWorkIntensitySchema = _enum([
  "light",
  "moderate",
  "heavy",
  "very_heavy"
]);
var HorseMaintenanceLevelSchema = _enum([
  "minimum",
  "average",
  "high"
]);
var HorseProductionCategorySchema = _enum([
  "worker",
  "maintained",
  "breeder"
]);
var HorseSexSchema = _enum(["male", "female", "gelding"]);
var HorsePregnantMonthSchema = number2().int("Pregnancy month must be an integer.").min(1, "Pregnancy month must be between 1 and 11.").max(11, "Pregnancy month must be between 1 and 11.");
var HorseLactatingMonthSchema = number2().int("Lactation month must be an integer.").min(1, "Lactation month must be between 1 and 6.").max(6, "Lactation month must be between 1 and 6.");
var HorseBreedingStatusSchema = _enum([
  "breeding",
  "nonbreeding",
  "pregnant",
  "lactating"
]);
var HorsePregnancyMonthSchema = number2().int("Pregnancy month must be an integer.").min(1, "Pregnancy month must be between 1 and 11.").max(11, "Pregnancy month must be between 1 and 11.");
var HorseLactationMonthSchema = number2().int("Lactation month must be an integer.").min(1, "Lactation month must be between 1 and 6.").max(6, "Lactation month must be between 1 and 6.");
var HorseParameterSchema = object({
  age: HorseAgeMonthsSchema.optional(),
  ageInMonths: HorseAgeMonthsSchema.optional(),
  working: boolean2().optional(),
  productionCategory: HorseProductionCategorySchema.optional(),
  workIntensity: HorseWorkIntensitySchema.optional(),
  maintenanceLevel: HorseMaintenanceLevelSchema.optional(),
  sex: HorseSexSchema.optional(),
  isBreeding: boolean2().optional(),
  pregnantMonth: HorsePregnantMonthSchema.optional(),
  lactatingMonth: HorseLactatingMonthSchema.optional(),
  breedingStatus: HorseBreedingStatusSchema.optional(),
  pregnancyMonth: HorsePregnancyMonthSchema.optional(),
  lactationMonth: HorseLactationMonthSchema.optional()
});

// ../feed-data-horse/requirements.json
var requirements_default = {
  "200": {
    adult_average: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    adult_high: {
      ca: 8,
      cl: 16,
      cp: 288,
      de: 7.3,
      k: 10,
      lys: 12.4,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    adult_minimum: {
      ca: 8,
      cl: 16,
      cp: 216,
      de: 6.1,
      k: 10,
      lys: 9.3,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    growing_12m: {
      ca: 15.1,
      cl: 10.6,
      cp: 338,
      de: 7.5,
      k: 7,
      lys: 14.5,
      mg: 2.2,
      na: 2.8,
      p: 8.4,
      s: 4.8
    },
    growing_18m: {
      ca: 14.8,
      cl: 12.8,
      cp: 320,
      de: 7.7,
      k: 8.1,
      lys: 13.7,
      mg: 2.5,
      na: 3.2,
      p: 8.2,
      s: 5.8
    },
    growing_18m_light: {
      ca: 14.8,
      cl: 14.8,
      cp: 341,
      de: 8.8,
      k: 9.2,
      lys: 14.7,
      mg: 4.6,
      na: 4.4,
      p: 8.2,
      s: 5.8
    },
    growing_18m_moderate: {
      ca: 14.8,
      cl: 16.9,
      cp: 362,
      de: 10,
      k: 10.3,
      lys: 15.6,
      mg: 4.6,
      na: 5.6,
      p: 8.2,
      s: 5.8
    },
    growing_24m: {
      ca: 14.7,
      cl: 14.2,
      cp: 308,
      de: 7.5,
      k: 8.8,
      lys: 13.2,
      mg: 2.7,
      na: 3.5,
      p: 8.1,
      s: 6.4
    },
    growing_24m_heavy: {
      ca: 14.7,
      cl: 23.3,
      cp: 387,
      de: 11.2,
      k: 13.6,
      lys: 16.7,
      mg: 5.2,
      na: 8.8,
      p: 8.1,
      s: 6.4
    },
    growing_24m_light: {
      ca: 14.7,
      cl: 16.4,
      cp: 332,
      de: 8.7,
      k: 10,
      lys: 14.3,
      mg: 5.2,
      na: 4.8,
      p: 8.1,
      s: 6.4
    },
    growing_24m_moderate: {
      ca: 14.7,
      cl: 18.7,
      cp: 355,
      de: 9.9,
      k: 11.2,
      lys: 15.3,
      mg: 5.2,
      na: 6.2,
      p: 8.1,
      s: 6.4
    },
    growing_24m_very_heavy: {
      ca: 14.7,
      cl: 32.4,
      cp: 436,
      de: 13,
      k: 18.4,
      lys: 18.8,
      mg: 5.2,
      na: 14.1,
      p: 8.1,
      s: 6.4
    },
    growing_4m: {
      ca: 15.6,
      cl: 6.3,
      cp: 268,
      de: 5.3,
      k: 4.4,
      lys: 11.5,
      mg: 1.4,
      na: 1.7,
      p: 8.7,
      s: 2.5
    },
    growing_6m: {
      ca: 15.5,
      cl: 8,
      cp: 270,
      de: 6.2,
      k: 5.2,
      lys: 11.6,
      mg: 1.7,
      na: 2,
      p: 8.6,
      s: 3.2
    },
    lactating_1m: {
      ca: 23.6,
      cl: 18.2,
      cp: 614,
      de: 12.7,
      k: 19.1,
      lys: 33.9,
      mg: 4.5,
      na: 5.1,
      p: 15.3,
      s: 7.5
    },
    lactating_2m: {
      ca: 23.6,
      cl: 18.2,
      cp: 612,
      de: 12.7,
      k: 19.1,
      lys: 33.8,
      mg: 4.5,
      na: 5.1,
      p: 15.2,
      s: 7.5
    },
    lactating_3m: {
      ca: 22.4,
      cl: 18.2,
      cp: 587,
      de: 12.2,
      k: 18.4,
      lys: 32.1,
      mg: 4.3,
      na: 5,
      p: 14.4,
      s: 7.5
    },
    lactating_4m: {
      ca: 16.7,
      cl: 18.2,
      cp: 559,
      de: 11.8,
      k: 14.3,
      lys: 30.3,
      mg: 4.2,
      na: 4.8,
      p: 10.5,
      s: 7.5
    },
    lactating_5m: {
      ca: 15.8,
      cl: 18.2,
      cp: 532,
      de: 11.3,
      k: 13.9,
      lys: 28.5,
      mg: 4.1,
      na: 4.7,
      p: 9.9,
      s: 7.5
    },
    lactating_6m: {
      ca: 15,
      cl: 18.2,
      cp: 506,
      de: 10.9,
      k: 13.5,
      lys: 26.8,
      mg: 3.5,
      na: 4.6,
      p: 9.3,
      s: 7.5
    },
    pregnant_10m: {
      ca: 14.4,
      cl: 16.4,
      cp: 336,
      de: 8.1,
      k: 10.3,
      lys: 14.5,
      mg: 3.1,
      na: 4.4,
      p: 10.5,
      s: 6
    },
    pregnant_11m: {
      ca: 14.4,
      cl: 16.4,
      cp: 357,
      de: 8.6,
      k: 10.3,
      lys: 15.4,
      mg: 3.1,
      na: 4.4,
      p: 10.5,
      s: 6
    },
    pregnant_1m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_2m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_3m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_4m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_5m: {
      ca: 8,
      cl: 16,
      cp: 274,
      de: 6.8,
      k: 10,
      lys: 11.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_6m: {
      ca: 8,
      cl: 16,
      cp: 282,
      de: 7,
      k: 10,
      lys: 12.1,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_7m: {
      ca: 11.2,
      cl: 16,
      cp: 291,
      de: 7.2,
      k: 10,
      lys: 12.5,
      mg: 3,
      na: 4,
      p: 8,
      s: 6
    },
    pregnant_8m: {
      ca: 11.2,
      cl: 16,
      cp: 304,
      de: 7.4,
      k: 10,
      lys: 13.1,
      mg: 3,
      na: 4,
      p: 8,
      s: 6
    },
    pregnant_9m: {
      ca: 14.4,
      cl: 16.4,
      cp: 319,
      de: 7.7,
      k: 10.3,
      lys: 13.7,
      mg: 3.1,
      na: 4.4,
      p: 10.5,
      s: 6
    },
    stallions_breeding: {
      ca: 12,
      cl: 18.7,
      cp: 316,
      de: 8.7,
      k: 11.4,
      lys: 13.6,
      mg: 3.8,
      na: 5.6,
      p: 7.2,
      s: 6
    },
    stallions_nonbreeding: {
      ca: 8,
      cl: 16,
      cp: 288,
      de: 7.3,
      k: 10,
      lys: 12.4,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    working_heavy: {
      ca: 16,
      cl: 26.6,
      cp: 345,
      de: 10.7,
      k: 15.6,
      lys: 14.8,
      mg: 6,
      na: 10.2,
      p: 11.6,
      s: 7.5
    },
    working_light: {
      ca: 12,
      cl: 18.7,
      cp: 280,
      de: 8,
      k: 11.4,
      lys: 12,
      mg: 3.8,
      na: 5.6,
      p: 7.2,
      s: 6
    },
    working_moderate: {
      ca: 14,
      cl: 21.3,
      cp: 307,
      de: 9.3,
      k: 12.8,
      lys: 13.2,
      mg: 4.6,
      na: 7.1,
      p: 8.4,
      s: 6.8
    },
    working_very_heavy: {
      ca: 16,
      cl: 37.2,
      cp: 402,
      de: 13.8,
      k: 16.4,
      lys: 17.3,
      mg: 6,
      na: 16.4,
      p: 11.6,
      s: 7.5
    }
  },
  "400": {
    adult_average: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    adult_high: {
      ca: 16,
      cl: 32,
      cp: 576,
      de: 14.5,
      k: 20,
      lys: 24.8,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    adult_minimum: {
      ca: 16,
      cl: 32,
      cp: 432,
      de: 12.1,
      k: 20,
      lys: 18.6,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    growing_12m: {
      ca: 30.1,
      cl: 21.2,
      cp: 677,
      de: 15,
      k: 13.9,
      lys: 29.1,
      mg: 4.3,
      na: 5.5,
      p: 16.7,
      s: 9.6
    },
    growing_18m: {
      ca: 29.6,
      cl: 25.6,
      cp: 639,
      de: 15.4,
      k: 16.2,
      lys: 27.5,
      mg: 4.9,
      na: 6.4,
      p: 16.5,
      s: 11.6
    },
    growing_18m_light: {
      ca: 29.6,
      cl: 29.7,
      cp: 682,
      de: 17.7,
      k: 18.4,
      lys: 29.3,
      mg: 9.3,
      na: 8.8,
      p: 16.5,
      s: 11.6
    },
    growing_18m_moderate: {
      ca: 29.6,
      cl: 33.8,
      cp: 725,
      de: 20,
      k: 20.5,
      lys: 31.2,
      mg: 9.3,
      na: 11.2,
      p: 16.5,
      s: 11.6
    },
    growing_24m: {
      ca: 29.3,
      cl: 28.3,
      cp: 616,
      de: 15,
      k: 17.6,
      lys: 26.5,
      mg: 5.3,
      na: 7,
      p: 16.3,
      s: 12.9
    },
    growing_24m_heavy: {
      ca: 29.3,
      cl: 46.5,
      cp: 775,
      de: 22.3,
      k: 27.2,
      lys: 33.3,
      mg: 10.3,
      na: 17.7,
      p: 16.3,
      s: 12.9
    },
    growing_24m_light: {
      ca: 29.3,
      cl: 32.9,
      cp: 663,
      de: 17.4,
      k: 20,
      lys: 28.5,
      mg: 10.3,
      na: 9.7,
      p: 16.3,
      s: 12.9
    },
    growing_24m_moderate: {
      ca: 29.3,
      cl: 37.4,
      cp: 710,
      de: 19.9,
      k: 22.4,
      lys: 30.6,
      mg: 10.3,
      na: 12.3,
      p: 16.3,
      s: 12.9
    },
    growing_24m_very_heavy: {
      ca: 29.3,
      cl: 64.7,
      cp: 873,
      de: 26,
      k: 36.8,
      lys: 37.5,
      mg: 10.3,
      na: 28.3,
      p: 16.3,
      s: 12.9
    },
    growing_4m: {
      ca: 31.3,
      cl: 12.5,
      cp: 535,
      de: 10.6,
      k: 8.8,
      lys: 23,
      mg: 2.9,
      na: 3.4,
      p: 17.4,
      s: 5.1
    },
    growing_6m: {
      ca: 30.9,
      cl: 16.1,
      cp: 541,
      de: 12.4,
      k: 10.4,
      lys: 23.3,
      mg: 3.3,
      na: 4,
      p: 17.2,
      s: 6.5
    },
    lactating_1m: {
      ca: 47.3,
      cl: 36.4,
      cp: 1228,
      de: 25.4,
      k: 38.3,
      lys: 67.8,
      mg: 8.9,
      na: 10.2,
      p: 30.6,
      s: 15
    },
    lactating_2m: {
      ca: 47.1,
      cl: 36.4,
      cp: 1224,
      de: 25.3,
      k: 38.1,
      lys: 67.5,
      mg: 8.9,
      na: 10.2,
      p: 30.5,
      s: 15
    },
    lactating_3m: {
      ca: 44.7,
      cl: 36.4,
      cp: 1174,
      de: 24.5,
      k: 36.7,
      lys: 64.2,
      mg: 8.7,
      na: 10,
      p: 28.8,
      s: 15
    },
    lactating_4m: {
      ca: 33.3,
      cl: 36.4,
      cp: 1118,
      de: 23.6,
      k: 28.7,
      lys: 60.5,
      mg: 8.4,
      na: 9.5,
      p: 20.9,
      s: 15
    },
    lactating_5m: {
      ca: 31.6,
      cl: 36.4,
      cp: 1064,
      de: 22.7,
      k: 27.8,
      lys: 57,
      mg: 8.2,
      na: 9.4,
      p: 19.7,
      s: 15
    },
    lactating_6m: {
      ca: 30,
      cl: 36.4,
      cp: 1012,
      de: 21.8,
      k: 27,
      lys: 53.5,
      mg: 7,
      na: 9.2,
      p: 18.6,
      s: 15
    },
    pregnant_10m: {
      ca: 28.8,
      cl: 32.8,
      cp: 673,
      de: 16.2,
      k: 20.7,
      lys: 28.9,
      mg: 6.1,
      na: 8.8,
      p: 21,
      s: 12
    },
    pregnant_11m: {
      ca: 28.8,
      cl: 32.8,
      cp: 714,
      de: 17.1,
      k: 20.7,
      lys: 30.7,
      mg: 6.1,
      na: 8.8,
      p: 21,
      s: 12
    },
    pregnant_1m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_2m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_3m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_4m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_5m: {
      ca: 16,
      cl: 32,
      cp: 548,
      de: 13.7,
      k: 20,
      lys: 23.6,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_6m: {
      ca: 16,
      cl: 32,
      cp: 563,
      de: 13.9,
      k: 20,
      lys: 24.2,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_7m: {
      ca: 22.4,
      cl: 32,
      cp: 583,
      de: 14.3,
      k: 20,
      lys: 25.1,
      mg: 6.1,
      na: 8,
      p: 16,
      s: 12
    },
    pregnant_8m: {
      ca: 22.4,
      cl: 32,
      cp: 607,
      de: 14.8,
      k: 20,
      lys: 26.1,
      mg: 6.1,
      na: 8,
      p: 16,
      s: 12
    },
    pregnant_9m: {
      ca: 28.8,
      cl: 32.8,
      cp: 637,
      de: 15.4,
      k: 20.7,
      lys: 27.4,
      mg: 6.1,
      na: 8.8,
      p: 21,
      s: 12
    },
    stallions_breeding: {
      ca: 24,
      cl: 37.3,
      cp: 631,
      de: 17.4,
      k: 22.8,
      lys: 27.1,
      mg: 7.6,
      na: 11.1,
      p: 14.4,
      s: 12
    },
    stallions_nonbreeding: {
      ca: 16,
      cl: 32,
      cp: 576,
      de: 14.5,
      k: 20,
      lys: 24.8,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    working_heavy: {
      ca: 32,
      cl: 53.2,
      cp: 689,
      de: 21.3,
      k: 31.2,
      lys: 29.6,
      mg: 12,
      na: 20.4,
      p: 23.2,
      s: 15
    },
    working_light: {
      ca: 24,
      cl: 37.3,
      cp: 559,
      de: 16,
      k: 22.8,
      lys: 24.1,
      mg: 7.6,
      na: 11.1,
      p: 14.4,
      s: 12
    },
    working_moderate: {
      ca: 28,
      cl: 42.6,
      cp: 614,
      de: 18.6,
      k: 25.6,
      lys: 26.4,
      mg: 9.2,
      na: 14.2,
      p: 16.8,
      s: 13.5
    },
    working_very_heavy: {
      ca: 32,
      cl: 74.4,
      cp: 804,
      de: 27.6,
      k: 42.4,
      lys: 34.6,
      mg: 12,
      na: 32.8,
      p: 23.2,
      s: 15
    }
  },
  "500": {
    adult_average: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    adult_high: {
      ca: 20,
      cl: 40,
      cp: 720,
      de: 18.2,
      k: 25,
      lys: 31,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    adult_minimum: {
      ca: 20,
      cl: 40,
      cp: 540,
      de: 15.2,
      k: 25,
      lys: 23.2,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    growing_12m: {
      ca: 37.7,
      cl: 26.5,
      cp: 846,
      de: 18.8,
      k: 17.4,
      lys: 36.4,
      mg: 5.4,
      na: 6.9,
      p: 20.9,
      s: 12
    },
    growing_18m: {
      ca: 37,
      cl: 32,
      cp: 799,
      de: 19.2,
      k: 20.2,
      lys: 34.4,
      mg: 6.2,
      na: 8,
      p: 20.6,
      s: 14.5
    },
    growing_18m_light: {
      ca: 37,
      cl: 37.1,
      cp: 853,
      de: 22.1,
      k: 22.9,
      lys: 36.7,
      mg: 11.6,
      na: 11,
      p: 20.6,
      s: 14.5
    },
    growing_18m_moderate: {
      ca: 37,
      cl: 42.2,
      cp: 906,
      de: 25,
      k: 25.7,
      lys: 39,
      mg: 11.6,
      na: 14,
      p: 20.6,
      s: 14.5
    },
    growing_24m: {
      ca: 36.7,
      cl: 35.4,
      cp: 770,
      de: 18.7,
      k: 22,
      lys: 33.1,
      mg: 6.7,
      na: 8.8,
      p: 20.4,
      s: 16.1
    },
    growing_24m_heavy: {
      ca: 36.7,
      cl: 58.2,
      cp: 969,
      de: 27.9,
      k: 34,
      lys: 41.7,
      mg: 12.9,
      na: 22.1,
      p: 20.4,
      s: 16.1
    },
    growing_24m_light: {
      ca: 36.7,
      cl: 41.1,
      cp: 829,
      de: 21.8,
      k: 25,
      lys: 35.7,
      mg: 12.9,
      na: 12.1,
      p: 20.4,
      s: 16.1
    },
    growing_24m_moderate: {
      ca: 36.7,
      cl: 46.8,
      cp: 888,
      de: 24.8,
      k: 28,
      lys: 38.2,
      mg: 12.9,
      na: 15.4,
      p: 20.4,
      s: 16.1
    },
    growing_24m_very_heavy: {
      ca: 36.7,
      cl: 80.9,
      cp: 1091,
      de: 32.5,
      k: 46,
      lys: 46.9,
      mg: 12.9,
      na: 35.4,
      p: 20.4,
      s: 16.1
    },
    growing_4m: {
      ca: 39.1,
      cl: 15.7,
      cp: 669,
      de: 13.3,
      k: 10.9,
      lys: 28.8,
      mg: 3.6,
      na: 4.2,
      p: 21.7,
      s: 6.3
    },
    growing_6m: {
      ca: 38.6,
      cl: 20.1,
      cp: 676,
      de: 15.5,
      k: 13,
      lys: 29.1,
      mg: 4.1,
      na: 5,
      p: 21.5,
      s: 8.1
    },
    lactating_1m: {
      ca: 59.1,
      cl: 45.5,
      cp: 1535,
      de: 31.7,
      k: 47.8,
      lys: 84.8,
      mg: 11.2,
      na: 12.8,
      p: 38.3,
      s: 18.8
    },
    lactating_2m: {
      ca: 58.9,
      cl: 45.5,
      cp: 1530,
      de: 31.7,
      k: 47.7,
      lys: 84.4,
      mg: 11.1,
      na: 12.8,
      p: 38.1,
      s: 18.8
    },
    lactating_3m: {
      ca: 55.9,
      cl: 45.5,
      cp: 1468,
      de: 30.6,
      k: 45.9,
      lys: 80.3,
      mg: 10.9,
      na: 12.5,
      p: 36,
      s: 18.8
    },
    lactating_4m: {
      ca: 41.7,
      cl: 45.5,
      cp: 1398,
      de: 29.4,
      k: 35.8,
      lys: 75.7,
      mg: 10.5,
      na: 11.9,
      p: 26.2,
      s: 18.8
    },
    lactating_5m: {
      ca: 39.5,
      cl: 45.5,
      cp: 1330,
      de: 28.3,
      k: 34.8,
      lys: 71.2,
      mg: 10.2,
      na: 11.7,
      p: 24.7,
      s: 18.8
    },
    lactating_6m: {
      ca: 37.4,
      cl: 45.5,
      cp: 1265,
      de: 27.2,
      k: 33.7,
      lys: 66.9,
      mg: 8.7,
      na: 11.5,
      p: 23.2,
      s: 18.8
    },
    pregnant_10m: {
      ca: 36,
      cl: 41,
      cp: 841,
      de: 20.2,
      k: 25.9,
      lys: 36.2,
      mg: 7.7,
      na: 11,
      p: 26.3,
      s: 15
    },
    pregnant_11m: {
      ca: 36,
      cl: 41,
      cp: 893,
      de: 21.4,
      k: 25.9,
      lys: 38.4,
      mg: 7.7,
      na: 11,
      p: 26.3,
      s: 15
    },
    pregnant_1m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_2m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_3m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_4m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_5m: {
      ca: 20,
      cl: 40,
      cp: 685,
      de: 17.1,
      k: 25,
      lys: 29.5,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_6m: {
      ca: 20,
      cl: 40,
      cp: 704,
      de: 17.4,
      k: 25,
      lys: 30.3,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_7m: {
      ca: 28,
      cl: 40,
      cp: 729,
      de: 17.9,
      k: 25,
      lys: 31.3,
      mg: 7.6,
      na: 10,
      p: 20,
      s: 15
    },
    pregnant_8m: {
      ca: 28,
      cl: 40,
      cp: 759,
      de: 18.5,
      k: 25,
      lys: 32.7,
      mg: 7.6,
      na: 10,
      p: 20,
      s: 15
    },
    pregnant_9m: {
      ca: 36,
      cl: 41,
      cp: 797,
      de: 19.2,
      k: 25.9,
      lys: 34.3,
      mg: 7.7,
      na: 11,
      p: 26.3,
      s: 15
    },
    stallions_breeding: {
      ca: 30,
      cl: 46.6,
      cp: 789,
      de: 21.8,
      k: 28.5,
      lys: 33.9,
      mg: 9.5,
      na: 13.9,
      p: 18,
      s: 15
    },
    stallions_nonbreeding: {
      ca: 20,
      cl: 40,
      cp: 720,
      de: 18.2,
      k: 25,
      lys: 31,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    working_heavy: {
      ca: 40,
      cl: 66.5,
      cp: 862,
      de: 26.6,
      k: 39,
      lys: 37.1,
      mg: 15,
      na: 25.5,
      p: 29,
      s: 18.8
    },
    working_light: {
      ca: 30,
      cl: 46.6,
      cp: 699,
      de: 20,
      k: 28.5,
      lys: 30.1,
      mg: 9.5,
      na: 13.9,
      p: 18,
      s: 15
    },
    working_moderate: {
      ca: 35,
      cl: 53.3,
      cp: 768,
      de: 23.3,
      k: 32,
      lys: 33,
      mg: 11.5,
      na: 17.8,
      p: 21,
      s: 16.9
    },
    working_very_heavy: {
      ca: 40,
      cl: 93,
      cp: 1004,
      de: 34.5,
      k: 53,
      lys: 43.2,
      mg: 15,
      na: 41,
      p: 29,
      s: 18.8
    }
  },
  "600": {
    adult_average: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    adult_high: {
      ca: 24,
      cl: 48,
      cp: 864,
      de: 21.8,
      k: 30,
      lys: 37.2,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    adult_minimum: {
      ca: 24,
      cl: 48,
      cp: 648,
      de: 18.2,
      k: 30,
      lys: 27.8,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    growing_12m: {
      ca: 45.2,
      cl: 31.8,
      cp: 1015,
      de: 22.6,
      k: 20.9,
      lys: 43.7,
      mg: 6.5,
      na: 8.3,
      p: 25.1,
      s: 14.4
    },
    growing_18m: {
      ca: 44.4,
      cl: 38.4,
      cp: 959,
      de: 23,
      k: 24.2,
      lys: 41.3,
      mg: 7.4,
      na: 9.6,
      p: 24.7,
      s: 17.4
    },
    growing_18m_light: {
      ca: 44.4,
      cl: 44.5,
      cp: 1024,
      de: 26.5,
      k: 27.5,
      lys: 44,
      mg: 13.9,
      na: 13.2,
      p: 24.7,
      s: 17.4
    },
    growing_18m_moderate: {
      ca: 44.4,
      cl: 50.6,
      cp: 1087,
      de: 30,
      k: 30.8,
      lys: 46.8,
      mg: 13.9,
      na: 16.8,
      p: 24.7,
      s: 17.4
    },
    growing_24m: {
      ca: 44,
      cl: 42.5,
      cp: 924,
      de: 22.4,
      k: 26.4,
      lys: 39.7,
      mg: 8,
      na: 10.6,
      p: 24.5,
      s: 19.3
    },
    growing_24m_heavy: {
      ca: 44,
      cl: 69.8,
      cp: 1163,
      de: 33.5,
      k: 40.8,
      lys: 50,
      mg: 15.5,
      na: 26.5,
      p: 24.5,
      s: 19.3
    },
    growing_24m_light: {
      ca: 44,
      cl: 49.3,
      cp: 995,
      de: 26.2,
      k: 30,
      lys: 42.8,
      mg: 15.5,
      na: 14.5,
      p: 24.5,
      s: 19.3
    },
    growing_24m_moderate: {
      ca: 44,
      cl: 56.2,
      cp: 1066,
      de: 29.8,
      k: 33.6,
      lys: 45.8,
      mg: 15.5,
      na: 18.5,
      p: 24.5,
      s: 19.3
    },
    growing_24m_very_heavy: {
      ca: 44,
      cl: 97.1,
      cp: 1309,
      de: 39,
      k: 55.2,
      lys: 56.3,
      mg: 15.5,
      na: 42.5,
      p: 24.5,
      s: 19.3
    },
    growing_4m: {
      ca: 46.9,
      cl: 18.8,
      cp: 803,
      de: 16,
      k: 13.1,
      lys: 34.6,
      mg: 4.3,
      na: 5,
      p: 26,
      s: 7.6
    },
    growing_6m: {
      ca: 46.3,
      cl: 24.1,
      cp: 811,
      de: 18.6,
      k: 15.6,
      lys: 34.9,
      mg: 4.9,
      na: 6,
      p: 25.8,
      s: 9.7
    },
    lactating_1m: {
      ca: 70.9,
      cl: 54.6,
      cp: 1842,
      de: 38,
      k: 57.4,
      lys: 101.8,
      mg: 13.4,
      na: 15.4,
      p: 46,
      s: 22.6
    },
    lactating_2m: {
      ca: 70.7,
      cl: 54.6,
      cp: 1836,
      de: 38,
      k: 57.2,
      lys: 101.3,
      mg: 13.3,
      na: 15.4,
      p: 45.7,
      s: 22.6
    },
    lactating_3m: {
      ca: 67.1,
      cl: 54.6,
      cp: 1762,
      de: 36.7,
      k: 55.1,
      lys: 96.4,
      mg: 13.1,
      na: 15,
      p: 43.2,
      s: 22.6
    },
    lactating_4m: {
      ca: 50,
      cl: 54.6,
      cp: 1678,
      de: 35.3,
      k: 43,
      lys: 90.8,
      mg: 12.6,
      na: 14.3,
      p: 31.4,
      s: 22.6
    },
    lactating_5m: {
      ca: 47.4,
      cl: 54.6,
      cp: 1596,
      de: 34,
      k: 41.8,
      lys: 85.4,
      mg: 12.2,
      na: 14,
      p: 29.6,
      s: 22.6
    },
    lactating_6m: {
      ca: 44.9,
      cl: 54.6,
      cp: 1518,
      de: 32.6,
      k: 40.4,
      lys: 80.3,
      mg: 10.4,
      na: 13.8,
      p: 27.8,
      s: 22.6
    },
    pregnant_10m: {
      ca: 43.2,
      cl: 49.2,
      cp: 1009,
      de: 24.2,
      k: 31.1,
      lys: 43.4,
      mg: 9.2,
      na: 13.2,
      p: 31.6,
      s: 18
    },
    pregnant_11m: {
      ca: 43.2,
      cl: 49.2,
      cp: 1072,
      de: 25.7,
      k: 31.1,
      lys: 46.1,
      mg: 9.2,
      na: 13.2,
      p: 31.6,
      s: 18
    },
    pregnant_1m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_2m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_3m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_4m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_5m: {
      ca: 24,
      cl: 48,
      cp: 822,
      de: 20.5,
      k: 30,
      lys: 35.4,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_6m: {
      ca: 24,
      cl: 48,
      cp: 845,
      de: 20.9,
      k: 30,
      lys: 36.4,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_7m: {
      ca: 33.6,
      cl: 48,
      cp: 875,
      de: 21.5,
      k: 30,
      lys: 37.6,
      mg: 9.1,
      na: 12,
      p: 24,
      s: 18
    },
    pregnant_8m: {
      ca: 33.6,
      cl: 48,
      cp: 911,
      de: 22.2,
      k: 30,
      lys: 39.2,
      mg: 9.1,
      na: 12,
      p: 24,
      s: 18
    },
    pregnant_9m: {
      ca: 43.2,
      cl: 49.2,
      cp: 956,
      de: 23,
      k: 31.1,
      lys: 41.2,
      mg: 9.2,
      na: 13.2,
      p: 31.6,
      s: 18
    },
    stallions_breeding: {
      ca: 36,
      cl: 55.9,
      cp: 947,
      de: 26.2,
      k: 34.2,
      lys: 40.7,
      mg: 11.4,
      na: 16.7,
      p: 21.6,
      s: 18
    },
    stallions_nonbreeding: {
      ca: 24,
      cl: 48,
      cp: 864,
      de: 21.8,
      k: 30,
      lys: 37.2,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    working_heavy: {
      ca: 48,
      cl: 79.8,
      cp: 1034,
      de: 31.9,
      k: 46.8,
      lys: 44.5,
      mg: 18,
      na: 30.6,
      p: 34.8,
      s: 22.6
    },
    working_light: {
      ca: 36,
      cl: 55.9,
      cp: 839,
      de: 24,
      k: 34.2,
      lys: 36.1,
      mg: 11.4,
      na: 16.7,
      p: 21.6,
      s: 18
    },
    working_moderate: {
      ca: 42,
      cl: 64,
      cp: 922,
      de: 28,
      k: 38.4,
      lys: 39.6,
      mg: 13.8,
      na: 21.4,
      p: 25.2,
      s: 20.3
    },
    working_very_heavy: {
      ca: 48,
      cl: 111.6,
      cp: 1205,
      de: 41.4,
      k: 63.6,
      lys: 51.8,
      mg: 18,
      na: 49.2,
      p: 34.8,
      s: 22.6
    }
  },
  "700": {
    adult_average: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    adult_high: {
      ca: 28,
      cl: 56,
      cp: 1008,
      de: 25.5,
      k: 35,
      lys: 43.4,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    adult_minimum: {
      ca: 28,
      cl: 56,
      cp: 756,
      de: 21.3,
      k: 35,
      lys: 32.5,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    growing_12m: {
      ca: 52.7,
      cl: 37.1,
      cp: 1185,
      de: 26.3,
      k: 24.3,
      lys: 51,
      mg: 7.5,
      na: 9.6,
      p: 29.2,
      s: 16.8
    },
    growing_18m: {
      ca: 51.8,
      cl: 44.8,
      cp: 1118,
      de: 26.8,
      k: 28.4,
      lys: 48.1,
      mg: 8.6,
      na: 11.2,
      p: 28.9,
      s: 20.3
    },
    growing_18m_light: {
      ca: 51.8,
      cl: 51.9,
      cp: 1194,
      de: 30.9,
      k: 32.2,
      lys: 51.3,
      mg: 16.3,
      na: 15.4,
      p: 28.9,
      s: 20.3
    },
    growing_18m_moderate: {
      ca: 51.8,
      cl: 59.2,
      cp: 1269,
      de: 35,
      k: 35.9,
      lys: 54.6,
      mg: 16.3,
      na: 19.6,
      p: 28.9,
      s: 20.3
    },
    growing_24m: {
      ca: 51.3,
      cl: 49.5,
      cp: 1078,
      de: 26.2,
      k: 30.8,
      lys: 46.4,
      mg: 9.3,
      na: 12.3,
      p: 28.5,
      s: 22.6
    },
    growing_24m_heavy: {
      ca: 51.3,
      cl: 81.4,
      cp: 1356,
      de: 39,
      k: 47.6,
      lys: 58.3,
      mg: 18,
      na: 31,
      p: 28.5,
      s: 22.6
    },
    growing_24m_light: {
      ca: 51.3,
      cl: 57.6,
      cp: 1160,
      de: 30.5,
      k: 35,
      lys: 49.9,
      mg: 18,
      na: 16.9,
      p: 28.5,
      s: 22.6
    },
    growing_24m_moderate: {
      ca: 51.3,
      cl: 65.5,
      cp: 1243,
      de: 34.8,
      k: 39.2,
      lys: 53.6,
      mg: 18,
      na: 21.5,
      p: 28.5,
      s: 22.6
    },
    growing_24m_very_heavy: {
      ca: 51.3,
      cl: 113.2,
      cp: 1528,
      de: 45.5,
      k: 64.4,
      lys: 65.6,
      mg: 18,
      na: 49.5,
      p: 28.5,
      s: 22.6
    },
    growing_4m: {
      ca: 54.8,
      cl: 21.9,
      cp: 936,
      de: 18.6,
      k: 15.4,
      lys: 40.3,
      mg: 5.1,
      na: 6,
      p: 30.5,
      s: 8.9
    },
    growing_6m: {
      ca: 54.1,
      cl: 28.2,
      cp: 947,
      de: 21.7,
      k: 18.2,
      lys: 40.8,
      mg: 5.8,
      na: 7,
      p: 30.1,
      s: 11.4
    },
    lactating_1m: {
      ca: 82.8,
      cl: 63.7,
      cp: 2149,
      de: 44.4,
      k: 67,
      lys: 118.7,
      mg: 15.6,
      na: 17.9,
      p: 53.6,
      s: 26.3
    },
    lactating_2m: {
      ca: 82.4,
      cl: 63.7,
      cp: 2142,
      de: 44.3,
      k: 66.7,
      lys: 118.1,
      mg: 15.6,
      na: 17.9,
      p: 53.4,
      s: 26.3
    },
    lactating_3m: {
      ca: 78.2,
      cl: 63.7,
      cp: 2055,
      de: 42.9,
      k: 64.2,
      lys: 112.4,
      mg: 15.2,
      na: 17.5,
      p: 50.4,
      s: 26.3
    },
    lactating_4m: {
      ca: 58.3,
      cl: 63.7,
      cp: 1957,
      de: 41.3,
      k: 50.2,
      lys: 105.9,
      mg: 14.7,
      na: 16.6,
      p: 36.6,
      s: 26.3
    },
    lactating_5m: {
      ca: 55.3,
      cl: 63.7,
      cp: 1862,
      de: 39.7,
      k: 48.7,
      lys: 99.8,
      mg: 14.4,
      na: 16.5,
      p: 34.5,
      s: 26.3
    },
    lactating_6m: {
      ca: 52.5,
      cl: 63.7,
      cp: 1771,
      de: 38.2,
      k: 47.3,
      lys: 93.6,
      mg: 12.3,
      na: 16.1,
      p: 32.6,
      s: 26.3
    },
    pregnant_10m: {
      ca: 50.4,
      cl: 57.4,
      cp: 1177,
      de: 28.3,
      k: 36.2,
      lys: 50.6,
      mg: 10.7,
      na: 15.4,
      p: 36.8,
      s: 21
    },
    pregnant_11m: {
      ca: 50.4,
      cl: 57.4,
      cp: 1250,
      de: 30,
      k: 36.2,
      lys: 53.8,
      mg: 10.7,
      na: 15.4,
      p: 36.8,
      s: 21
    },
    pregnant_1m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_2m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_3m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_4m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_5m: {
      ca: 28,
      cl: 56,
      cp: 959,
      de: 23.9,
      k: 35,
      lys: 41.3,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_6m: {
      ca: 28,
      cl: 56,
      cp: 985,
      de: 24.4,
      k: 35,
      lys: 42.4,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_7m: {
      ca: 39.2,
      cl: 56,
      cp: 1021,
      de: 25.1,
      k: 35,
      lys: 43.9,
      mg: 10.7,
      na: 14,
      p: 28,
      s: 21
    },
    pregnant_8m: {
      ca: 39.2,
      cl: 56,
      cp: 1062,
      de: 25.9,
      k: 35,
      lys: 45.7,
      mg: 10.7,
      na: 14,
      p: 28,
      s: 21
    },
    pregnant_9m: {
      ca: 50.4,
      cl: 57.4,
      cp: 1115,
      de: 26.9,
      k: 36.2,
      lys: 48,
      mg: 10.7,
      na: 15.4,
      p: 36.8,
      s: 21
    },
    stallions_breeding: {
      ca: 42,
      cl: 65.2,
      cp: 1104,
      de: 30.5,
      k: 39.9,
      lys: 47.5,
      mg: 13.3,
      na: 19.5,
      p: 25.2,
      s: 21
    },
    stallions_nonbreeding: {
      ca: 28,
      cl: 56,
      cp: 1008,
      de: 25.5,
      k: 35,
      lys: 43.4,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    working_heavy: {
      ca: 56,
      cl: 93.1,
      cp: 1207,
      de: 37.2,
      k: 54.6,
      lys: 51.9,
      mg: 21,
      na: 35.7,
      p: 40.6,
      s: 26.3
    },
    working_light: {
      ca: 42,
      cl: 65.2,
      cp: 979,
      de: 28,
      k: 39.9,
      lys: 42.1,
      mg: 13.3,
      na: 19.5,
      p: 25.2,
      s: 21
    },
    working_moderate: {
      ca: 49,
      cl: 74.6,
      cp: 1075,
      de: 32.6,
      k: 44.8,
      lys: 46.2,
      mg: 16.1,
      na: 24.9,
      p: 29.4,
      s: 23.7
    },
    working_very_heavy: {
      ca: 56,
      cl: 130.2,
      cp: 1406,
      de: 48.3,
      k: 74.2,
      lys: 60.5,
      mg: 21,
      na: 57.4,
      p: 40.6,
      s: 26.3
    }
  },
  "800": {
    adult_average: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    adult_high: {
      ca: 32,
      cl: 64,
      cp: 1152,
      de: 29.1,
      k: 40,
      lys: 49.6,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    adult_minimum: {
      ca: 32,
      cl: 64,
      cp: 864,
      de: 24.3,
      k: 40,
      lys: 37.1,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    growing_12m: {
      ca: 60.3,
      cl: 42.4,
      cp: 1354,
      de: 30.1,
      k: 27.8,
      lys: 58.2,
      mg: 8.6,
      na: 11,
      p: 33.4,
      s: 19.2
    },
    growing_18m: {
      ca: 59.2,
      cl: 51.2,
      cp: 1278,
      de: 30.7,
      k: 32.3,
      lys: 55,
      mg: 9.9,
      na: 12.8,
      p: 33,
      s: 23.2
    },
    growing_18m_light: {
      ca: 59.2,
      cl: 59.4,
      cp: 1365,
      de: 35.4,
      k: 36.6,
      lys: 58.7,
      mg: 18.6,
      na: 17.6,
      p: 33,
      s: 23.2
    },
    growing_18m_moderate: {
      ca: 59.2,
      cl: 67.5,
      cp: 1450,
      de: 40,
      k: 41.1,
      lys: 62.4,
      mg: 18.6,
      na: 22.4,
      p: 33,
      s: 23.2
    },
    growing_24m: {
      ca: 58.7,
      cl: 56.6,
      cp: 1232,
      de: 29.9,
      k: 35.2,
      lys: 53,
      mg: 10.7,
      na: 14.1,
      p: 32.6,
      s: 25.8
    },
    growing_24m_heavy: {
      ca: 58.7,
      cl: 93,
      cp: 1550,
      de: 44.6,
      k: 54.4,
      lys: 66.7,
      mg: 20.6,
      na: 35.4,
      p: 32.6,
      s: 25.8
    },
    growing_24m_light: {
      ca: 58.7,
      cl: 65.8,
      cp: 1326,
      de: 34.9,
      k: 40,
      lys: 57.1,
      mg: 20.6,
      na: 19.4,
      p: 32.6,
      s: 25.8
    },
    growing_24m_moderate: {
      ca: 58.7,
      cl: 74.9,
      cp: 1421,
      de: 39.7,
      k: 44.8,
      lys: 61.1,
      mg: 20.6,
      na: 24.6,
      p: 32.6,
      s: 25.8
    },
    growing_24m_very_heavy: {
      ca: 58.7,
      cl: 129.4,
      cp: 1746,
      de: 52,
      k: 73.6,
      lys: 75,
      mg: 20.6,
      na: 56.6,
      p: 32.6,
      s: 25.8
    },
    growing_4m: {
      ca: 62.6,
      cl: 25.1,
      cp: 1070,
      de: 21.3,
      k: 17.4,
      lys: 46.1,
      mg: 5.8,
      na: 6.7,
      p: 34.7,
      s: 10.1
    },
    growing_6m: {
      ca: 61.8,
      cl: 32.2,
      cp: 1082,
      de: 24.8,
      k: 20.8,
      lys: 46.6,
      mg: 6.6,
      na: 8,
      p: 34.4,
      s: 13
    },
    lactating_1m: {
      ca: 94.6,
      cl: 72.8,
      cp: 2456,
      de: 50.7,
      k: 76.5,
      lys: 135.7,
      mg: 17.9,
      na: 20.5,
      p: 61.3,
      s: 30.1
    },
    lactating_2m: {
      ca: 94.2,
      cl: 72.8,
      cp: 2448,
      de: 50.7,
      k: 76.3,
      lys: 135,
      mg: 17.8,
      na: 20.5,
      p: 61,
      s: 30.1
    },
    lactating_3m: {
      ca: 89.4,
      cl: 72.8,
      cp: 2349,
      de: 49,
      k: 73.4,
      lys: 128.5,
      mg: 17.4,
      na: 20,
      p: 57.6,
      s: 30.1
    },
    lactating_4m: {
      ca: 66.7,
      cl: 72.8,
      cp: 2237,
      de: 47,
      k: 57.3,
      lys: 121.1,
      mg: 16.8,
      na: 19,
      p: 41.9,
      s: 30.1
    },
    lactating_5m: {
      ca: 63.2,
      cl: 72.8,
      cp: 2128,
      de: 45.3,
      k: 55.7,
      lys: 113.9,
      mg: 16.3,
      na: 18.7,
      p: 39.5,
      s: 30.1
    },
    lactating_6m: {
      ca: 59.8,
      cl: 72.8,
      cp: 2024,
      de: 43.5,
      k: 53.9,
      lys: 107,
      mg: 13.9,
      na: 18.4,
      p: 37.1,
      s: 30.1
    },
    pregnant_10m: {
      ca: 57.6,
      cl: 65.6,
      cp: 1346,
      de: 32.3,
      k: 41.4,
      lys: 57.9,
      mg: 12.3,
      na: 17.6,
      p: 42.1,
      s: 24
    },
    pregnant_11m: {
      ca: 57.6,
      cl: 65.6,
      cp: 1429,
      de: 34.2,
      k: 41.4,
      lys: 61.4,
      mg: 12.3,
      na: 17.6,
      p: 42.1,
      s: 24
    },
    pregnant_1m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_2m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_3m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_4m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_5m: {
      ca: 32,
      cl: 64,
      cp: 1096,
      de: 27.4,
      k: 40,
      lys: 47.2,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_6m: {
      ca: 32,
      cl: 64,
      cp: 1126,
      de: 27.8,
      k: 40,
      lys: 48.5,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_7m: {
      ca: 44.8,
      cl: 64,
      cp: 1166,
      de: 28.6,
      k: 40,
      lys: 50.1,
      mg: 12.2,
      na: 16,
      p: 32,
      s: 24
    },
    pregnant_8m: {
      ca: 44.8,
      cl: 64,
      cp: 1214,
      de: 29.6,
      k: 40,
      lys: 52.3,
      mg: 12.2,
      na: 16,
      p: 32,
      s: 24
    },
    pregnant_9m: {
      ca: 57.6,
      cl: 65.6,
      cp: 1275,
      de: 30.7,
      k: 41.4,
      lys: 54.9,
      mg: 12.3,
      na: 17.6,
      p: 42.1,
      s: 24
    },
    stallions_breeding: {
      ca: 48,
      cl: 74.6,
      cp: 1262,
      de: 34.9,
      k: 45.6,
      lys: 54.2,
      mg: 15.2,
      na: 22.2,
      p: 28.8,
      s: 24
    },
    stallions_nonbreeding: {
      ca: 32,
      cl: 64,
      cp: 1152,
      de: 29.1,
      k: 40,
      lys: 49.6,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    working_heavy: {
      ca: 64,
      cl: 106.4,
      cp: 1379,
      de: 42.6,
      k: 62.4,
      lys: 59.4,
      mg: 24,
      na: 40.8,
      p: 46.4,
      s: 30.1
    },
    working_light: {
      ca: 48,
      cl: 74.6,
      cp: 1118,
      de: 32,
      k: 45.6,
      lys: 48.2,
      mg: 15.2,
      na: 22.2,
      p: 28.8,
      s: 24
    },
    working_moderate: {
      ca: 56,
      cl: 85.3,
      cp: 1229,
      de: 37.3,
      k: 51.2,
      lys: 52.8,
      mg: 18.4,
      na: 28.5,
      p: 33.6,
      s: 27
    },
    working_very_heavy: {
      ca: 64,
      cl: 148.8,
      cp: 1606,
      de: 55.2,
      k: 84.8,
      lys: 69.1,
      mg: 24,
      na: 65.6,
      p: 46.4,
      s: 30.1
    }
  },
  "900": {
    adult_average: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    adult_high: {
      ca: 36,
      cl: 72,
      cp: 1296,
      de: 32.7,
      k: 45,
      lys: 55.7,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    adult_minimum: {
      ca: 36,
      cl: 72,
      cp: 972,
      de: 27.3,
      k: 45,
      lys: 41.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    lactating_1m: {
      ca: 106.4,
      cl: 81.9,
      cp: 2763,
      de: 54.4,
      k: 86.1,
      lys: 152.6,
      mg: 20.1,
      na: 23,
      p: 68.9,
      s: 33.8
    },
    lactating_2m: {
      ca: 106,
      cl: 81.9,
      cp: 2754,
      de: 54.3,
      k: 85.8,
      lys: 152,
      mg: 20.1,
      na: 23,
      p: 68.6,
      s: 33.8
    },
    lactating_3m: {
      ca: 100.6,
      cl: 81.9,
      cp: 2642,
      de: 52.4,
      k: 82.7,
      lys: 144.5,
      mg: 19.6,
      na: 22.6,
      p: 64.9,
      s: 33.8
    },
    lactating_4m: {
      ca: 75,
      cl: 81.9,
      cp: 2516,
      de: 50.3,
      k: 64.5,
      lys: 136.2,
      mg: 19,
      na: 21.4,
      p: 47.1,
      s: 33.8
    },
    lactating_5m: {
      ca: 71.1,
      cl: 81.9,
      cp: 2394,
      de: 48.3,
      k: 62.6,
      lys: 128.2,
      mg: 18.4,
      na: 21.1,
      p: 44.4,
      s: 33.8
    },
    lactating_6m: {
      ca: 67.4,
      cl: 81.9,
      cp: 2277,
      de: 46.3,
      k: 60.7,
      lys: 120.5,
      mg: 15.7,
      na: 20.7,
      p: 41.8,
      s: 33.8
    },
    pregnant_10m: {
      ca: 64.8,
      cl: 73.8,
      cp: 1514,
      de: 36.4,
      k: 46.5,
      lys: 65.1,
      mg: 13.8,
      na: 19.8,
      p: 47.3,
      s: 27
    },
    pregnant_11m: {
      ca: 64.8,
      cl: 73.8,
      cp: 1607,
      de: 38.5,
      k: 46.5,
      lys: 69.1,
      mg: 13.8,
      na: 19.8,
      p: 47.3,
      s: 27
    },
    pregnant_1m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_2m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_3m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_4m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_5m: {
      ca: 36,
      cl: 72,
      cp: 1233,
      de: 30.8,
      k: 45,
      lys: 53,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_6m: {
      ca: 36,
      cl: 72,
      cp: 1267,
      de: 31.4,
      k: 45,
      lys: 54.5,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_7m: {
      ca: 50.4,
      cl: 72,
      cp: 1311,
      de: 32.2,
      k: 45,
      lys: 56.4,
      mg: 13.7,
      na: 18,
      p: 36,
      s: 27
    },
    pregnant_8m: {
      ca: 50.4,
      cl: 72,
      cp: 1367,
      de: 33.3,
      k: 45,
      lys: 58.8,
      mg: 13.7,
      na: 18,
      p: 36,
      s: 27
    },
    pregnant_9m: {
      ca: 64.8,
      cl: 73.8,
      cp: 1434,
      de: 34.6,
      k: 46.5,
      lys: 61.7,
      mg: 13.8,
      na: 19.8,
      p: 47.3,
      s: 27
    },
    stallions_breeding: {
      ca: 54,
      cl: 83.9,
      cp: 1421,
      de: 39.2,
      k: 51.3,
      lys: 61.1,
      mg: 17.1,
      na: 25,
      p: 32.4,
      s: 27
    },
    stallions_nonbreeding: {
      ca: 36,
      cl: 72,
      cp: 1296,
      de: 32.7,
      k: 45,
      lys: 55.7,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    working_heavy: {
      ca: 72,
      cl: 119.7,
      cp: 1551,
      de: 48,
      k: 72,
      lys: 66.7,
      mg: 27,
      na: 45.9,
      p: 52.2,
      s: 33.8
    },
    working_light: {
      ca: 54,
      cl: 83.9,
      cp: 1259,
      de: 36,
      k: 51.3,
      lys: 54.1,
      mg: 17.1,
      na: 25,
      p: 32.4,
      s: 27
    },
    working_moderate: {
      ca: 63,
      cl: 95.9,
      cp: 1382,
      de: 42,
      k: 57.6,
      lys: 59.4,
      mg: 20.7,
      na: 32,
      p: 37.8,
      s: 30.4
    },
    working_very_heavy: {
      ca: 72,
      cl: 167.4,
      cp: 1808,
      de: 62.1,
      k: 95.4,
      lys: 77.7,
      mg: 27,
      na: 73.8,
      p: 52.2,
      s: 33.8
    }
  }
};

// calc/animal-status/horse/definitions.ts
function loadHorseStatusDefinitions() {
  const definitions = {};
  for (const [, statuses] of Object.entries(requirements_default)) {
    for (const [statusId, definition] of Object.entries(statuses)) {
      if (!(statusId in definitions)) {
        definitions[statusId] = definition;
      }
    }
  }
  return definitions;
}
var HORSE_STATUS_IDS = Object.keys(loadHorseStatusDefinitions());
// calc/workflow/trace/trace-context.ts
var DEFAULT_RECORDING_POLICY = {
  enabled: false,
  redactFields: new Set,
  redactValues: false,
  allowScientificInputs: false,
  maxEvents: 1e4,
  strictIntegrity: false
};
function generateId() {
  return crypto.randomUUID();
}
function createChildContext(parent, childWorkflowId, overrides) {
  const policy = {
    ...parent.recordingPolicy,
    ...overrides?.recordingPolicy ?? {}
  };
  return {
    traceId: parent.traceId,
    workflowId: childWorkflowId,
    executionId: overrides?.executionId ?? generateId(),
    parentExecutionId: parent.executionId,
    enabled: policy.enabled,
    recordingPolicy: policy,
    collector: parent.collector
  };
}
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
  const safeValue = redactValue(context.recordingPolicy, options.key ?? options.valueId, options.actualValue);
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
function canonicalProvenance(fields) {
  return {
    category: "canonical",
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
function derivedProvenance(fields) {
  return {
    category: "derived",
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
    substitutedData[symbol] = redactValue(context.recordingPolicy, valueId, options.substitutedValues.get(symbol) ?? value);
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
    finalResult: redactValue(context.recordingPolicy, finalValueId, options.finalResult),
    outputUnit: options.outputUnit
  };
  return context.collector.add({
    eventId: crypto.randomUUID(),
    traceId: context.traceId,
    executionId: context.executionId,
    parentExecutionId: context.parentExecutionId,
    stepId: options.stepId,
    sequence: context.collector.getEventCount(),
    timestamp: new Date().toISOString(),
    category: "calculation",
    type: "calculation.completed",
    status: "completed",
    data,
    values: [],
    lineage: []
  });
}
// calc/animal-status/horse/resolver.ts
function resolveGrowing(params, age) {
  let statusId;
  if (age <= 4) {
    statusId = "growing_4m";
  } else if (age <= 6) {
    statusId = "growing_6m";
  } else if (age <= 12) {
    statusId = "growing_12m";
  } else if (age <= 18) {
    if (params.workIntensity === undefined) {
      statusId = "growing_18m";
    } else if (params.workIntensity === "light") {
      statusId = "growing_18m_light";
    } else if (params.workIntensity === "moderate") {
      statusId = "growing_18m_moderate";
    } else {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: `Work intensity "${params.workIntensity}" is not applicable for growing animals aged 13-18 months. Only "light" and "moderate" are supported.`,
        field: "workIntensity"
      });
    }
  } else if (age === 24) {
    if (params.workIntensity !== undefined) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "workIntensity is not applicable for growing animals aged exactly 24 months.",
        field: "workIntensity"
      });
    }
    statusId = "growing_24m";
  } else {
    if (params.workIntensity === undefined) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
        message: "workIntensity is required to resolve growing status for animals aged 19-23 months, " + "but cannot be derived from the six input fields.",
        field: "workIntensity",
        parameterDetails: {
          age,
          possibleStatuses: [
            "growing_24m",
            "growing_24m_light",
            "growing_24m_moderate",
            "growing_24m_heavy",
            "growing_24m_very_heavy"
          ]
        }
      });
    }
    switch (params.workIntensity) {
      case "light":
        statusId = "growing_24m_light";
        break;
      case "moderate":
        statusId = "growing_24m_moderate";
        break;
      case "heavy":
        statusId = "growing_24m_heavy";
        break;
      case "very_heavy":
        statusId = "growing_24m_very_heavy";
        break;
    }
  }
  return { statusId, metadata: { ageInMonths: age, pathway: "growing" } };
}
function resolveAdultWorker(params) {
  if (params.workIntensity === undefined) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
      message: "workIntensity is required when productionCategory is 'worker' but " + "cannot be derived from the six input fields.",
      field: "workIntensity"
    });
  }
  return {
    statusId: `working_${params.workIntensity}`,
    metadata: { pathway: "working", workIntensity: params.workIntensity }
  };
}
function resolveAdultMaintained(params) {
  if (params.maintenanceLevel === undefined) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
      message: "maintenanceLevel is required when productionCategory is 'maintained' but " + "cannot be derived from the six input fields.",
      field: "maintenanceLevel"
    });
  }
  return {
    statusId: `adult_${params.maintenanceLevel}`,
    metadata: {
      pathway: "maintained",
      maintenanceLevel: params.maintenanceLevel
    }
  };
}
function resolveAdultBreeder(params) {
  const { sex } = params;
  const breedingStatus = params.breedingStatus;
  const pregnancyMonth = params.pregnancyMonth ?? params.pregnantMonth;
  const lactationMonth = params.lactationMonth ?? params.lactatingMonth;
  let isBreeding = params.isBreeding;
  let pregMonth = pregnancyMonth;
  let lacMonth = lactationMonth;
  if (breedingStatus !== undefined) {
    if (breedingStatus === "breeding") {
      if (sex !== "male") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: "A female horse cannot receive a stallion breeding status.",
          field: "breedingStatus"
        });
      }
      isBreeding = true;
    } else if (breedingStatus === "nonbreeding") {
      if (sex !== "male") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: "A female horse cannot receive a stallion breeding status.",
          field: "breedingStatus"
        });
      }
      isBreeding = false;
    } else if (breedingStatus === "pregnant") {
      if (sex !== "female") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: "A male horse cannot be classified as pregnant or lactating.",
          field: "breedingStatus"
        });
      }
      if (pregnancyMonth === undefined) {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
          message: "pregnancyMonth is required when breedingStatus is pregnant but " + "cannot be derived from the six input fields.",
          field: "pregnancyMonth"
        });
      }
      pregMonth = pregnancyMonth;
    } else if (breedingStatus === "lactating") {
      if (sex !== "female") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: "A male horse cannot be classified as pregnant or lactating.",
          field: "breedingStatus"
        });
      }
      if (lactationMonth === undefined) {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
          message: "lactationMonth is required when breedingStatus is lactating but " + "cannot be derived from the six input fields.",
          field: "lactationMonth"
        });
      }
      lacMonth = lactationMonth;
    }
    if (params.isBreeding !== undefined && params.isBreeding !== isBreeding) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "isBreeding conflicts with breedingStatus.",
        field: "isBreeding"
      });
    }
    if (params.pregnantMonth !== undefined && params.pregnantMonth !== pregMonth) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "pregnantMonth conflicts with breedingStatus.",
        field: "pregnantMonth"
      });
    }
    if (params.lactatingMonth !== undefined && params.lactatingMonth !== lacMonth) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "lactatingMonth conflicts with breedingStatus.",
        field: "lactatingMonth"
      });
    }
  }
  if (sex === "male") {
    if (isBreeding === undefined) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
        message: "isBreeding is required for male breeding animals but cannot be " + "derived from the six input fields.",
        field: "isBreeding"
      });
    }
    const statusId = isBreeding ? "stallions_breeding" : "stallions_nonbreeding";
    return {
      statusId,
      metadata: {
        pathway: "breeder",
        sex: "male",
        isBreeding
      }
    };
  }
  if (sex === "female") {
    if (pregMonth !== undefined && lacMonth !== undefined) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Cannot be both pregnant and lactating at the same time.",
        field: "pregnantMonth",
        parameterDetails: { lactatingMonth: lacMonth }
      });
    }
    if (pregMonth !== undefined) {
      const statusId = `pregnant_${pregMonth}m`;
      return {
        statusId,
        metadata: {
          pathway: "breeder",
          sex: "female",
          pregnantMonth: pregMonth
        }
      };
    }
    if (lacMonth !== undefined) {
      const statusId = `lactating_${lacMonth}m`;
      return {
        statusId,
        metadata: {
          pathway: "breeder",
          sex: "female",
          lactatingMonth: lacMonth
        }
      };
    }
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
      message: "pregnantMonth or lactatingMonth is required for female breeding animals " + "but cannot be derived from the six input fields.",
      field: "pregnantMonth"
    });
  }
  if (sex === "gelding") {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      message: "Geldings cannot be classified as breeders.",
      field: "sex"
    });
  }
  throw new AnimalStatusError({
    code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
    message: `Unknown sex: ${String(sex)}`,
    field: "sex"
  });
}
function validateCrossFieldConstraints(params) {
  const { ageInMonths, productionCategory } = params;
  if (ageInMonths === undefined) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "ageInMonths is required.",
      field: "ageInMonths"
    });
  }
  if (ageInMonths <= 24) {
    const issues = [];
    const checkField = (field, value) => {
      if (value !== undefined) {
        issues.push({
          field,
          code: "INVALID_FIELD_FOR_GROWING_ANIMAL",
          message: `${field} is not applicable for growing animals (age <= 24 months).`
        });
      }
    };
    checkField("productionCategory", productionCategory);
    checkField("maintenanceLevel", params.maintenanceLevel);
    checkField("isBreeding", params.isBreeding);
    checkField("pregnantMonth", params.pregnantMonth);
    checkField("lactatingMonth", params.lactatingMonth);
    checkField("breedingStatus", params.breedingStatus);
    checkField("pregnancyMonth", params.pregnancyMonth);
    checkField("lactationMonth", params.lactationMonth);
    if (ageInMonths === 24 && params.workIntensity !== undefined) {
      issues.push({
        field: "workIntensity",
        code: "INVALID_FIELD_FOR_GROWING_ANIMAL",
        message: "workIntensity is not applicable for growing animals aged exactly 24 months."
      });
    }
    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Adult-only fields supplied for a growing animal.",
        parameterDetails: { issues }
      });
    }
    return;
  }
  if (productionCategory === "worker") {
    const issues = [];
    const add = (field, message) => {
      issues.push({ field, code: "INVALID_FIELD_FOR_WORKER", message });
    };
    if (params.maintenanceLevel !== undefined) {
      add("maintenanceLevel", "maintenanceLevel is not applicable when productionCategory is 'worker'.");
    }
    if (params.isBreeding !== undefined) {
      add("isBreeding", "isBreeding is not applicable when productionCategory is 'worker'.");
    }
    if (params.pregnantMonth !== undefined) {
      add("pregnantMonth", "pregnantMonth is not applicable when productionCategory is 'worker'.");
    }
    if (params.lactatingMonth !== undefined) {
      add("lactatingMonth", "lactatingMonth is not applicable when productionCategory is 'worker'.");
    }
    if (params.breedingStatus !== undefined) {
      add("breedingStatus", "breedingStatus is not applicable when productionCategory is 'worker'.");
    }
    if (params.pregnancyMonth !== undefined) {
      add("pregnancyMonth", "pregnancyMonth is not applicable when productionCategory is 'worker'.");
    }
    if (params.lactationMonth !== undefined) {
      add("lactationMonth", "lactationMonth is not applicable when productionCategory is 'worker'.");
    }
    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Contradictory fields supplied for worker production category.",
        parameterDetails: { issues }
      });
    }
  }
  if (productionCategory === "maintained") {
    const issues = [];
    const add = (field, message) => {
      issues.push({ field, code: "INVALID_FIELD_FOR_MAINTAINED", message });
    };
    if (params.workIntensity !== undefined) {
      add("workIntensity", "workIntensity is not applicable when productionCategory is 'maintained'.");
    }
    if (params.isBreeding !== undefined) {
      add("isBreeding", "isBreeding is not applicable when productionCategory is 'maintained'.");
    }
    if (params.pregnantMonth !== undefined) {
      add("pregnantMonth", "pregnantMonth is not applicable when productionCategory is 'maintained'.");
    }
    if (params.lactatingMonth !== undefined) {
      add("lactatingMonth", "lactatingMonth is not applicable when productionCategory is 'maintained'.");
    }
    if (params.breedingStatus !== undefined) {
      add("breedingStatus", "breedingStatus is not applicable when productionCategory is 'maintained'.");
    }
    if (params.pregnancyMonth !== undefined) {
      add("pregnancyMonth", "pregnancyMonth is not applicable when productionCategory is 'maintained'.");
    }
    if (params.lactationMonth !== undefined) {
      add("lactationMonth", "lactationMonth is not applicable when productionCategory is 'maintained'.");
    }
    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Contradictory fields supplied for maintained production category.",
        parameterDetails: { issues }
      });
    }
  }
  if (productionCategory === "breeder") {
    const { sex } = params;
    const issues = [];
    const add = (field, code, message) => {
      issues.push({ field, code, message });
    };
    if (sex === "male") {
      if (params.pregnantMonth !== undefined) {
        add("pregnantMonth", "INVALID_FIELD_FOR_MALE", "pregnantMonth is not applicable to male horses.");
      }
      if (params.lactatingMonth !== undefined) {
        add("lactatingMonth", "INVALID_FIELD_FOR_MALE", "lactatingMonth is not applicable to male horses.");
      }
      if (params.pregnancyMonth !== undefined) {
        add("pregnancyMonth", "INVALID_FIELD_FOR_MALE", "pregnancyMonth is not applicable to male horses.");
      }
      if (params.lactationMonth !== undefined) {
        add("lactationMonth", "INVALID_FIELD_FOR_MALE", "lactationMonth is not applicable to male horses.");
      }
      if (params.breedingStatus !== undefined && (params.breedingStatus === "pregnant" || params.breedingStatus === "lactating")) {
        add("breedingStatus", "INVALID_FIELD_FOR_MALE", "breedingStatus pregnant or lactating is not applicable to male horses.");
      }
      if (params.workIntensity !== undefined) {
        add("workIntensity", "INVALID_FIELD_FOR_BREEDER", "workIntensity is not applicable when productionCategory is 'breeder'.");
      }
      if (params.maintenanceLevel !== undefined) {
        add("maintenanceLevel", "INVALID_FIELD_FOR_BREEDER", "maintenanceLevel is not applicable when productionCategory is 'breeder'.");
      }
    }
    if (sex === "female") {
      if (params.isBreeding !== undefined) {
        add("isBreeding", "INVALID_FIELD_FOR_FEMALE", "isBreeding is not applicable to female horses.");
      }
      if (params.breedingStatus !== undefined && (params.breedingStatus === "breeding" || params.breedingStatus === "nonbreeding")) {
        add("breedingStatus", "INVALID_FIELD_FOR_FEMALE", "breedingStatus breeding or nonbreeding is not applicable to female horses.");
      }
      if (params.workIntensity !== undefined) {
        add("workIntensity", "INVALID_FIELD_FOR_BREEDER", "workIntensity is not applicable when productionCategory is 'breeder'.");
      }
      if (params.maintenanceLevel !== undefined) {
        add("maintenanceLevel", "INVALID_FIELD_FOR_BREEDER", "maintenanceLevel is not applicable when productionCategory is 'breeder'.");
      }
    }
    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Contradictory fields supplied for breeder production category.",
        parameterDetails: { issues }
      });
    }
  }
}
function resolveHorseStatus(parameters, traceContext) {
  const normalizedParams = { ...parameters };
  if (normalizedParams.age !== undefined && normalizedParams.ageInMonths === undefined) {
    normalizedParams.ageInMonths = normalizedParams.age;
    delete normalizedParams.age;
  }
  const parseResult = HorseParameterSchema.safeParse(normalizedParams);
  if (!parseResult.success) {
    const issues = parseResult.error.issues.map((issue) => ({
      field: issue.path.join("."),
      code: issue.code,
      message: issue.message
    }));
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      message: "Horse parameter validation failed.",
      parameterDetails: { issues }
    });
  }
  const params = parseResult.data;
  if (typeof params.ageInMonths === "number" && params.ageInMonths > 24 && params.productionCategory === undefined && params.working !== undefined) {
    params.productionCategory = params.working ? "worker" : "maintained";
  }
  validateCrossFieldConstraints(params);
  const { ageInMonths, productionCategory } = params;
  if (ageInMonths === undefined) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "ageInMonths is required.",
      field: "ageInMonths"
    });
  }
  let resolution;
  if (ageInMonths <= 24) {
    resolution = resolveGrowing(params, ageInMonths);
  } else {
    if (productionCategory === undefined) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
        message: "Cannot determine production category from the six input fields. " + "Provide productionCategory explicitly (worker/maintained/breeder).",
        field: "productionCategory"
      });
    }
    switch (productionCategory) {
      case "worker":
        resolution = resolveAdultWorker(params);
        break;
      case "maintained":
        resolution = resolveAdultMaintained(params);
        break;
      case "breeder":
        resolution = resolveAdultBreeder(params);
        break;
      default:
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: `Unknown production category: ${String(productionCategory)}`,
          field: "productionCategory"
        });
    }
  }
  if (traceContext && isTracingEnabled(traceContext)) {
    const operands = new Map([
      ["ageInMonths", params.ageInMonths],
      ["productionCategory", params.productionCategory],
      ["workIntensity", params.workIntensity],
      ["maintenanceLevel", params.maintenanceLevel],
      ["sex", params.sex],
      ["isBreeding", params.isBreeding],
      ["breedingStatus", params.breedingStatus],
      ["pregnantMonth", params.pregnantMonth],
      ["lactatingMonth", params.lactatingMonth],
      ["pregnancyMonth", params.pregnancyMonth],
      ["lactationMonth", params.lactationMonth]
    ]);
    recordCalculation({
      context: traceContext,
      stepId: "ANIMAL_STATUS-06",
      formulaId: "ANIMAL_STATUS-FORMULA-01",
      expression: "statusId = resolveHorseStatus(speciesParams)",
      operands,
      substitutedValues: operands,
      intermediateResults: [],
      finalResult: resolution.statusId,
      outputUnit: undefined,
      producingStepId: "ANIMAL_STATUS-06"
    });
  }
  return resolution;
}
var horseResolverConfig = {
  species: "horse",
  parameterSchema: HorseParameterSchema,
  requiredParameters: ["ageInMonths"],
  optionalParameters: [
    "productionCategory",
    "workIntensity",
    "maintenanceLevel",
    "sex",
    "isBreeding",
    "pregnantMonth",
    "lactatingMonth",
    "breedingStatus",
    "pregnancyMonth",
    "lactationMonth"
  ],
  resolveStatusId: resolveHorseStatus,
  loadDefinitions: loadHorseStatusDefinitions
};

// calc/animal-status/horse/index.ts
function registerHorseResolver() {
  speciesResolverRegistry.register(horseResolverConfig);
}
// calc/animal-status/engine.ts
function resolveAnimalStatus(input, traceContext) {
  const enabled = isTracingEnabled(traceContext);
  const rawInput = input;
  const species = typeof rawInput.species === "string" ? rawInput.species : undefined;
  const season = rawInput.season;
  const weightKg = rawInput.weightKg;
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "workflow",
      type: "workflow.started",
      status: "started",
      data: {
        workflowId: "ANIMAL_STATUS",
        title: "Animal Status Resolution",
        inputs: { species, season, weightKg }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:input:animal",
      actualValue: input,
      type: typeof input,
      key: "animalInput",
      provenance: runtimeProvenance({
        sourceName: "caller input",
        field: "AnimalStatusInput"
      }),
      producingStepId: "ANIMAL_STATUS-01"
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-01",
        title: "Validate generic input structure",
        input: { species, season, weightKg }
      }
    });
  }
  const genericResult = SharedInputSchema.safeParse(input);
  if (!genericResult.success) {
    const issues = genericResult.error.issues.map((issue) => ({
      field: issue.path.join("."),
      code: issue.code,
      message: issue.message
    }));
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-01",
        sequence: traceContext.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-01",
          validationIssues: issues
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_PARAMETERS,
          message: "Generic input validation failed.",
          stepId: "ANIMAL_STATUS-01",
          executionId: traceContext.executionId,
          terminated: true,
          diagnosticContext: { issues }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "Generic input validation failed.",
      parameterDetails: { issues }
    });
  }
  const validated = genericResult.data;
  const vSpecies = validated.species;
  const vSeason = validated.season;
  const vWeightKg = validated.weightKg;
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-01",
        output: "validated input",
        validatedInput: {
          species: vSpecies,
          season: vSeason,
          weightKg: vWeightKg
        }
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-02",
        title: "Validate six-field contract fields",
        input: {
          age: rawInput.age,
          sex: rawInput.sex,
          working: rawInput.working
        }
      }
    });
  }
  const sixFieldIssues = [];
  const age = rawInput.age;
  const usingSixFieldContract = age !== undefined;
  if (usingSixFieldContract && (typeof age !== "number" || !Number.isFinite(age) || age < 0)) {
    sixFieldIssues.push({
      field: "age",
      code: "INVALID_AGE",
      message: "age must be a non-negative finite number."
    });
  }
  const sex = rawInput.sex;
  if (usingSixFieldContract && sex !== "male" && sex !== "female") {
    sixFieldIssues.push({
      field: "sex",
      code: "INVALID_SEX",
      message: 'sex must be "male" or "female".'
    });
  }
  const working = rawInput.working;
  if (usingSixFieldContract && typeof working !== "boolean") {
    sixFieldIssues.push({
      field: "working",
      code: "INVALID_WORKING",
      message: "working must be a boolean."
    });
  }
  if (sixFieldIssues.length > 0) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-02",
        sequence: traceContext.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-02",
          validationIssues: sixFieldIssues
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_PARAMETERS,
          message: "Six-field contract validation failed.",
          stepId: "ANIMAL_STATUS-02",
          executionId: traceContext.executionId,
          terminated: true,
          diagnosticContext: { issues: sixFieldIssues }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "Six-field contract validation failed.",
      parameterDetails: { issues: sixFieldIssues }
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-02",
        output: "species parameters extracted",
        speciesParams: { ...rawInput }
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-03",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-03",
        title: "Lookup species registration",
        input: { species: vSpecies }
      }
    });
  }
  const resolver = speciesResolverRegistry.get(vSpecies);
  if (!resolver) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-03",
        sequence: traceContext.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-03",
          species: vSpecies,
          registeredSpecies: speciesResolverRegistry.listSpecies()
        },
        error: {
          category: "lookup",
          code: AnimalStatusErrorCode.UNREGISTERED_SPECIES,
          message: `No resolver registered for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-03",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.UNREGISTERED_SPECIES,
      message: `No resolver registered for species "${vSpecies}".`,
      species: vSpecies
    });
  }
  if (enabled) {
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:lookup:resolver",
      actualValue: { species: vSpecies, hasResolver: true },
      type: "object",
      key: "resolver",
      provenance: canonicalProvenance({
        sourceName: "speciesResolverRegistry",
        sourcePath: "packages/core/calc/animal-status/registry.ts",
        provider: "SpeciesResolverRegistry",
        lookupKey: vSpecies
      }),
      producingStepId: "ANIMAL_STATUS-03",
      consumingStepIds: ["ANIMAL_STATUS-04", "ANIMAL_STATUS-05"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-03",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-03",
        output: "species resolver",
        species: vSpecies
      }
    });
  }
  const speciesParams = {};
  for (const [key, value] of Object.entries(rawInput)) {
    if (key !== "species" && key !== "season" && key !== "weightKg") {
      speciesParams[key] = value;
    }
  }
  if (speciesParams.age !== undefined && speciesParams.ageInMonths === undefined) {
    speciesParams.ageInMonths = speciesParams.age;
    delete speciesParams.age;
  }
  const ageInMonths = speciesParams.ageInMonths;
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-04",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-04",
        title: "Enforce minimum formulation age",
        input: { ageInMonths }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:input:ageInMonths",
      actualValue: ageInMonths,
      type: typeof ageInMonths,
      unit: "months",
      key: "ageInMonths",
      provenance: runtimeProvenance({
        sourceName: "species parameters (from caller input)",
        field: "ageInMonths",
        unit: "months"
      }),
      producingStepId: "ANIMAL_STATUS-04"
    });
  }
  if (typeof ageInMonths === "number" && Number.isFinite(ageInMonths) && ageInMonths >= 0 && ageInMonths < MINIMUM_FORMULATION_AGE_MONTHS) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-04",
        sequence: traceContext.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.rejected",
        status: "rejected",
        data: {
          stepId: "ANIMAL_STATUS-04",
          receivedAgeInMonths: ageInMonths,
          minimumAgeInMonths: MINIMUM_FORMULATION_AGE_MONTHS,
          reason: "Animals younger than 4 months are not eligible for feed formulation."
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
          message: `Animal is younger than the minimum formulation age (${ageInMonths} months < ${MINIMUM_FORMULATION_AGE_MONTHS} months). Animals younger than 4 months are not eligible for feed formulation.`,
          stepId: "ANIMAL_STATUS-04",
          executionId: traceContext.executionId,
          terminated: true,
          parameterDetails: {
            receivedAgeInMonths: ageInMonths,
            minimumAgeInMonths: MINIMUM_FORMULATION_AGE_MONTHS,
            reason: "Animals younger than 4 months are not eligible for feed formulation."
          }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
      message: `Animal is younger than the minimum formulation age ` + `(${ageInMonths} months < ${MINIMUM_FORMULATION_AGE_MONTHS} months). ` + "Animals younger than 4 months are not eligible for feed formulation.",
      species: vSpecies,
      field: "ageInMonths",
      parameterDetails: {
        receivedAgeInMonths: ageInMonths,
        minimumAgeInMonths: MINIMUM_FORMULATION_AGE_MONTHS,
        reason: "Animals younger than 4 months are not eligible for feed formulation."
      }
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-04",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-04",
        output: "age cleared",
        ageInMonths
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-05",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-05",
        title: "Load authoritative definitions",
        input: { resolver: "loaded from registry" }
      }
    });
  }
  let definitions;
  try {
    definitions = resolver.loadDefinitions();
  } catch (error) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-05",
        sequence: traceContext.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-05",
          species: vSpecies,
          error: String(error)
        },
        error: {
          category: "lookup",
          code: AnimalStatusErrorCode.MISSING_DEFINITIONS,
          message: `Failed to load authoritative definitions for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-05",
          executionId: traceContext.executionId,
          terminated: true,
          parameterDetails: { error: String(error) }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.MISSING_DEFINITIONS,
      message: `Failed to load authoritative definitions for species "${vSpecies}".`,
      species: vSpecies,
      parameterDetails: { error: String(error) }
    });
  }
  if (!definitions || typeof definitions !== "object" || Object.keys(definitions).length === 0) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-05",
        sequence: traceContext.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-05",
          species: vSpecies,
          reason: "definitions empty or malformed"
        },
        error: {
          category: "lookup",
          code: AnimalStatusErrorCode.MALFORMED_DEFINITIONS,
          message: `Authoritative definitions for species "${vSpecies}" are empty or malformed.`,
          stepId: "ANIMAL_STATUS-05",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.MALFORMED_DEFINITIONS,
      message: `Authoritative definitions for species "${vSpecies}" are empty or malformed.`,
      species: vSpecies
    });
  }
  if (enabled) {
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:lookup:definitions",
      actualValue: {
        species: vSpecies,
        definitionCount: Object.keys(definitions).length,
        statusIds: Object.keys(definitions)
      },
      type: "object",
      key: "definitions",
      provenance: canonicalProvenance({
        sourceName: "Horse status definitions",
        sourcePath: "packages/core/calc/animal-status/horse/definitions.ts",
        provider: "loadHorseStatusDefinitions",
        datasetId: "HORSE_STATUS_IDS",
        species: "horse"
      }),
      producingStepId: "ANIMAL_STATUS-05",
      consumingStepIds: ["ANIMAL_STATUS-07"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-05",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-05",
        output: "authoritative definitions",
        definitionCount: Object.keys(definitions).length
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-06",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-06",
        title: "Delegate to species resolver",
        input: { speciesParams }
      }
    });
  }
  const missingRequired = resolver.requiredParameters.filter((p) => speciesParams[p] === undefined);
  if (missingRequired.length > 0) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-06",
        sequence: traceContext.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-06",
          missing: missingRequired
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.MISSING_REQUIRED_PARAMETER,
          message: `Missing required parameter(s) for species "${vSpecies}": ${missingRequired.join(", ")}.`,
          stepId: "ANIMAL_STATUS-06",
          executionId: traceContext.executionId,
          terminated: true,
          parameterDetails: { missing: missingRequired }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.MISSING_REQUIRED_PARAMETER,
      message: `Missing required parameter(s) for species "${vSpecies}": ${missingRequired.join(", ")}.`,
      species: vSpecies,
      field: missingRequired[0],
      parameterDetails: { missing: missingRequired }
    });
  }
  const paramResult = resolver.parameterSchema.safeParse(speciesParams);
  if (!paramResult.success) {
    const issues = paramResult.error.issues.map((issue) => ({
      field: issue.path.join("."),
      code: issue.code,
      message: issue.message
    }));
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-06",
        sequence: traceContext.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-06",
          validationIssues: issues
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_PARAMETERS,
          message: `Parameter validation failed for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-06",
          executionId: traceContext.executionId,
          terminated: true,
          diagnosticContext: { issues }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: `Parameter validation failed for species "${vSpecies}".`,
      species: vSpecies,
      parameterDetails: { issues }
    });
  }
  const validatedParams = paramResult.data;
  let statusId;
  let metadata;
  try {
    const resolution = resolver.resolveStatusId(validatedParams, traceContext);
    statusId = resolution.statusId;
    metadata = resolution.metadata;
  } catch (error) {
    if (error instanceof AnimalStatusError) {
      if (enabled) {
        traceContext.collector.add({
          eventId: crypto.randomUUID(),
          traceId: traceContext.traceId,
          executionId: traceContext.executionId,
          parentExecutionId: traceContext.parentExecutionId,
          stepId: "ANIMAL_STATUS-06",
          sequence: traceContext.collector.getEventCount(),
          timestamp: new Date().toISOString(),
          category: "step",
          type: "step.failed",
          status: "failed",
          data: {
            stepId: "ANIMAL_STATUS-06",
            species: vSpecies,
            errorCode: error.code,
            errorMessage: error.message,
            field: error.field,
            parameterDetails: error.parameterDetails
          },
          error: {
            category: "calculation",
            code: error.code,
            message: error.message,
            stepId: "ANIMAL_STATUS-06",
            executionId: traceContext.executionId,
            terminated: true,
            field: error.field,
            parameterDetails: error.parameterDetails
          }
        });
      }
      return buildError({
        code: error.code,
        message: error.message,
        species: error.species ?? vSpecies,
        field: error.field,
        parameterDetails: error.parameterDetails
      });
    }
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-06",
        sequence: traceContext.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-06",
          species: vSpecies,
          error: String(error)
        },
        error: {
          category: "calculation",
          code: AnimalStatusErrorCode.RESOLVER_ERROR,
          message: `Species resolver for "${vSpecies}" threw an error: ${String(error)}`,
          stepId: "ANIMAL_STATUS-06",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.RESOLVER_ERROR,
      message: `Species resolver for "${vSpecies}" threw an error: ${String(error)}`,
      species: vSpecies
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-06",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-06",
        output: { statusId, metadata }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:result:statusId",
      actualValue: statusId,
      type: "string",
      key: "statusId",
      provenance: derivedProvenance({
        sourceName: `species resolver:${vSpecies}`,
        producingStepId: "ANIMAL_STATUS-06",
        field: "statusId",
        species: vSpecies
      }),
      producingStepId: "ANIMAL_STATUS-06",
      consumingStepIds: ["ANIMAL_STATUS-07"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-07",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-07",
        title: "Verify status and return result",
        input: { statusId, hasDefinitions: !!definitions }
      }
    });
  }
  if (!(statusId in definitions)) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-07",
        sequence: traceContext.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-07",
          statusId,
          availableStatusIds: Object.keys(definitions)
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: `Calculated status "${statusId}" is not present in authoritative definitions for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-07",
          executionId: traceContext.executionId,
          terminated: true,
          parameterDetails: { calculatedStatusId: statusId }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      message: `Calculated status "${statusId}" is not present in authoritative definitions for species "${vSpecies}".`,
      species: vSpecies,
      field: "statusId",
      parameterDetails: { calculatedStatusId: statusId }
    });
  }
  const result = buildSuccess({
    species: vSpecies,
    statusId,
    statusDefinition: definitions[statusId],
    parametersUsed: validatedParams,
    metadata
  });
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-07",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-07",
        output: {
          success: true,
          species: vSpecies,
          statusId
        }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:output:result",
      actualValue: result,
      type: "object",
      key: "result",
      provenance: derivedProvenance({
        sourceName: "resolveAnimalStatus engine",
        producingStepId: "ANIMAL_STATUS-07",
        field: "result",
        species: vSpecies,
        status: statusId
      }),
      producingStepId: "ANIMAL_STATUS-07"
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "workflow",
      type: "workflow.completed",
      status: "completed",
      data: {
        workflowId: "ANIMAL_STATUS",
        output: { success: true, species: vSpecies, statusId }
      }
    });
  }
  return result;
}
function buildSuccess(data) {
  return {
    success: true,
    species: data.species,
    statusId: data.statusId,
    statusDefinition: data.statusDefinition,
    parametersUsed: data.parametersUsed,
    ...data.metadata ? { metadata: data.metadata } : {}
  };
}
function buildError(data) {
  return {
    success: false,
    code: data.code,
    message: data.message,
    ...data.species ? { species: data.species } : {},
    ...data.field ? { field: data.field } : {},
    ...data.parameterDetails ? { parameterDetails: data.parameterDetails } : {}
  };
}

// calc/animal-status/index.ts
registerHorseResolver();

// ../feed-data-horse/dist/index.js
var requirements = {
  "200": {
    "adult_average": {
      "ca": 8,
      "cl": 16,
      "cp": 252,
      "de": 6.7,
      "k": 10,
      "lys": 10.8,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "adult_high": {
      "ca": 8,
      "cl": 16,
      "cp": 288,
      "de": 7.3,
      "k": 10,
      "lys": 12.4,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "adult_minimum": {
      "ca": 8,
      "cl": 16,
      "cp": 216,
      "de": 6.1,
      "k": 10,
      "lys": 9.3,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "growing_12m": {
      "ca": 15.1,
      "cl": 10.6,
      "cp": 338,
      "de": 7.5,
      "k": 7,
      "lys": 14.5,
      "mg": 2.2,
      "na": 2.8,
      "p": 8.4,
      "s": 4.8
    },
    "growing_18m": {
      "ca": 14.8,
      "cl": 12.8,
      "cp": 320,
      "de": 7.7,
      "k": 8.1,
      "lys": 13.7,
      "mg": 2.5,
      "na": 3.2,
      "p": 8.2,
      "s": 5.8
    },
    "growing_18m_light": {
      "ca": 14.8,
      "cl": 14.8,
      "cp": 341,
      "de": 8.8,
      "k": 9.2,
      "lys": 14.7,
      "mg": 4.6,
      "na": 4.4,
      "p": 8.2,
      "s": 5.8
    },
    "growing_18m_moderate": {
      "ca": 14.8,
      "cl": 16.9,
      "cp": 362,
      "de": 10,
      "k": 10.3,
      "lys": 15.6,
      "mg": 4.6,
      "na": 5.6,
      "p": 8.2,
      "s": 5.8
    },
    "growing_24m": {
      "ca": 14.7,
      "cl": 14.2,
      "cp": 308,
      "de": 7.5,
      "k": 8.8,
      "lys": 13.2,
      "mg": 2.7,
      "na": 3.5,
      "p": 8.1,
      "s": 6.4
    },
    "growing_24m_heavy": {
      "ca": 14.7,
      "cl": 23.3,
      "cp": 387,
      "de": 11.2,
      "k": 13.6,
      "lys": 16.7,
      "mg": 5.2,
      "na": 8.8,
      "p": 8.1,
      "s": 6.4
    },
    "growing_24m_light": {
      "ca": 14.7,
      "cl": 16.4,
      "cp": 332,
      "de": 8.7,
      "k": 10,
      "lys": 14.3,
      "mg": 5.2,
      "na": 4.8,
      "p": 8.1,
      "s": 6.4
    },
    "growing_24m_moderate": {
      "ca": 14.7,
      "cl": 18.7,
      "cp": 355,
      "de": 9.9,
      "k": 11.2,
      "lys": 15.3,
      "mg": 5.2,
      "na": 6.2,
      "p": 8.1,
      "s": 6.4
    },
    "growing_24m_very_heavy": {
      "ca": 14.7,
      "cl": 32.4,
      "cp": 436,
      "de": 13,
      "k": 18.4,
      "lys": 18.8,
      "mg": 5.2,
      "na": 14.1,
      "p": 8.1,
      "s": 6.4
    },
    "growing_4m": {
      "ca": 15.6,
      "cl": 6.3,
      "cp": 268,
      "de": 5.3,
      "k": 4.4,
      "lys": 11.5,
      "mg": 1.4,
      "na": 1.7,
      "p": 8.7,
      "s": 2.5
    },
    "growing_6m": {
      "ca": 15.5,
      "cl": 8,
      "cp": 270,
      "de": 6.2,
      "k": 5.2,
      "lys": 11.6,
      "mg": 1.7,
      "na": 2,
      "p": 8.6,
      "s": 3.2
    },
    "lactating_1m": {
      "ca": 23.6,
      "cl": 18.2,
      "cp": 614,
      "de": 12.7,
      "k": 19.1,
      "lys": 33.9,
      "mg": 4.5,
      "na": 5.1,
      "p": 15.3,
      "s": 7.5
    },
    "lactating_2m": {
      "ca": 23.6,
      "cl": 18.2,
      "cp": 612,
      "de": 12.7,
      "k": 19.1,
      "lys": 33.8,
      "mg": 4.5,
      "na": 5.1,
      "p": 15.2,
      "s": 7.5
    },
    "lactating_3m": {
      "ca": 22.4,
      "cl": 18.2,
      "cp": 587,
      "de": 12.2,
      "k": 18.4,
      "lys": 32.1,
      "mg": 4.3,
      "na": 5,
      "p": 14.4,
      "s": 7.5
    },
    "lactating_4m": {
      "ca": 16.7,
      "cl": 18.2,
      "cp": 559,
      "de": 11.8,
      "k": 14.3,
      "lys": 30.3,
      "mg": 4.2,
      "na": 4.8,
      "p": 10.5,
      "s": 7.5
    },
    "lactating_5m": {
      "ca": 15.8,
      "cl": 18.2,
      "cp": 532,
      "de": 11.3,
      "k": 13.9,
      "lys": 28.5,
      "mg": 4.1,
      "na": 4.7,
      "p": 9.9,
      "s": 7.5
    },
    "lactating_6m": {
      "ca": 15,
      "cl": 18.2,
      "cp": 506,
      "de": 10.9,
      "k": 13.5,
      "lys": 26.8,
      "mg": 3.5,
      "na": 4.6,
      "p": 9.3,
      "s": 7.5
    },
    "pregnant_10m": {
      "ca": 14.4,
      "cl": 16.4,
      "cp": 336,
      "de": 8.1,
      "k": 10.3,
      "lys": 14.5,
      "mg": 3.1,
      "na": 4.4,
      "p": 10.5,
      "s": 6
    },
    "pregnant_11m": {
      "ca": 14.4,
      "cl": 16.4,
      "cp": 357,
      "de": 8.6,
      "k": 10.3,
      "lys": 15.4,
      "mg": 3.1,
      "na": 4.4,
      "p": 10.5,
      "s": 6
    },
    "pregnant_1m": {
      "ca": 8,
      "cl": 16,
      "cp": 252,
      "de": 6.7,
      "k": 10,
      "lys": 10.8,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "pregnant_2m": {
      "ca": 8,
      "cl": 16,
      "cp": 252,
      "de": 6.7,
      "k": 10,
      "lys": 10.8,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "pregnant_3m": {
      "ca": 8,
      "cl": 16,
      "cp": 252,
      "de": 6.7,
      "k": 10,
      "lys": 10.8,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "pregnant_4m": {
      "ca": 8,
      "cl": 16,
      "cp": 252,
      "de": 6.7,
      "k": 10,
      "lys": 10.8,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "pregnant_5m": {
      "ca": 8,
      "cl": 16,
      "cp": 274,
      "de": 6.8,
      "k": 10,
      "lys": 11.8,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "pregnant_6m": {
      "ca": 8,
      "cl": 16,
      "cp": 282,
      "de": 7,
      "k": 10,
      "lys": 12.1,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "pregnant_7m": {
      "ca": 11.2,
      "cl": 16,
      "cp": 291,
      "de": 7.2,
      "k": 10,
      "lys": 12.5,
      "mg": 3,
      "na": 4,
      "p": 8,
      "s": 6
    },
    "pregnant_8m": {
      "ca": 11.2,
      "cl": 16,
      "cp": 304,
      "de": 7.4,
      "k": 10,
      "lys": 13.1,
      "mg": 3,
      "na": 4,
      "p": 8,
      "s": 6
    },
    "pregnant_9m": {
      "ca": 14.4,
      "cl": 16.4,
      "cp": 319,
      "de": 7.7,
      "k": 10.3,
      "lys": 13.7,
      "mg": 3.1,
      "na": 4.4,
      "p": 10.5,
      "s": 6
    },
    "stallions_breeding": {
      "ca": 12,
      "cl": 18.7,
      "cp": 316,
      "de": 8.7,
      "k": 11.4,
      "lys": 13.6,
      "mg": 3.8,
      "na": 5.6,
      "p": 7.2,
      "s": 6
    },
    "stallions_nonbreeding": {
      "ca": 8,
      "cl": 16,
      "cp": 288,
      "de": 7.3,
      "k": 10,
      "lys": 12.4,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "working_heavy": {
      "ca": 16,
      "cl": 26.6,
      "cp": 345,
      "de": 10.7,
      "k": 15.6,
      "lys": 14.8,
      "mg": 6,
      "na": 10.2,
      "p": 11.6,
      "s": 7.5
    },
    "working_light": {
      "ca": 12,
      "cl": 18.7,
      "cp": 280,
      "de": 8,
      "k": 11.4,
      "lys": 12,
      "mg": 3.8,
      "na": 5.6,
      "p": 7.2,
      "s": 6
    },
    "working_moderate": {
      "ca": 14,
      "cl": 21.3,
      "cp": 307,
      "de": 9.3,
      "k": 12.8,
      "lys": 13.2,
      "mg": 4.6,
      "na": 7.1,
      "p": 8.4,
      "s": 6.8
    },
    "working_very_heavy": {
      "ca": 16,
      "cl": 37.2,
      "cp": 402,
      "de": 13.8,
      "k": 16.4,
      "lys": 17.3,
      "mg": 6,
      "na": 16.4,
      "p": 11.6,
      "s": 7.5
    }
  },
  "400": {
    "adult_average": {
      "ca": 16,
      "cl": 32,
      "cp": 504,
      "de": 13.3,
      "k": 20,
      "lys": 21.7,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "adult_high": {
      "ca": 16,
      "cl": 32,
      "cp": 576,
      "de": 14.5,
      "k": 20,
      "lys": 24.8,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "adult_minimum": {
      "ca": 16,
      "cl": 32,
      "cp": 432,
      "de": 12.1,
      "k": 20,
      "lys": 18.6,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "growing_12m": {
      "ca": 30.1,
      "cl": 21.2,
      "cp": 677,
      "de": 15,
      "k": 13.9,
      "lys": 29.1,
      "mg": 4.3,
      "na": 5.5,
      "p": 16.7,
      "s": 9.6
    },
    "growing_18m": {
      "ca": 29.6,
      "cl": 25.6,
      "cp": 639,
      "de": 15.4,
      "k": 16.2,
      "lys": 27.5,
      "mg": 4.9,
      "na": 6.4,
      "p": 16.5,
      "s": 11.6
    },
    "growing_18m_light": {
      "ca": 29.6,
      "cl": 29.7,
      "cp": 682,
      "de": 17.7,
      "k": 18.4,
      "lys": 29.3,
      "mg": 9.3,
      "na": 8.8,
      "p": 16.5,
      "s": 11.6
    },
    "growing_18m_moderate": {
      "ca": 29.6,
      "cl": 33.8,
      "cp": 725,
      "de": 20,
      "k": 20.5,
      "lys": 31.2,
      "mg": 9.3,
      "na": 11.2,
      "p": 16.5,
      "s": 11.6
    },
    "growing_24m": {
      "ca": 29.3,
      "cl": 28.3,
      "cp": 616,
      "de": 15,
      "k": 17.6,
      "lys": 26.5,
      "mg": 5.3,
      "na": 7,
      "p": 16.3,
      "s": 12.9
    },
    "growing_24m_heavy": {
      "ca": 29.3,
      "cl": 46.5,
      "cp": 775,
      "de": 22.3,
      "k": 27.2,
      "lys": 33.3,
      "mg": 10.3,
      "na": 17.7,
      "p": 16.3,
      "s": 12.9
    },
    "growing_24m_light": {
      "ca": 29.3,
      "cl": 32.9,
      "cp": 663,
      "de": 17.4,
      "k": 20,
      "lys": 28.5,
      "mg": 10.3,
      "na": 9.7,
      "p": 16.3,
      "s": 12.9
    },
    "growing_24m_moderate": {
      "ca": 29.3,
      "cl": 37.4,
      "cp": 710,
      "de": 19.9,
      "k": 22.4,
      "lys": 30.6,
      "mg": 10.3,
      "na": 12.3,
      "p": 16.3,
      "s": 12.9
    },
    "growing_24m_very_heavy": {
      "ca": 29.3,
      "cl": 64.7,
      "cp": 873,
      "de": 26,
      "k": 36.8,
      "lys": 37.5,
      "mg": 10.3,
      "na": 28.3,
      "p": 16.3,
      "s": 12.9
    },
    "growing_4m": {
      "ca": 31.3,
      "cl": 12.5,
      "cp": 535,
      "de": 10.6,
      "k": 8.8,
      "lys": 23,
      "mg": 2.9,
      "na": 3.4,
      "p": 17.4,
      "s": 5.1
    },
    "growing_6m": {
      "ca": 30.9,
      "cl": 16.1,
      "cp": 541,
      "de": 12.4,
      "k": 10.4,
      "lys": 23.3,
      "mg": 3.3,
      "na": 4,
      "p": 17.2,
      "s": 6.5
    },
    "lactating_1m": {
      "ca": 47.3,
      "cl": 36.4,
      "cp": 1228,
      "de": 25.4,
      "k": 38.3,
      "lys": 67.8,
      "mg": 8.9,
      "na": 10.2,
      "p": 30.6,
      "s": 15
    },
    "lactating_2m": {
      "ca": 47.1,
      "cl": 36.4,
      "cp": 1224,
      "de": 25.3,
      "k": 38.1,
      "lys": 67.5,
      "mg": 8.9,
      "na": 10.2,
      "p": 30.5,
      "s": 15
    },
    "lactating_3m": {
      "ca": 44.7,
      "cl": 36.4,
      "cp": 1174,
      "de": 24.5,
      "k": 36.7,
      "lys": 64.2,
      "mg": 8.7,
      "na": 10,
      "p": 28.8,
      "s": 15
    },
    "lactating_4m": {
      "ca": 33.3,
      "cl": 36.4,
      "cp": 1118,
      "de": 23.6,
      "k": 28.7,
      "lys": 60.5,
      "mg": 8.4,
      "na": 9.5,
      "p": 20.9,
      "s": 15
    },
    "lactating_5m": {
      "ca": 31.6,
      "cl": 36.4,
      "cp": 1064,
      "de": 22.7,
      "k": 27.8,
      "lys": 57,
      "mg": 8.2,
      "na": 9.4,
      "p": 19.7,
      "s": 15
    },
    "lactating_6m": {
      "ca": 30,
      "cl": 36.4,
      "cp": 1012,
      "de": 21.8,
      "k": 27,
      "lys": 53.5,
      "mg": 7,
      "na": 9.2,
      "p": 18.6,
      "s": 15
    },
    "pregnant_10m": {
      "ca": 28.8,
      "cl": 32.8,
      "cp": 673,
      "de": 16.2,
      "k": 20.7,
      "lys": 28.9,
      "mg": 6.1,
      "na": 8.8,
      "p": 21,
      "s": 12
    },
    "pregnant_11m": {
      "ca": 28.8,
      "cl": 32.8,
      "cp": 714,
      "de": 17.1,
      "k": 20.7,
      "lys": 30.7,
      "mg": 6.1,
      "na": 8.8,
      "p": 21,
      "s": 12
    },
    "pregnant_1m": {
      "ca": 16,
      "cl": 32,
      "cp": 504,
      "de": 13.3,
      "k": 20,
      "lys": 21.7,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "pregnant_2m": {
      "ca": 16,
      "cl": 32,
      "cp": 504,
      "de": 13.3,
      "k": 20,
      "lys": 21.7,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "pregnant_3m": {
      "ca": 16,
      "cl": 32,
      "cp": 504,
      "de": 13.3,
      "k": 20,
      "lys": 21.7,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "pregnant_4m": {
      "ca": 16,
      "cl": 32,
      "cp": 504,
      "de": 13.3,
      "k": 20,
      "lys": 21.7,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "pregnant_5m": {
      "ca": 16,
      "cl": 32,
      "cp": 548,
      "de": 13.7,
      "k": 20,
      "lys": 23.6,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "pregnant_6m": {
      "ca": 16,
      "cl": 32,
      "cp": 563,
      "de": 13.9,
      "k": 20,
      "lys": 24.2,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "pregnant_7m": {
      "ca": 22.4,
      "cl": 32,
      "cp": 583,
      "de": 14.3,
      "k": 20,
      "lys": 25.1,
      "mg": 6.1,
      "na": 8,
      "p": 16,
      "s": 12
    },
    "pregnant_8m": {
      "ca": 22.4,
      "cl": 32,
      "cp": 607,
      "de": 14.8,
      "k": 20,
      "lys": 26.1,
      "mg": 6.1,
      "na": 8,
      "p": 16,
      "s": 12
    },
    "pregnant_9m": {
      "ca": 28.8,
      "cl": 32.8,
      "cp": 637,
      "de": 15.4,
      "k": 20.7,
      "lys": 27.4,
      "mg": 6.1,
      "na": 8.8,
      "p": 21,
      "s": 12
    },
    "stallions_breeding": {
      "ca": 24,
      "cl": 37.3,
      "cp": 631,
      "de": 17.4,
      "k": 22.8,
      "lys": 27.1,
      "mg": 7.6,
      "na": 11.1,
      "p": 14.4,
      "s": 12
    },
    "stallions_nonbreeding": {
      "ca": 16,
      "cl": 32,
      "cp": 576,
      "de": 14.5,
      "k": 20,
      "lys": 24.8,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "working_heavy": {
      "ca": 32,
      "cl": 53.2,
      "cp": 689,
      "de": 21.3,
      "k": 31.2,
      "lys": 29.6,
      "mg": 12,
      "na": 20.4,
      "p": 23.2,
      "s": 15
    },
    "working_light": {
      "ca": 24,
      "cl": 37.3,
      "cp": 559,
      "de": 16,
      "k": 22.8,
      "lys": 24.1,
      "mg": 7.6,
      "na": 11.1,
      "p": 14.4,
      "s": 12
    },
    "working_moderate": {
      "ca": 28,
      "cl": 42.6,
      "cp": 614,
      "de": 18.6,
      "k": 25.6,
      "lys": 26.4,
      "mg": 9.2,
      "na": 14.2,
      "p": 16.8,
      "s": 13.5
    },
    "working_very_heavy": {
      "ca": 32,
      "cl": 74.4,
      "cp": 804,
      "de": 27.6,
      "k": 42.4,
      "lys": 34.6,
      "mg": 12,
      "na": 32.8,
      "p": 23.2,
      "s": 15
    }
  },
  "500": {
    "adult_average": {
      "ca": 20,
      "cl": 40,
      "cp": 630,
      "de": 16.7,
      "k": 25,
      "lys": 27.1,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "adult_high": {
      "ca": 20,
      "cl": 40,
      "cp": 720,
      "de": 18.2,
      "k": 25,
      "lys": 31,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "adult_minimum": {
      "ca": 20,
      "cl": 40,
      "cp": 540,
      "de": 15.2,
      "k": 25,
      "lys": 23.2,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "growing_12m": {
      "ca": 37.7,
      "cl": 26.5,
      "cp": 846,
      "de": 18.8,
      "k": 17.4,
      "lys": 36.4,
      "mg": 5.4,
      "na": 6.9,
      "p": 20.9,
      "s": 12
    },
    "growing_18m": {
      "ca": 37,
      "cl": 32,
      "cp": 799,
      "de": 19.2,
      "k": 20.2,
      "lys": 34.4,
      "mg": 6.2,
      "na": 8,
      "p": 20.6,
      "s": 14.5
    },
    "growing_18m_light": {
      "ca": 37,
      "cl": 37.1,
      "cp": 853,
      "de": 22.1,
      "k": 22.9,
      "lys": 36.7,
      "mg": 11.6,
      "na": 11,
      "p": 20.6,
      "s": 14.5
    },
    "growing_18m_moderate": {
      "ca": 37,
      "cl": 42.2,
      "cp": 906,
      "de": 25,
      "k": 25.7,
      "lys": 39,
      "mg": 11.6,
      "na": 14,
      "p": 20.6,
      "s": 14.5
    },
    "growing_24m": {
      "ca": 36.7,
      "cl": 35.4,
      "cp": 770,
      "de": 18.7,
      "k": 22,
      "lys": 33.1,
      "mg": 6.7,
      "na": 8.8,
      "p": 20.4,
      "s": 16.1
    },
    "growing_24m_heavy": {
      "ca": 36.7,
      "cl": 58.2,
      "cp": 969,
      "de": 27.9,
      "k": 34,
      "lys": 41.7,
      "mg": 12.9,
      "na": 22.1,
      "p": 20.4,
      "s": 16.1
    },
    "growing_24m_light": {
      "ca": 36.7,
      "cl": 41.1,
      "cp": 829,
      "de": 21.8,
      "k": 25,
      "lys": 35.7,
      "mg": 12.9,
      "na": 12.1,
      "p": 20.4,
      "s": 16.1
    },
    "growing_24m_moderate": {
      "ca": 36.7,
      "cl": 46.8,
      "cp": 888,
      "de": 24.8,
      "k": 28,
      "lys": 38.2,
      "mg": 12.9,
      "na": 15.4,
      "p": 20.4,
      "s": 16.1
    },
    "growing_24m_very_heavy": {
      "ca": 36.7,
      "cl": 80.9,
      "cp": 1091,
      "de": 32.5,
      "k": 46,
      "lys": 46.9,
      "mg": 12.9,
      "na": 35.4,
      "p": 20.4,
      "s": 16.1
    },
    "growing_4m": {
      "ca": 39.1,
      "cl": 15.7,
      "cp": 669,
      "de": 13.3,
      "k": 10.9,
      "lys": 28.8,
      "mg": 3.6,
      "na": 4.2,
      "p": 21.7,
      "s": 6.3
    },
    "growing_6m": {
      "ca": 38.6,
      "cl": 20.1,
      "cp": 676,
      "de": 15.5,
      "k": 13,
      "lys": 29.1,
      "mg": 4.1,
      "na": 5,
      "p": 21.5,
      "s": 8.1
    },
    "lactating_1m": {
      "ca": 59.1,
      "cl": 45.5,
      "cp": 1535,
      "de": 31.7,
      "k": 47.8,
      "lys": 84.8,
      "mg": 11.2,
      "na": 12.8,
      "p": 38.3,
      "s": 18.8
    },
    "lactating_2m": {
      "ca": 58.9,
      "cl": 45.5,
      "cp": 1530,
      "de": 31.7,
      "k": 47.7,
      "lys": 84.4,
      "mg": 11.1,
      "na": 12.8,
      "p": 38.1,
      "s": 18.8
    },
    "lactating_3m": {
      "ca": 55.9,
      "cl": 45.5,
      "cp": 1468,
      "de": 30.6,
      "k": 45.9,
      "lys": 80.3,
      "mg": 10.9,
      "na": 12.5,
      "p": 36,
      "s": 18.8
    },
    "lactating_4m": {
      "ca": 41.7,
      "cl": 45.5,
      "cp": 1398,
      "de": 29.4,
      "k": 35.8,
      "lys": 75.7,
      "mg": 10.5,
      "na": 11.9,
      "p": 26.2,
      "s": 18.8
    },
    "lactating_5m": {
      "ca": 39.5,
      "cl": 45.5,
      "cp": 1330,
      "de": 28.3,
      "k": 34.8,
      "lys": 71.2,
      "mg": 10.2,
      "na": 11.7,
      "p": 24.7,
      "s": 18.8
    },
    "lactating_6m": {
      "ca": 37.4,
      "cl": 45.5,
      "cp": 1265,
      "de": 27.2,
      "k": 33.7,
      "lys": 66.9,
      "mg": 8.7,
      "na": 11.5,
      "p": 23.2,
      "s": 18.8
    },
    "pregnant_10m": {
      "ca": 36,
      "cl": 41,
      "cp": 841,
      "de": 20.2,
      "k": 25.9,
      "lys": 36.2,
      "mg": 7.7,
      "na": 11,
      "p": 26.3,
      "s": 15
    },
    "pregnant_11m": {
      "ca": 36,
      "cl": 41,
      "cp": 893,
      "de": 21.4,
      "k": 25.9,
      "lys": 38.4,
      "mg": 7.7,
      "na": 11,
      "p": 26.3,
      "s": 15
    },
    "pregnant_1m": {
      "ca": 20,
      "cl": 40,
      "cp": 630,
      "de": 16.7,
      "k": 25,
      "lys": 27.1,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "pregnant_2m": {
      "ca": 20,
      "cl": 40,
      "cp": 630,
      "de": 16.7,
      "k": 25,
      "lys": 27.1,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "pregnant_3m": {
      "ca": 20,
      "cl": 40,
      "cp": 630,
      "de": 16.7,
      "k": 25,
      "lys": 27.1,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "pregnant_4m": {
      "ca": 20,
      "cl": 40,
      "cp": 630,
      "de": 16.7,
      "k": 25,
      "lys": 27.1,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "pregnant_5m": {
      "ca": 20,
      "cl": 40,
      "cp": 685,
      "de": 17.1,
      "k": 25,
      "lys": 29.5,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "pregnant_6m": {
      "ca": 20,
      "cl": 40,
      "cp": 704,
      "de": 17.4,
      "k": 25,
      "lys": 30.3,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "pregnant_7m": {
      "ca": 28,
      "cl": 40,
      "cp": 729,
      "de": 17.9,
      "k": 25,
      "lys": 31.3,
      "mg": 7.6,
      "na": 10,
      "p": 20,
      "s": 15
    },
    "pregnant_8m": {
      "ca": 28,
      "cl": 40,
      "cp": 759,
      "de": 18.5,
      "k": 25,
      "lys": 32.7,
      "mg": 7.6,
      "na": 10,
      "p": 20,
      "s": 15
    },
    "pregnant_9m": {
      "ca": 36,
      "cl": 41,
      "cp": 797,
      "de": 19.2,
      "k": 25.9,
      "lys": 34.3,
      "mg": 7.7,
      "na": 11,
      "p": 26.3,
      "s": 15
    },
    "stallions_breeding": {
      "ca": 30,
      "cl": 46.6,
      "cp": 789,
      "de": 21.8,
      "k": 28.5,
      "lys": 33.9,
      "mg": 9.5,
      "na": 13.9,
      "p": 18,
      "s": 15
    },
    "stallions_nonbreeding": {
      "ca": 20,
      "cl": 40,
      "cp": 720,
      "de": 18.2,
      "k": 25,
      "lys": 31,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "working_heavy": {
      "ca": 40,
      "cl": 66.5,
      "cp": 862,
      "de": 26.6,
      "k": 39,
      "lys": 37.1,
      "mg": 15,
      "na": 25.5,
      "p": 29,
      "s": 18.8
    },
    "working_light": {
      "ca": 30,
      "cl": 46.6,
      "cp": 699,
      "de": 20,
      "k": 28.5,
      "lys": 30.1,
      "mg": 9.5,
      "na": 13.9,
      "p": 18,
      "s": 15
    },
    "working_moderate": {
      "ca": 35,
      "cl": 53.3,
      "cp": 768,
      "de": 23.3,
      "k": 32,
      "lys": 33,
      "mg": 11.5,
      "na": 17.8,
      "p": 21,
      "s": 16.9
    },
    "working_very_heavy": {
      "ca": 40,
      "cl": 93,
      "cp": 1004,
      "de": 34.5,
      "k": 53,
      "lys": 43.2,
      "mg": 15,
      "na": 41,
      "p": 29,
      "s": 18.8
    }
  },
  "600": {
    "adult_average": {
      "ca": 24,
      "cl": 48,
      "cp": 756,
      "de": 20,
      "k": 30,
      "lys": 32.5,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "adult_high": {
      "ca": 24,
      "cl": 48,
      "cp": 864,
      "de": 21.8,
      "k": 30,
      "lys": 37.2,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "adult_minimum": {
      "ca": 24,
      "cl": 48,
      "cp": 648,
      "de": 18.2,
      "k": 30,
      "lys": 27.8,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "growing_12m": {
      "ca": 45.2,
      "cl": 31.8,
      "cp": 1015,
      "de": 22.6,
      "k": 20.9,
      "lys": 43.7,
      "mg": 6.5,
      "na": 8.3,
      "p": 25.1,
      "s": 14.4
    },
    "growing_18m": {
      "ca": 44.4,
      "cl": 38.4,
      "cp": 959,
      "de": 23,
      "k": 24.2,
      "lys": 41.3,
      "mg": 7.4,
      "na": 9.6,
      "p": 24.7,
      "s": 17.4
    },
    "growing_18m_light": {
      "ca": 44.4,
      "cl": 44.5,
      "cp": 1024,
      "de": 26.5,
      "k": 27.5,
      "lys": 44,
      "mg": 13.9,
      "na": 13.2,
      "p": 24.7,
      "s": 17.4
    },
    "growing_18m_moderate": {
      "ca": 44.4,
      "cl": 50.6,
      "cp": 1087,
      "de": 30,
      "k": 30.8,
      "lys": 46.8,
      "mg": 13.9,
      "na": 16.8,
      "p": 24.7,
      "s": 17.4
    },
    "growing_24m": {
      "ca": 44,
      "cl": 42.5,
      "cp": 924,
      "de": 22.4,
      "k": 26.4,
      "lys": 39.7,
      "mg": 8,
      "na": 10.6,
      "p": 24.5,
      "s": 19.3
    },
    "growing_24m_heavy": {
      "ca": 44,
      "cl": 69.8,
      "cp": 1163,
      "de": 33.5,
      "k": 40.8,
      "lys": 50,
      "mg": 15.5,
      "na": 26.5,
      "p": 24.5,
      "s": 19.3
    },
    "growing_24m_light": {
      "ca": 44,
      "cl": 49.3,
      "cp": 995,
      "de": 26.2,
      "k": 30,
      "lys": 42.8,
      "mg": 15.5,
      "na": 14.5,
      "p": 24.5,
      "s": 19.3
    },
    "growing_24m_moderate": {
      "ca": 44,
      "cl": 56.2,
      "cp": 1066,
      "de": 29.8,
      "k": 33.6,
      "lys": 45.8,
      "mg": 15.5,
      "na": 18.5,
      "p": 24.5,
      "s": 19.3
    },
    "growing_24m_very_heavy": {
      "ca": 44,
      "cl": 97.1,
      "cp": 1309,
      "de": 39,
      "k": 55.2,
      "lys": 56.3,
      "mg": 15.5,
      "na": 42.5,
      "p": 24.5,
      "s": 19.3
    },
    "growing_4m": {
      "ca": 46.9,
      "cl": 18.8,
      "cp": 803,
      "de": 16,
      "k": 13.1,
      "lys": 34.6,
      "mg": 4.3,
      "na": 5,
      "p": 26,
      "s": 7.6
    },
    "growing_6m": {
      "ca": 46.3,
      "cl": 24.1,
      "cp": 811,
      "de": 18.6,
      "k": 15.6,
      "lys": 34.9,
      "mg": 4.9,
      "na": 6,
      "p": 25.8,
      "s": 9.7
    },
    "lactating_1m": {
      "ca": 70.9,
      "cl": 54.6,
      "cp": 1842,
      "de": 38,
      "k": 57.4,
      "lys": 101.8,
      "mg": 13.4,
      "na": 15.4,
      "p": 46,
      "s": 22.6
    },
    "lactating_2m": {
      "ca": 70.7,
      "cl": 54.6,
      "cp": 1836,
      "de": 38,
      "k": 57.2,
      "lys": 101.3,
      "mg": 13.3,
      "na": 15.4,
      "p": 45.7,
      "s": 22.6
    },
    "lactating_3m": {
      "ca": 67.1,
      "cl": 54.6,
      "cp": 1762,
      "de": 36.7,
      "k": 55.1,
      "lys": 96.4,
      "mg": 13.1,
      "na": 15,
      "p": 43.2,
      "s": 22.6
    },
    "lactating_4m": {
      "ca": 50,
      "cl": 54.6,
      "cp": 1678,
      "de": 35.3,
      "k": 43,
      "lys": 90.8,
      "mg": 12.6,
      "na": 14.3,
      "p": 31.4,
      "s": 22.6
    },
    "lactating_5m": {
      "ca": 47.4,
      "cl": 54.6,
      "cp": 1596,
      "de": 34,
      "k": 41.8,
      "lys": 85.4,
      "mg": 12.2,
      "na": 14,
      "p": 29.6,
      "s": 22.6
    },
    "lactating_6m": {
      "ca": 44.9,
      "cl": 54.6,
      "cp": 1518,
      "de": 32.6,
      "k": 40.4,
      "lys": 80.3,
      "mg": 10.4,
      "na": 13.8,
      "p": 27.8,
      "s": 22.6
    },
    "pregnant_10m": {
      "ca": 43.2,
      "cl": 49.2,
      "cp": 1009,
      "de": 24.2,
      "k": 31.1,
      "lys": 43.4,
      "mg": 9.2,
      "na": 13.2,
      "p": 31.6,
      "s": 18
    },
    "pregnant_11m": {
      "ca": 43.2,
      "cl": 49.2,
      "cp": 1072,
      "de": 25.7,
      "k": 31.1,
      "lys": 46.1,
      "mg": 9.2,
      "na": 13.2,
      "p": 31.6,
      "s": 18
    },
    "pregnant_1m": {
      "ca": 24,
      "cl": 48,
      "cp": 756,
      "de": 20,
      "k": 30,
      "lys": 32.5,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "pregnant_2m": {
      "ca": 24,
      "cl": 48,
      "cp": 756,
      "de": 20,
      "k": 30,
      "lys": 32.5,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "pregnant_3m": {
      "ca": 24,
      "cl": 48,
      "cp": 756,
      "de": 20,
      "k": 30,
      "lys": 32.5,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "pregnant_4m": {
      "ca": 24,
      "cl": 48,
      "cp": 756,
      "de": 20,
      "k": 30,
      "lys": 32.5,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "pregnant_5m": {
      "ca": 24,
      "cl": 48,
      "cp": 822,
      "de": 20.5,
      "k": 30,
      "lys": 35.4,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "pregnant_6m": {
      "ca": 24,
      "cl": 48,
      "cp": 845,
      "de": 20.9,
      "k": 30,
      "lys": 36.4,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "pregnant_7m": {
      "ca": 33.6,
      "cl": 48,
      "cp": 875,
      "de": 21.5,
      "k": 30,
      "lys": 37.6,
      "mg": 9.1,
      "na": 12,
      "p": 24,
      "s": 18
    },
    "pregnant_8m": {
      "ca": 33.6,
      "cl": 48,
      "cp": 911,
      "de": 22.2,
      "k": 30,
      "lys": 39.2,
      "mg": 9.1,
      "na": 12,
      "p": 24,
      "s": 18
    },
    "pregnant_9m": {
      "ca": 43.2,
      "cl": 49.2,
      "cp": 956,
      "de": 23,
      "k": 31.1,
      "lys": 41.2,
      "mg": 9.2,
      "na": 13.2,
      "p": 31.6,
      "s": 18
    },
    "stallions_breeding": {
      "ca": 36,
      "cl": 55.9,
      "cp": 947,
      "de": 26.2,
      "k": 34.2,
      "lys": 40.7,
      "mg": 11.4,
      "na": 16.7,
      "p": 21.6,
      "s": 18
    },
    "stallions_nonbreeding": {
      "ca": 24,
      "cl": 48,
      "cp": 864,
      "de": 21.8,
      "k": 30,
      "lys": 37.2,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "working_heavy": {
      "ca": 48,
      "cl": 79.8,
      "cp": 1034,
      "de": 31.9,
      "k": 46.8,
      "lys": 44.5,
      "mg": 18,
      "na": 30.6,
      "p": 34.8,
      "s": 22.6
    },
    "working_light": {
      "ca": 36,
      "cl": 55.9,
      "cp": 839,
      "de": 24,
      "k": 34.2,
      "lys": 36.1,
      "mg": 11.4,
      "na": 16.7,
      "p": 21.6,
      "s": 18
    },
    "working_moderate": {
      "ca": 42,
      "cl": 64,
      "cp": 922,
      "de": 28,
      "k": 38.4,
      "lys": 39.6,
      "mg": 13.8,
      "na": 21.4,
      "p": 25.2,
      "s": 20.3
    },
    "working_very_heavy": {
      "ca": 48,
      "cl": 111.6,
      "cp": 1205,
      "de": 41.4,
      "k": 63.6,
      "lys": 51.8,
      "mg": 18,
      "na": 49.2,
      "p": 34.8,
      "s": 22.6
    }
  },
  "700": {
    "adult_average": {
      "ca": 28,
      "cl": 56,
      "cp": 882,
      "de": 23.4,
      "k": 35,
      "lys": 37.9,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "adult_high": {
      "ca": 28,
      "cl": 56,
      "cp": 1008,
      "de": 25.5,
      "k": 35,
      "lys": 43.4,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "adult_minimum": {
      "ca": 28,
      "cl": 56,
      "cp": 756,
      "de": 21.3,
      "k": 35,
      "lys": 32.5,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "growing_12m": {
      "ca": 52.7,
      "cl": 37.1,
      "cp": 1185,
      "de": 26.3,
      "k": 24.3,
      "lys": 51,
      "mg": 7.5,
      "na": 9.6,
      "p": 29.2,
      "s": 16.8
    },
    "growing_18m": {
      "ca": 51.8,
      "cl": 44.8,
      "cp": 1118,
      "de": 26.8,
      "k": 28.4,
      "lys": 48.1,
      "mg": 8.6,
      "na": 11.2,
      "p": 28.9,
      "s": 20.3
    },
    "growing_18m_light": {
      "ca": 51.8,
      "cl": 51.9,
      "cp": 1194,
      "de": 30.9,
      "k": 32.2,
      "lys": 51.3,
      "mg": 16.3,
      "na": 15.4,
      "p": 28.9,
      "s": 20.3
    },
    "growing_18m_moderate": {
      "ca": 51.8,
      "cl": 59.2,
      "cp": 1269,
      "de": 35,
      "k": 35.9,
      "lys": 54.6,
      "mg": 16.3,
      "na": 19.6,
      "p": 28.9,
      "s": 20.3
    },
    "growing_24m": {
      "ca": 51.3,
      "cl": 49.5,
      "cp": 1078,
      "de": 26.2,
      "k": 30.8,
      "lys": 46.4,
      "mg": 9.3,
      "na": 12.3,
      "p": 28.5,
      "s": 22.6
    },
    "growing_24m_heavy": {
      "ca": 51.3,
      "cl": 81.4,
      "cp": 1356,
      "de": 39,
      "k": 47.6,
      "lys": 58.3,
      "mg": 18,
      "na": 31,
      "p": 28.5,
      "s": 22.6
    },
    "growing_24m_light": {
      "ca": 51.3,
      "cl": 57.6,
      "cp": 1160,
      "de": 30.5,
      "k": 35,
      "lys": 49.9,
      "mg": 18,
      "na": 16.9,
      "p": 28.5,
      "s": 22.6
    },
    "growing_24m_moderate": {
      "ca": 51.3,
      "cl": 65.5,
      "cp": 1243,
      "de": 34.8,
      "k": 39.2,
      "lys": 53.6,
      "mg": 18,
      "na": 21.5,
      "p": 28.5,
      "s": 22.6
    },
    "growing_24m_very_heavy": {
      "ca": 51.3,
      "cl": 113.2,
      "cp": 1528,
      "de": 45.5,
      "k": 64.4,
      "lys": 65.6,
      "mg": 18,
      "na": 49.5,
      "p": 28.5,
      "s": 22.6
    },
    "growing_4m": {
      "ca": 54.8,
      "cl": 21.9,
      "cp": 936,
      "de": 18.6,
      "k": 15.4,
      "lys": 40.3,
      "mg": 5.1,
      "na": 6,
      "p": 30.5,
      "s": 8.9
    },
    "growing_6m": {
      "ca": 54.1,
      "cl": 28.2,
      "cp": 947,
      "de": 21.7,
      "k": 18.2,
      "lys": 40.8,
      "mg": 5.8,
      "na": 7,
      "p": 30.1,
      "s": 11.4
    },
    "lactating_1m": {
      "ca": 82.8,
      "cl": 63.7,
      "cp": 2149,
      "de": 44.4,
      "k": 67,
      "lys": 118.7,
      "mg": 15.6,
      "na": 17.9,
      "p": 53.6,
      "s": 26.3
    },
    "lactating_2m": {
      "ca": 82.4,
      "cl": 63.7,
      "cp": 2142,
      "de": 44.3,
      "k": 66.7,
      "lys": 118.1,
      "mg": 15.6,
      "na": 17.9,
      "p": 53.4,
      "s": 26.3
    },
    "lactating_3m": {
      "ca": 78.2,
      "cl": 63.7,
      "cp": 2055,
      "de": 42.9,
      "k": 64.2,
      "lys": 112.4,
      "mg": 15.2,
      "na": 17.5,
      "p": 50.4,
      "s": 26.3
    },
    "lactating_4m": {
      "ca": 58.3,
      "cl": 63.7,
      "cp": 1957,
      "de": 41.3,
      "k": 50.2,
      "lys": 105.9,
      "mg": 14.7,
      "na": 16.6,
      "p": 36.6,
      "s": 26.3
    },
    "lactating_5m": {
      "ca": 55.3,
      "cl": 63.7,
      "cp": 1862,
      "de": 39.7,
      "k": 48.7,
      "lys": 99.8,
      "mg": 14.4,
      "na": 16.5,
      "p": 34.5,
      "s": 26.3
    },
    "lactating_6m": {
      "ca": 52.5,
      "cl": 63.7,
      "cp": 1771,
      "de": 38.2,
      "k": 47.3,
      "lys": 93.6,
      "mg": 12.3,
      "na": 16.1,
      "p": 32.6,
      "s": 26.3
    },
    "pregnant_10m": {
      "ca": 50.4,
      "cl": 57.4,
      "cp": 1177,
      "de": 28.3,
      "k": 36.2,
      "lys": 50.6,
      "mg": 10.7,
      "na": 15.4,
      "p": 36.8,
      "s": 21
    },
    "pregnant_11m": {
      "ca": 50.4,
      "cl": 57.4,
      "cp": 1250,
      "de": 30,
      "k": 36.2,
      "lys": 53.8,
      "mg": 10.7,
      "na": 15.4,
      "p": 36.8,
      "s": 21
    },
    "pregnant_1m": {
      "ca": 28,
      "cl": 56,
      "cp": 882,
      "de": 23.4,
      "k": 35,
      "lys": 37.9,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "pregnant_2m": {
      "ca": 28,
      "cl": 56,
      "cp": 882,
      "de": 23.4,
      "k": 35,
      "lys": 37.9,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "pregnant_3m": {
      "ca": 28,
      "cl": 56,
      "cp": 882,
      "de": 23.4,
      "k": 35,
      "lys": 37.9,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "pregnant_4m": {
      "ca": 28,
      "cl": 56,
      "cp": 882,
      "de": 23.4,
      "k": 35,
      "lys": 37.9,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "pregnant_5m": {
      "ca": 28,
      "cl": 56,
      "cp": 959,
      "de": 23.9,
      "k": 35,
      "lys": 41.3,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "pregnant_6m": {
      "ca": 28,
      "cl": 56,
      "cp": 985,
      "de": 24.4,
      "k": 35,
      "lys": 42.4,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "pregnant_7m": {
      "ca": 39.2,
      "cl": 56,
      "cp": 1021,
      "de": 25.1,
      "k": 35,
      "lys": 43.9,
      "mg": 10.7,
      "na": 14,
      "p": 28,
      "s": 21
    },
    "pregnant_8m": {
      "ca": 39.2,
      "cl": 56,
      "cp": 1062,
      "de": 25.9,
      "k": 35,
      "lys": 45.7,
      "mg": 10.7,
      "na": 14,
      "p": 28,
      "s": 21
    },
    "pregnant_9m": {
      "ca": 50.4,
      "cl": 57.4,
      "cp": 1115,
      "de": 26.9,
      "k": 36.2,
      "lys": 48,
      "mg": 10.7,
      "na": 15.4,
      "p": 36.8,
      "s": 21
    },
    "stallions_breeding": {
      "ca": 42,
      "cl": 65.2,
      "cp": 1104,
      "de": 30.5,
      "k": 39.9,
      "lys": 47.5,
      "mg": 13.3,
      "na": 19.5,
      "p": 25.2,
      "s": 21
    },
    "stallions_nonbreeding": {
      "ca": 28,
      "cl": 56,
      "cp": 1008,
      "de": 25.5,
      "k": 35,
      "lys": 43.4,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "working_heavy": {
      "ca": 56,
      "cl": 93.1,
      "cp": 1207,
      "de": 37.2,
      "k": 54.6,
      "lys": 51.9,
      "mg": 21,
      "na": 35.7,
      "p": 40.6,
      "s": 26.3
    },
    "working_light": {
      "ca": 42,
      "cl": 65.2,
      "cp": 979,
      "de": 28,
      "k": 39.9,
      "lys": 42.1,
      "mg": 13.3,
      "na": 19.5,
      "p": 25.2,
      "s": 21
    },
    "working_moderate": {
      "ca": 49,
      "cl": 74.6,
      "cp": 1075,
      "de": 32.6,
      "k": 44.8,
      "lys": 46.2,
      "mg": 16.1,
      "na": 24.9,
      "p": 29.4,
      "s": 23.7
    },
    "working_very_heavy": {
      "ca": 56,
      "cl": 130.2,
      "cp": 1406,
      "de": 48.3,
      "k": 74.2,
      "lys": 60.5,
      "mg": 21,
      "na": 57.4,
      "p": 40.6,
      "s": 26.3
    }
  },
  "800": {
    "adult_average": {
      "ca": 32,
      "cl": 64,
      "cp": 1008,
      "de": 26.7,
      "k": 40,
      "lys": 43.4,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "adult_high": {
      "ca": 32,
      "cl": 64,
      "cp": 1152,
      "de": 29.1,
      "k": 40,
      "lys": 49.6,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "adult_minimum": {
      "ca": 32,
      "cl": 64,
      "cp": 864,
      "de": 24.3,
      "k": 40,
      "lys": 37.1,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "growing_12m": {
      "ca": 60.3,
      "cl": 42.4,
      "cp": 1354,
      "de": 30.1,
      "k": 27.8,
      "lys": 58.2,
      "mg": 8.6,
      "na": 11,
      "p": 33.4,
      "s": 19.2
    },
    "growing_18m": {
      "ca": 59.2,
      "cl": 51.2,
      "cp": 1278,
      "de": 30.7,
      "k": 32.3,
      "lys": 55,
      "mg": 9.9,
      "na": 12.8,
      "p": 33,
      "s": 23.2
    },
    "growing_18m_light": {
      "ca": 59.2,
      "cl": 59.4,
      "cp": 1365,
      "de": 35.4,
      "k": 36.6,
      "lys": 58.7,
      "mg": 18.6,
      "na": 17.6,
      "p": 33,
      "s": 23.2
    },
    "growing_18m_moderate": {
      "ca": 59.2,
      "cl": 67.5,
      "cp": 1450,
      "de": 40,
      "k": 41.1,
      "lys": 62.4,
      "mg": 18.6,
      "na": 22.4,
      "p": 33,
      "s": 23.2
    },
    "growing_24m": {
      "ca": 58.7,
      "cl": 56.6,
      "cp": 1232,
      "de": 29.9,
      "k": 35.2,
      "lys": 53,
      "mg": 10.7,
      "na": 14.1,
      "p": 32.6,
      "s": 25.8
    },
    "growing_24m_heavy": {
      "ca": 58.7,
      "cl": 93,
      "cp": 1550,
      "de": 44.6,
      "k": 54.4,
      "lys": 66.7,
      "mg": 20.6,
      "na": 35.4,
      "p": 32.6,
      "s": 25.8
    },
    "growing_24m_light": {
      "ca": 58.7,
      "cl": 65.8,
      "cp": 1326,
      "de": 34.9,
      "k": 40,
      "lys": 57.1,
      "mg": 20.6,
      "na": 19.4,
      "p": 32.6,
      "s": 25.8
    },
    "growing_24m_moderate": {
      "ca": 58.7,
      "cl": 74.9,
      "cp": 1421,
      "de": 39.7,
      "k": 44.8,
      "lys": 61.1,
      "mg": 20.6,
      "na": 24.6,
      "p": 32.6,
      "s": 25.8
    },
    "growing_24m_very_heavy": {
      "ca": 58.7,
      "cl": 129.4,
      "cp": 1746,
      "de": 52,
      "k": 73.6,
      "lys": 75,
      "mg": 20.6,
      "na": 56.6,
      "p": 32.6,
      "s": 25.8
    },
    "growing_4m": {
      "ca": 62.6,
      "cl": 25.1,
      "cp": 1070,
      "de": 21.3,
      "k": 17.4,
      "lys": 46.1,
      "mg": 5.8,
      "na": 6.7,
      "p": 34.7,
      "s": 10.1
    },
    "growing_6m": {
      "ca": 61.8,
      "cl": 32.2,
      "cp": 1082,
      "de": 24.8,
      "k": 20.8,
      "lys": 46.6,
      "mg": 6.6,
      "na": 8,
      "p": 34.4,
      "s": 13
    },
    "lactating_1m": {
      "ca": 94.6,
      "cl": 72.8,
      "cp": 2456,
      "de": 50.7,
      "k": 76.5,
      "lys": 135.7,
      "mg": 17.9,
      "na": 20.5,
      "p": 61.3,
      "s": 30.1
    },
    "lactating_2m": {
      "ca": 94.2,
      "cl": 72.8,
      "cp": 2448,
      "de": 50.7,
      "k": 76.3,
      "lys": 135,
      "mg": 17.8,
      "na": 20.5,
      "p": 61,
      "s": 30.1
    },
    "lactating_3m": {
      "ca": 89.4,
      "cl": 72.8,
      "cp": 2349,
      "de": 49,
      "k": 73.4,
      "lys": 128.5,
      "mg": 17.4,
      "na": 20,
      "p": 57.6,
      "s": 30.1
    },
    "lactating_4m": {
      "ca": 66.7,
      "cl": 72.8,
      "cp": 2237,
      "de": 47,
      "k": 57.3,
      "lys": 121.1,
      "mg": 16.8,
      "na": 19,
      "p": 41.9,
      "s": 30.1
    },
    "lactating_5m": {
      "ca": 63.2,
      "cl": 72.8,
      "cp": 2128,
      "de": 45.3,
      "k": 55.7,
      "lys": 113.9,
      "mg": 16.3,
      "na": 18.7,
      "p": 39.5,
      "s": 30.1
    },
    "lactating_6m": {
      "ca": 59.8,
      "cl": 72.8,
      "cp": 2024,
      "de": 43.5,
      "k": 53.9,
      "lys": 107,
      "mg": 13.9,
      "na": 18.4,
      "p": 37.1,
      "s": 30.1
    },
    "pregnant_10m": {
      "ca": 57.6,
      "cl": 65.6,
      "cp": 1346,
      "de": 32.3,
      "k": 41.4,
      "lys": 57.9,
      "mg": 12.3,
      "na": 17.6,
      "p": 42.1,
      "s": 24
    },
    "pregnant_11m": {
      "ca": 57.6,
      "cl": 65.6,
      "cp": 1429,
      "de": 34.2,
      "k": 41.4,
      "lys": 61.4,
      "mg": 12.3,
      "na": 17.6,
      "p": 42.1,
      "s": 24
    },
    "pregnant_1m": {
      "ca": 32,
      "cl": 64,
      "cp": 1008,
      "de": 26.7,
      "k": 40,
      "lys": 43.4,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "pregnant_2m": {
      "ca": 32,
      "cl": 64,
      "cp": 1008,
      "de": 26.7,
      "k": 40,
      "lys": 43.4,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "pregnant_3m": {
      "ca": 32,
      "cl": 64,
      "cp": 1008,
      "de": 26.7,
      "k": 40,
      "lys": 43.4,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "pregnant_4m": {
      "ca": 32,
      "cl": 64,
      "cp": 1008,
      "de": 26.7,
      "k": 40,
      "lys": 43.4,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "pregnant_5m": {
      "ca": 32,
      "cl": 64,
      "cp": 1096,
      "de": 27.4,
      "k": 40,
      "lys": 47.2,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "pregnant_6m": {
      "ca": 32,
      "cl": 64,
      "cp": 1126,
      "de": 27.8,
      "k": 40,
      "lys": 48.5,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "pregnant_7m": {
      "ca": 44.8,
      "cl": 64,
      "cp": 1166,
      "de": 28.6,
      "k": 40,
      "lys": 50.1,
      "mg": 12.2,
      "na": 16,
      "p": 32,
      "s": 24
    },
    "pregnant_8m": {
      "ca": 44.8,
      "cl": 64,
      "cp": 1214,
      "de": 29.6,
      "k": 40,
      "lys": 52.3,
      "mg": 12.2,
      "na": 16,
      "p": 32,
      "s": 24
    },
    "pregnant_9m": {
      "ca": 57.6,
      "cl": 65.6,
      "cp": 1275,
      "de": 30.7,
      "k": 41.4,
      "lys": 54.9,
      "mg": 12.3,
      "na": 17.6,
      "p": 42.1,
      "s": 24
    },
    "stallions_breeding": {
      "ca": 48,
      "cl": 74.6,
      "cp": 1262,
      "de": 34.9,
      "k": 45.6,
      "lys": 54.2,
      "mg": 15.2,
      "na": 22.2,
      "p": 28.8,
      "s": 24
    },
    "stallions_nonbreeding": {
      "ca": 32,
      "cl": 64,
      "cp": 1152,
      "de": 29.1,
      "k": 40,
      "lys": 49.6,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "working_heavy": {
      "ca": 64,
      "cl": 106.4,
      "cp": 1379,
      "de": 42.6,
      "k": 62.4,
      "lys": 59.4,
      "mg": 24,
      "na": 40.8,
      "p": 46.4,
      "s": 30.1
    },
    "working_light": {
      "ca": 48,
      "cl": 74.6,
      "cp": 1118,
      "de": 32,
      "k": 45.6,
      "lys": 48.2,
      "mg": 15.2,
      "na": 22.2,
      "p": 28.8,
      "s": 24
    },
    "working_moderate": {
      "ca": 56,
      "cl": 85.3,
      "cp": 1229,
      "de": 37.3,
      "k": 51.2,
      "lys": 52.8,
      "mg": 18.4,
      "na": 28.5,
      "p": 33.6,
      "s": 27
    },
    "working_very_heavy": {
      "ca": 64,
      "cl": 148.8,
      "cp": 1606,
      "de": 55.2,
      "k": 84.8,
      "lys": 69.1,
      "mg": 24,
      "na": 65.6,
      "p": 46.4,
      "s": 30.1
    }
  },
  "900": {
    "adult_average": {
      "ca": 36,
      "cl": 72,
      "cp": 1134,
      "de": 30,
      "k": 45,
      "lys": 48.8,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "adult_high": {
      "ca": 36,
      "cl": 72,
      "cp": 1296,
      "de": 32.7,
      "k": 45,
      "lys": 55.7,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "adult_minimum": {
      "ca": 36,
      "cl": 72,
      "cp": 972,
      "de": 27.3,
      "k": 45,
      "lys": 41.8,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "lactating_1m": {
      "ca": 106.4,
      "cl": 81.9,
      "cp": 2763,
      "de": 54.4,
      "k": 86.1,
      "lys": 152.6,
      "mg": 20.1,
      "na": 23,
      "p": 68.9,
      "s": 33.8
    },
    "lactating_2m": {
      "ca": 106,
      "cl": 81.9,
      "cp": 2754,
      "de": 54.3,
      "k": 85.8,
      "lys": 152,
      "mg": 20.1,
      "na": 23,
      "p": 68.6,
      "s": 33.8
    },
    "lactating_3m": {
      "ca": 100.6,
      "cl": 81.9,
      "cp": 2642,
      "de": 52.4,
      "k": 82.7,
      "lys": 144.5,
      "mg": 19.6,
      "na": 22.6,
      "p": 64.9,
      "s": 33.8
    },
    "lactating_4m": {
      "ca": 75,
      "cl": 81.9,
      "cp": 2516,
      "de": 50.3,
      "k": 64.5,
      "lys": 136.2,
      "mg": 19,
      "na": 21.4,
      "p": 47.1,
      "s": 33.8
    },
    "lactating_5m": {
      "ca": 71.1,
      "cl": 81.9,
      "cp": 2394,
      "de": 48.3,
      "k": 62.6,
      "lys": 128.2,
      "mg": 18.4,
      "na": 21.1,
      "p": 44.4,
      "s": 33.8
    },
    "lactating_6m": {
      "ca": 67.4,
      "cl": 81.9,
      "cp": 2277,
      "de": 46.3,
      "k": 60.7,
      "lys": 120.5,
      "mg": 15.7,
      "na": 20.7,
      "p": 41.8,
      "s": 33.8
    },
    "pregnant_10m": {
      "ca": 64.8,
      "cl": 73.8,
      "cp": 1514,
      "de": 36.4,
      "k": 46.5,
      "lys": 65.1,
      "mg": 13.8,
      "na": 19.8,
      "p": 47.3,
      "s": 27
    },
    "pregnant_11m": {
      "ca": 64.8,
      "cl": 73.8,
      "cp": 1607,
      "de": 38.5,
      "k": 46.5,
      "lys": 69.1,
      "mg": 13.8,
      "na": 19.8,
      "p": 47.3,
      "s": 27
    },
    "pregnant_1m": {
      "ca": 36,
      "cl": 72,
      "cp": 1134,
      "de": 30,
      "k": 45,
      "lys": 48.8,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "pregnant_2m": {
      "ca": 36,
      "cl": 72,
      "cp": 1134,
      "de": 30,
      "k": 45,
      "lys": 48.8,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "pregnant_3m": {
      "ca": 36,
      "cl": 72,
      "cp": 1134,
      "de": 30,
      "k": 45,
      "lys": 48.8,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "pregnant_4m": {
      "ca": 36,
      "cl": 72,
      "cp": 1134,
      "de": 30,
      "k": 45,
      "lys": 48.8,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "pregnant_5m": {
      "ca": 36,
      "cl": 72,
      "cp": 1233,
      "de": 30.8,
      "k": 45,
      "lys": 53,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "pregnant_6m": {
      "ca": 36,
      "cl": 72,
      "cp": 1267,
      "de": 31.4,
      "k": 45,
      "lys": 54.5,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "pregnant_7m": {
      "ca": 50.4,
      "cl": 72,
      "cp": 1311,
      "de": 32.2,
      "k": 45,
      "lys": 56.4,
      "mg": 13.7,
      "na": 18,
      "p": 36,
      "s": 27
    },
    "pregnant_8m": {
      "ca": 50.4,
      "cl": 72,
      "cp": 1367,
      "de": 33.3,
      "k": 45,
      "lys": 58.8,
      "mg": 13.7,
      "na": 18,
      "p": 36,
      "s": 27
    },
    "pregnant_9m": {
      "ca": 64.8,
      "cl": 73.8,
      "cp": 1434,
      "de": 34.6,
      "k": 46.5,
      "lys": 61.7,
      "mg": 13.8,
      "na": 19.8,
      "p": 47.3,
      "s": 27
    },
    "stallions_breeding": {
      "ca": 54,
      "cl": 83.9,
      "cp": 1421,
      "de": 39.2,
      "k": 51.3,
      "lys": 61.1,
      "mg": 17.1,
      "na": 25,
      "p": 32.4,
      "s": 27
    },
    "stallions_nonbreeding": {
      "ca": 36,
      "cl": 72,
      "cp": 1296,
      "de": 32.7,
      "k": 45,
      "lys": 55.7,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "working_heavy": {
      "ca": 72,
      "cl": 119.7,
      "cp": 1551,
      "de": 48,
      "k": 72,
      "lys": 66.7,
      "mg": 27,
      "na": 45.9,
      "p": 52.2,
      "s": 33.8
    },
    "working_light": {
      "ca": 54,
      "cl": 83.9,
      "cp": 1259,
      "de": 36,
      "k": 51.3,
      "lys": 54.1,
      "mg": 17.1,
      "na": 25,
      "p": 32.4,
      "s": 27
    },
    "working_moderate": {
      "ca": 63,
      "cl": 95.9,
      "cp": 1382,
      "de": 42,
      "k": 57.6,
      "lys": 59.4,
      "mg": 20.7,
      "na": 32,
      "p": 37.8,
      "s": 30.4
    },
    "working_very_heavy": {
      "ca": 72,
      "cl": 167.4,
      "cp": 1808,
      "de": 62.1,
      "k": 95.4,
      "lys": 77.7,
      "mg": 27,
      "na": 73.8,
      "p": 52.2,
      "s": 33.8
    }
  }
};
var units = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "dryMatterBasis": {
    "ca": "%",
    "conc": "%",
    "cp": "%",
    "de": "Mcal",
    "hay": "%",
    "k": "%",
    "lys": "%",
    "mg": "%",
    "p": "%",
    "vita": "IU"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralUnits": {
    "co": "mg/Kg",
    "cu": "mg/Kg",
    "fe": "mg/Kg",
    "i": [
      "mg/Kg",
      "mg/Kg"
    ],
    "mn": "mg/Kg",
    "na": "%",
    "s": "%",
    "se": "mg/Kg",
    "zn": "mg/Kg"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "requirementsUnits": {
    "ca": "g",
    "cl": "g",
    "cp": "g",
    "de": "Mcal",
    "k": "g",
    "lys": "g",
    "mg": "g",
    "na": "g",
    "p": "g",
    "s": "g"
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};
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

// ../feed-data-dairy/dist/index.js
var requirements2 = {
  "maintenance_mature_lactating_cows": {
    "400": {
      "ca": 16,
      "cp": 318,
      "me": 12,
      "ne_l": 7,
      "p": 11,
      "tdn": 3,
      "vit_a": 30000,
      "vit_d": 12000
    },
    "450": {
      "ca": 18,
      "cp": 341,
      "me": 13,
      "ne_l": 8,
      "p": 13,
      "tdn": 3,
      "vit_a": 34000,
      "vit_d": 14000
    },
    "500": {
      "ca": 20,
      "cp": 364,
      "me": 14,
      "ne_l": 8,
      "p": 14,
      "tdn": 4,
      "vit_a": 38000,
      "vit_d": 15000
    },
    "550": {
      "ca": 22,
      "cp": 386,
      "me": 15,
      "ne_l": 9,
      "p": 16,
      "tdn": 4,
      "vit_a": 42000,
      "vit_d": 17000
    },
    "600": {
      "ca": 24,
      "cp": 406,
      "me": 16,
      "ne_l": 10,
      "p": 17,
      "tdn": 4,
      "vit_a": 46000,
      "vit_d": 18000
    },
    "650": {
      "ca": 26,
      "cp": 428,
      "me": 17,
      "ne_l": 10,
      "p": 19,
      "tdn": 5,
      "vit_a": 49000,
      "vit_d": 20000
    },
    "700": {
      "ca": 28,
      "cp": 449,
      "me": 18,
      "ne_l": 11,
      "p": 20,
      "tdn": 5,
      "vit_a": 53000,
      "vit_d": 21000
    },
    "750": {
      "ca": 30,
      "cp": 468,
      "me": 19,
      "ne_l": 11,
      "p": 21,
      "tdn": 5,
      "vit_a": 57000,
      "vit_d": 23000
    },
    "800": {
      "ca": 32,
      "cp": 486,
      "me": 20,
      "ne_l": 12,
      "p": 23,
      "tdn": 5,
      "vit_a": 61000,
      "vit_d": 24000
    }
  },
  "maintenance_plus_last_2_months_gestation": {
    "400": {
      "ca": 26,
      "cp": 890,
      "me": 15,
      "ne_l": 9,
      "p": 16,
      "tdn": 4,
      "vit_a": 30000,
      "vit_d": 12000
    },
    "450": {
      "ca": 30,
      "cp": 973,
      "me": 17,
      "ne_l": 10,
      "p": 18,
      "tdn": 5,
      "vit_a": 34000,
      "vit_d": 14000
    },
    "500": {
      "ca": 33,
      "cp": 1053,
      "me": 18,
      "ne_l": 11,
      "p": 20,
      "tdn": 5,
      "vit_a": 38000,
      "vit_d": 15000
    },
    "550": {
      "ca": 36,
      "cp": 1131,
      "me": 19,
      "ne_l": 12,
      "p": 22,
      "tdn": 5,
      "vit_a": 42000,
      "vit_d": 17000
    },
    "600": {
      "ca": 39,
      "cp": 1207,
      "me": 21,
      "ne_l": 13,
      "p": 24,
      "tdn": 6,
      "vit_a": 46000,
      "vit_d": 18000
    },
    "650": {
      "ca": 43,
      "cp": 1281,
      "me": 22,
      "ne_l": 13,
      "p": 26,
      "tdn": 6,
      "vit_a": 49000,
      "vit_d": 20000
    },
    "700": {
      "ca": 46,
      "cp": 1355,
      "me": 23,
      "ne_l": 14,
      "p": 28,
      "tdn": 6,
      "vit_a": 53000,
      "vit_d": 21000
    },
    "750": {
      "ca": 49,
      "cp": 1427,
      "me": 24,
      "ne_l": 15,
      "p": 30,
      "tdn": 7,
      "vit_a": 57000,
      "vit_d": 23000
    },
    "800": {
      "ca": 53,
      "cp": 1497,
      "me": 26,
      "ne_l": 16,
      "p": 32,
      "tdn": 7,
      "vit_a": 61000,
      "vit_d": 24000
    }
  }
};
var units2 = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "dryMatterIntake": {
    "units": "% BW"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "requirementsUnits": {
    "ca": "g",
    "cp": "g",
    "me": "Mcal",
    "ne_l": "Mcal",
    "p": "g",
    "tdn": "Kg",
    "vit_a": "UI",
    "vit_d": "UI"
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};

// ../feed-data-beef/dist/index.js
var requirements3 = {
  "heifer": {
    "requirements": {
      "100": [
        {
          "ca": 4,
          "daily_gain": 0,
          "digestible_protein": 0.1,
          "dm": 2.1,
          "neg": 0,
          "nem": 2.43,
          "p": 4,
          "roughage": 100,
          "tdn": 1.2,
          "total_protein": 0.18
        },
        {
          "ca": 14,
          "daily_gain": 0.5,
          "digestible_protein": 0.25,
          "dm": 3,
          "neg": 0.99,
          "nem": 2.43,
          "p": 11,
          "roughage": 70,
          "tdn": 1.9,
          "total_protein": 0.37
        },
        {
          "ca": 19,
          "daily_gain": 0.7,
          "digestible_protein": 0.29,
          "dm": 2.9,
          "neg": 1.44,
          "nem": 2.43,
          "p": 14,
          "roughage": 50,
          "tdn": 2.1,
          "total_protein": 0.42
        },
        {
          "ca": 24,
          "daily_gain": 0.9,
          "digestible_protein": 0.34,
          "dm": 3,
          "neg": 1.92,
          "nem": 2.43,
          "p": 19,
          "roughage": 25,
          "tdn": 2.3,
          "total_protein": 0.48
        },
        {
          "ca": 29,
          "daily_gain": 1.1,
          "digestible_protein": 0.39,
          "dm": 3,
          "neg": 2.43,
          "nem": 2.43,
          "p": 19,
          "roughage": 15,
          "tdn": 2.5,
          "total_protein": 0.53
        }
      ],
      "150": [
        {
          "ca": 5,
          "daily_gain": 0,
          "digestible_protein": 0.14,
          "dm": 2.8,
          "neg": 0,
          "nem": 3.3,
          "p": 4,
          "roughage": 100,
          "tdn": 1.6,
          "total_protein": 0.24
        },
        {
          "ca": 14,
          "daily_gain": 0.5,
          "digestible_protein": 0.29,
          "dm": 4.1,
          "neg": 1.34,
          "nem": 3.3,
          "p": 12,
          "roughage": 70,
          "tdn": 2.6,
          "total_protein": 0.45
        },
        {
          "ca": 18,
          "daily_gain": 0.7,
          "digestible_protein": 0.33,
          "dm": 4,
          "neg": 1.95,
          "nem": 3.3,
          "p": 14,
          "roughage": 50,
          "tdn": 2.8,
          "total_protein": 0.5
        },
        {
          "ca": 23,
          "daily_gain": 0.9,
          "digestible_protein": 0.37,
          "dm": 4,
          "neg": 2.6,
          "nem": 3.3,
          "p": 17,
          "roughage": 25,
          "tdn": 3.1,
          "total_protein": 0.54
        },
        {
          "ca": 28,
          "daily_gain": 1.1,
          "digestible_protein": 0.42,
          "dm": 4,
          "neg": 3.3,
          "nem": 3.3,
          "p": 20,
          "roughage": 15,
          "tdn": 3.4,
          "total_protein": 0.6
        }
      ],
      "200": [
        {
          "ca": 6,
          "daily_gain": 0,
          "digestible_protein": 0.17,
          "dm": 3.5,
          "neg": 0,
          "nem": 4.1,
          "p": 6,
          "roughage": 100,
          "tdn": 1.9,
          "total_protein": 0.3
        },
        {
          "ca": 10,
          "daily_gain": 0.3,
          "digestible_protein": 0.29,
          "dm": 5.4,
          "neg": 0.95,
          "nem": 4.1,
          "p": 10,
          "roughage": 100,
          "tdn": 3,
          "total_protein": 0.49
        },
        {
          "ca": 14,
          "daily_gain": 0.5,
          "digestible_protein": 0.35,
          "dm": 6,
          "neg": 1.66,
          "nem": 4.1,
          "p": 13,
          "roughage": 80,
          "tdn": 3.5,
          "total_protein": 0.58
        },
        {
          "ca": 18,
          "daily_gain": 0.7,
          "digestible_protein": 0.39,
          "dm": 6,
          "neg": 2.42,
          "nem": 4.1,
          "p": 16,
          "roughage": 70,
          "tdn": 3.8,
          "total_protein": 0.61
        },
        {
          "ca": 22,
          "daily_gain": 0.9,
          "digestible_protein": 0.4,
          "dm": 5.3,
          "neg": 3.23,
          "nem": 4.1,
          "p": 17,
          "roughage": 35,
          "tdn": 4,
          "total_protein": 0.62
        },
        {
          "ca": 25,
          "daily_gain": 1.1,
          "digestible_protein": 0.43,
          "dm": 5,
          "neg": 4.09,
          "nem": 4.1,
          "p": 19,
          "roughage": 15,
          "tdn": 4.3,
          "total_protein": 0.64
        }
      ],
      "250": [
        {
          "ca": 7,
          "daily_gain": 0,
          "digestible_protein": 0.2,
          "dm": 4.1,
          "neg": 0,
          "nem": 4.84,
          "p": 7,
          "roughage": 100,
          "tdn": 2.3,
          "total_protein": 0.35
        },
        {
          "ca": 12,
          "daily_gain": 0.3,
          "digestible_protein": 0.33,
          "dm": 6.4,
          "neg": 1.13,
          "nem": 4.84,
          "p": 12,
          "roughage": 100,
          "tdn": 3.5,
          "total_protein": 0.57
        },
        {
          "ca": 13,
          "daily_gain": 0.5,
          "digestible_protein": 0.37,
          "dm": 6,
          "neg": 1.66,
          "nem": 4.84,
          "p": 13,
          "roughage": 80,
          "tdn": 3.5,
          "total_protein": 0.62
        },
        {
          "ca": 17,
          "daily_gain": 0.7,
          "digestible_protein": 0.38,
          "dm": 5.8,
          "neg": 2.86,
          "nem": 4.84,
          "p": 15,
          "roughage": 55,
          "tdn": 4.1,
          "total_protein": 0.62
        },
        {
          "ca": 21,
          "daily_gain": 0.9,
          "digestible_protein": 0.42,
          "dm": 5.9,
          "neg": 3.81,
          "nem": 4.84,
          "p": 17,
          "roughage": 45,
          "tdn": 4.6,
          "total_protein": 0.65
        },
        {
          "ca": 25,
          "daily_gain": 1.1,
          "digestible_protein": 0.48,
          "dm": 6.2,
          "neg": 4.84,
          "nem": 4.84,
          "p": 20,
          "roughage": 20,
          "tdn": 5.2,
          "total_protein": 0.74
        },
        {
          "ca": 27,
          "daily_gain": 1.2,
          "digestible_protein": 0.49,
          "dm": 6.3,
          "neg": 5.37,
          "nem": 4.84,
          "p": 21,
          "roughage": 15,
          "tdn": 5.4,
          "total_protein": 0.75
        }
      ],
      "300": [
        {
          "ca": 9,
          "daily_gain": 0,
          "digestible_protein": 0.23,
          "dm": 4.7,
          "neg": 0,
          "nem": 5.55,
          "p": 9,
          "roughage": 100,
          "tdn": 2.6,
          "total_protein": 0.4
        },
        {
          "ca": 13,
          "daily_gain": 0.3,
          "digestible_protein": 0.36,
          "dm": 7.4,
          "neg": 1.29,
          "nem": 5.55,
          "p": 13,
          "roughage": 100,
          "tdn": 4,
          "total_protein": 0.63
        },
        {
          "ca": 14,
          "daily_gain": 0.3,
          "digestible_protein": 0.4,
          "dm": 7.4,
          "neg": 2.25,
          "nem": 5.55,
          "p": 14,
          "roughage": 80,
          "tdn": 4.5,
          "total_protein": 0.65
        },
        {
          "ca": 16,
          "daily_gain": 0.7,
          "digestible_protein": 0.4,
          "dm": 6.6,
          "neg": 3.37,
          "nem": 5.55,
          "p": 15,
          "roughage": 55,
          "tdn": 4.7,
          "total_protein": 0.67
        },
        {
          "ca": 20,
          "daily_gain": 0.9,
          "digestible_protein": 0.44,
          "dm": 7.9,
          "neg": 4.37,
          "nem": 5.55,
          "p": 17,
          "roughage": 45,
          "tdn": 5,
          "total_protein": 0.7
        },
        {
          "ca": 23,
          "daily_gain": 1.1,
          "digestible_protein": 0.49,
          "dm": 7.5,
          "neg": 5.55,
          "nem": 5.55,
          "p": 20,
          "roughage": 20,
          "tdn": 6,
          "total_protein": 0.78
        },
        {
          "ca": 24,
          "daily_gain": 1.2,
          "digestible_protein": 0.5,
          "dm": 7.2,
          "neg": 6.16,
          "nem": 5.55,
          "p": 20,
          "roughage": 15,
          "tdn": 6.2,
          "total_protein": 0.79
        }
      ],
      "350": [
        {
          "ca": 10,
          "daily_gain": 0,
          "digestible_protein": 0.26,
          "dm": 5.3,
          "neg": 0,
          "nem": 6.24,
          "p": 10,
          "roughage": 100,
          "tdn": 2.9,
          "total_protein": 0.46
        },
        {
          "ca": 15,
          "daily_gain": 0.3,
          "digestible_protein": 0.39,
          "dm": 8.2,
          "neg": 1.45,
          "nem": 6.24,
          "p": 15,
          "roughage": 100,
          "tdn": 4.6,
          "total_protein": 0.69
        },
        {
          "ca": 15,
          "daily_gain": 0.5,
          "digestible_protein": 0.42,
          "dm": 8.3,
          "neg": 2.52,
          "nem": 6.24,
          "p": 15,
          "roughage": 80,
          "tdn": 5.4,
          "total_protein": 0.73
        },
        {
          "ca": 17,
          "daily_gain": 0.7,
          "digestible_protein": 0.43,
          "dm": 7.9,
          "neg": 3.68,
          "nem": 6.24,
          "p": 16,
          "roughage": 55,
          "tdn": 5.4,
          "total_protein": 0.73
        },
        {
          "ca": 17,
          "daily_gain": 0.9,
          "digestible_protein": 0.46,
          "dm": 8.1,
          "neg": 4.91,
          "nem": 6.24,
          "p": 17,
          "roughage": 35,
          "tdn": 6,
          "total_protein": 0.77
        },
        {
          "ca": 20,
          "daily_gain": 1.1,
          "digestible_protein": 0.5,
          "dm": 8.3,
          "neg": 6.23,
          "nem": 6.24,
          "p": 19,
          "roughage": 20,
          "tdn": 6.6,
          "total_protein": 0.81
        },
        {
          "ca": 21,
          "daily_gain": 1.2,
          "digestible_protein": 0.5,
          "dm": 8.3,
          "neg": 6.91,
          "nem": 6.24,
          "p": 20,
          "roughage": 15,
          "tdn": 6.9,
          "total_protein": 0.81
        }
      ],
      "400": [
        {
          "ca": 11,
          "daily_gain": 0,
          "digestible_protein": 0.29,
          "dm": 5.9,
          "neg": 0,
          "nem": 6.89,
          "p": 11,
          "roughage": 100,
          "tdn": 3.3,
          "total_protein": 0.51
        },
        {
          "ca": 16,
          "daily_gain": 0.3,
          "digestible_protein": 0.43,
          "dm": 9.1,
          "neg": 1.61,
          "nem": 6.89,
          "p": 16,
          "roughage": 100,
          "tdn": 5,
          "total_protein": 0.76
        },
        {
          "ca": 16,
          "daily_gain": 0.5,
          "digestible_protein": 0.46,
          "dm": 8.7,
          "neg": 2.79,
          "nem": 6.89,
          "p": 15,
          "roughage": 80,
          "tdn": 5.4,
          "total_protein": 0.79
        },
        {
          "ca": 16,
          "daily_gain": 0.7,
          "digestible_protein": 0.46,
          "dm": 8.7,
          "neg": 4.06,
          "nem": 6.89,
          "p": 16,
          "roughage": 55,
          "tdn": 6,
          "total_protein": 0.79
        },
        {
          "ca": 17,
          "daily_gain": 0.9,
          "digestible_protein": 0.46,
          "dm": 8.4,
          "neg": 5.43,
          "nem": 6.89,
          "p": 17,
          "roughage": 20,
          "tdn": 6.5,
          "total_protein": 0.79
        },
        {
          "ca": 19,
          "daily_gain": 1.1,
          "digestible_protein": 0.49,
          "dm": 8.3,
          "neg": 6.88,
          "nem": 6.89,
          "p": 18,
          "roughage": 15,
          "tdn": 7.2,
          "total_protein": 0.81
        }
      ],
      "450": [
        {
          "ca": 12,
          "daily_gain": 0,
          "digestible_protein": 0.31,
          "dm": 6.4,
          "neg": 0,
          "nem": 7.52,
          "p": 12,
          "roughage": 100,
          "tdn": 3.6,
          "total_protein": 0.55
        },
        {
          "ca": 16,
          "daily_gain": 0.2,
          "digestible_protein": 0.42,
          "dm": 8.7,
          "neg": 1.14,
          "nem": 7.52,
          "p": 16,
          "roughage": 100,
          "tdn": 4.8,
          "total_protein": 0.72
        },
        {
          "ca": 17,
          "daily_gain": 0.5,
          "digestible_protein": 0.46,
          "dm": 9.3,
          "neg": 3.05,
          "nem": 7.52,
          "p": 16,
          "roughage": 75,
          "tdn": 5.9,
          "total_protein": 0.8
        },
        {
          "ca": 18,
          "daily_gain": 0.8,
          "digestible_protein": 0.48,
          "dm": 9.1,
          "neg": 5.17,
          "nem": 7.52,
          "p": 17,
          "roughage": 40,
          "tdn": 6.8,
          "total_protein": 0.82
        },
        {
          "ca": 19,
          "daily_gain": 1,
          "digestible_protein": 0.48,
          "dm": 8.3,
          "neg": 6.71,
          "nem": 7.52,
          "p": 19,
          "roughage": 12,
          "tdn": 7.4,
          "total_protein": 0.83
        }
      ]
    }
  },
  "steer": {
    "requirements": {
      "100": [
        {
          "ca": 4,
          "daily_gain": 0,
          "digestible_protein": 0.1,
          "dm": 2.1,
          "neg": 0,
          "nem": 2.43,
          "p": 4,
          "roughage": 100,
          "tdn": 1.2,
          "total_protein": 0.18
        },
        {
          "ca": 14,
          "daily_gain": 0.5,
          "digestible_protein": 0.24,
          "dm": 2.9,
          "neg": 0.89,
          "nem": 2.43,
          "p": 11,
          "roughage": 70,
          "tdn": 1.8,
          "total_protein": 0.36
        },
        {
          "ca": 19,
          "daily_gain": 0.7,
          "digestible_protein": 0.28,
          "dm": 2.7,
          "neg": 1.27,
          "nem": 2.43,
          "p": 13,
          "roughage": 50,
          "tdn": 2,
          "total_protein": 0.4
        },
        {
          "ca": 24,
          "daily_gain": 0.9,
          "digestible_protein": 0.33,
          "dm": 2.8,
          "neg": 1.68,
          "nem": 2.43,
          "p": 16,
          "roughage": 25,
          "tdn": 2.1,
          "total_protein": 0.46
        },
        {
          "ca": 28,
          "daily_gain": 1.1,
          "digestible_protein": 0.36,
          "dm": 2.7,
          "neg": 2.1,
          "nem": 2.43,
          "p": 19,
          "roughage": 15,
          "tdn": 2.3,
          "total_protein": 0.49
        }
      ],
      "150": [
        {
          "ca": 5,
          "daily_gain": 0,
          "digestible_protein": 0.13,
          "dm": 2.8,
          "neg": 0,
          "nem": 3.3,
          "p": 5,
          "roughage": 100,
          "tdn": 1.6,
          "total_protein": 0.23
        },
        {
          "ca": 14,
          "daily_gain": 0.5,
          "digestible_protein": 0.28,
          "dm": 4,
          "neg": 1.2,
          "nem": 3.3,
          "p": 12,
          "roughage": 70,
          "tdn": 2.5,
          "total_protein": 0.44
        },
        {
          "ca": 18,
          "daily_gain": 0.7,
          "digestible_protein": 0.33,
          "dm": 3.9,
          "neg": 1.73,
          "nem": 3.3,
          "p": 14,
          "roughage": 50,
          "tdn": 2.7,
          "total_protein": 0.49
        },
        {
          "ca": 23,
          "daily_gain": 0.9,
          "digestible_protein": 0.37,
          "dm": 3.8,
          "neg": 2.27,
          "nem": 3.3,
          "p": 17,
          "roughage": 25,
          "tdn": 3,
          "total_protein": 0.54
        },
        {
          "ca": 28,
          "daily_gain": 1.1,
          "digestible_protein": 0.41,
          "dm": 3.7,
          "neg": 2.84,
          "nem": 3.3,
          "p": 20,
          "roughage": 15,
          "tdn": 3.1,
          "total_protein": 0.58
        }
      ],
      "200": [
        {
          "ca": 6,
          "daily_gain": 0,
          "digestible_protein": 0.17,
          "dm": 3.5,
          "neg": 0,
          "nem": 4.1,
          "p": 6,
          "roughage": 100,
          "tdn": 1.9,
          "total_protein": 0.3
        },
        {
          "ca": 14,
          "daily_gain": 0.5,
          "digestible_protein": 0.35,
          "dm": 5.8,
          "neg": 1.49,
          "nem": 4.1,
          "p": 13,
          "roughage": 80,
          "tdn": 3.4,
          "total_protein": 0.57
        },
        {
          "ca": 18,
          "daily_gain": 0.7,
          "digestible_protein": 0.39,
          "dm": 5.7,
          "neg": 2.14,
          "nem": 4.1,
          "p": 16,
          "roughage": 70,
          "tdn": 3.6,
          "total_protein": 0.61
        },
        {
          "ca": 23,
          "daily_gain": 0.9,
          "digestible_protein": 0.41,
          "dm": 4.9,
          "neg": 2.82,
          "nem": 4.1,
          "p": 18,
          "roughage": 35,
          "tdn": 3.7,
          "total_protein": 0.61
        },
        {
          "ca": 27,
          "daily_gain": 1.1,
          "digestible_protein": 0.43,
          "dm": 4.6,
          "neg": 3.52,
          "nem": 4.1,
          "p": 20,
          "roughage": 15,
          "tdn": 3.9,
          "total_protein": 0.63
        }
      ],
      "250": [
        {
          "ca": 8,
          "daily_gain": 0,
          "digestible_protein": 0.2,
          "dm": 4.4,
          "neg": 0,
          "nem": 4.84,
          "p": 8,
          "roughage": 100,
          "tdn": 2.3,
          "total_protein": 0.35
        },
        {
          "ca": 18,
          "daily_gain": 0.7,
          "digestible_protein": 0.39,
          "dm": 5.8,
          "neg": 2.53,
          "nem": 4.84,
          "p": 16,
          "roughage": 55,
          "tdn": 4,
          "total_protein": 0.62
        },
        {
          "ca": 22,
          "daily_gain": 0.9,
          "digestible_protein": 0.44,
          "dm": 6.2,
          "neg": 3.33,
          "nem": 4.84,
          "p": 19,
          "roughage": 45,
          "tdn": 4.5,
          "total_protein": 0.69
        },
        {
          "ca": 26,
          "daily_gain": 1.1,
          "digestible_protein": 0.48,
          "dm": 6,
          "neg": 4.17,
          "nem": 4.84,
          "p": 21,
          "roughage": 20,
          "tdn": 4.7,
          "total_protein": 0.73
        },
        {
          "ca": 30,
          "daily_gain": 1.3,
          "digestible_protein": 0.51,
          "dm": 6,
          "neg": 5.04,
          "nem": 4.84,
          "p": 23,
          "roughage": 15,
          "tdn": 5,
          "total_protein": 0.76
        }
      ],
      "300": [
        {
          "ca": 9,
          "daily_gain": 0,
          "digestible_protein": 0.23,
          "dm": 4.7,
          "neg": 0,
          "nem": 5.55,
          "p": 9,
          "roughage": 100,
          "tdn": 2.6,
          "total_protein": 0.4
        },
        {
          "ca": 22,
          "daily_gain": 0.9,
          "digestible_protein": 0.5,
          "dm": 4.7,
          "neg": 3.82,
          "nem": 5.55,
          "p": 19,
          "roughage": 45,
          "tdn": 5.4,
          "total_protein": 0.81
        },
        {
          "ca": 25,
          "daily_gain": 1.1,
          "digestible_protein": 0.52,
          "dm": 7.6,
          "neg": 4.78,
          "nem": 5.55,
          "p": 22,
          "roughage": 20,
          "tdn": 6,
          "total_protein": 0.82
        },
        {
          "ca": 29,
          "daily_gain": 1.3,
          "digestible_protein": 0.54,
          "dm": 7.1,
          "neg": 5.77,
          "nem": 5.55,
          "p": 23,
          "roughage": 15,
          "tdn": 6.1,
          "total_protein": 0.83
        },
        {
          "ca": 31,
          "daily_gain": 1.4,
          "digestible_protein": 0.57,
          "dm": 7.3,
          "neg": 6.29,
          "nem": 5.55,
          "p": 25,
          "roughage": 15,
          "tdn": 6.2,
          "total_protein": 0.87
        }
      ],
      "350": [
        {
          "ca": 10,
          "daily_gain": 0,
          "digestible_protein": 0.26,
          "dm": 5.3,
          "neg": 0,
          "nem": 6.24,
          "p": 10,
          "roughage": 100,
          "tdn": 2.9,
          "total_protein": 0.46
        },
        {
          "ca": 20,
          "daily_gain": 0.9,
          "digestible_protein": 0.49,
          "dm": 8,
          "neg": 4.29,
          "nem": 6.24,
          "p": 18,
          "roughage": 45,
          "tdn": 5.8,
          "total_protein": 0.8
        },
        {
          "ca": 23,
          "daily_gain": 1.1,
          "digestible_protein": 0.52,
          "dm": 8,
          "neg": 5.36,
          "nem": 6.24,
          "p": 20,
          "roughage": 20,
          "tdn": 6.2,
          "total_protein": 0.83
        },
        {
          "ca": 26,
          "daily_gain": 1.3,
          "digestible_protein": 0.55,
          "dm": 8.2,
          "neg": 6.48,
          "nem": 6.24,
          "p": 22,
          "roughage": 15,
          "tdn": 6.8,
          "total_protein": 0.87
        },
        {
          "ca": 28,
          "daily_gain": 1.4,
          "digestible_protein": 0.57,
          "dm": 8.2,
          "neg": 7.06,
          "nem": 6.24,
          "p": 24,
          "roughage": 15,
          "tdn": 7,
          "total_protein": 0.9
        }
      ],
      "400": [
        {
          "ca": 11,
          "daily_gain": 0,
          "digestible_protein": 0.29,
          "dm": 5.9,
          "neg": 0,
          "nem": 6.89,
          "p": 11,
          "roughage": 100,
          "tdn": 3.3,
          "total_protein": 0.51
        },
        {
          "ca": 21,
          "daily_gain": 0.9,
          "digestible_protein": 0.54,
          "dm": 10,
          "neg": 5.33,
          "nem": 6.89,
          "p": 20,
          "roughage": 45,
          "tdn": 6.8,
          "total_protein": 0.87
        },
        {
          "ca": 23,
          "daily_gain": 1.1,
          "digestible_protein": 0.54,
          "dm": 8.5,
          "neg": 6.54,
          "nem": 6.89,
          "p": 21,
          "roughage": 20,
          "tdn": 7,
          "total_protein": 0.87
        },
        {
          "ca": 25,
          "daily_gain": 1.3,
          "digestible_protein": 0.56,
          "dm": 8.6,
          "neg": 7.16,
          "nem": 6.89,
          "p": 22,
          "roughage": 15,
          "tdn": 7.3,
          "total_protein": 0.9
        },
        {
          "ca": 26,
          "daily_gain": 1.4,
          "digestible_protein": 0.59,
          "dm": 9,
          "neg": 7.8,
          "nem": 6.89,
          "p": 23,
          "roughage": 15,
          "tdn": 7.7,
          "total_protein": 0.94
        }
      ],
      "450": [
        {
          "ca": 12,
          "daily_gain": 0,
          "digestible_protein": 0.31,
          "dm": 6.4,
          "neg": 0,
          "nem": 7.52,
          "p": 12,
          "roughage": 100,
          "tdn": 3.6,
          "total_protein": 0.54
        },
        {
          "ca": 22,
          "daily_gain": 1,
          "digestible_protein": 0.57,
          "dm": 10.3,
          "neg": 5.82,
          "nem": 7.52,
          "p": 20,
          "roughage": 45,
          "tdn": 7.4,
          "total_protein": 0.96
        },
        {
          "ca": 23,
          "daily_gain": 1.2,
          "digestible_protein": 0.58,
          "dm": 10.2,
          "neg": 7.14,
          "nem": 7.52,
          "p": 22,
          "roughage": 20,
          "tdn": 7.9,
          "total_protein": 0.97
        },
        {
          "ca": 24,
          "daily_gain": 1.3,
          "digestible_protein": 0.59,
          "dm": 9.3,
          "neg": 7.83,
          "nem": 7.52,
          "p": 23,
          "roughage": 15,
          "tdn": 8,
          "total_protein": 0.97
        },
        {
          "ca": 25,
          "daily_gain": 1.4,
          "digestible_protein": 0.6,
          "dm": 9.8,
          "neg": 8.52,
          "nem": 7.52,
          "p": 23,
          "roughage": 15,
          "tdn": 8.4,
          "total_protein": 0.98
        }
      ],
      "500": [
        {
          "ca": 13,
          "daily_gain": 0,
          "digestible_protein": 0.34,
          "dm": 7,
          "neg": 0,
          "nem": 8.14,
          "p": 13,
          "roughage": 100,
          "tdn": 3.8,
          "total_protein": 0.6
        },
        {
          "ca": 19,
          "daily_gain": 0.9,
          "digestible_protein": 0.56,
          "dm": 10.5,
          "neg": 5.6,
          "nem": 8.14,
          "p": 19,
          "roughage": 45,
          "tdn": 7.5,
          "total_protein": 0.95
        },
        {
          "ca": 20,
          "daily_gain": 1.1,
          "digestible_protein": 0.57,
          "dm": 10.4,
          "neg": 7.01,
          "nem": 8.14,
          "p": 20,
          "roughage": 20,
          "tdn": 8.1,
          "total_protein": 0.96
        },
        {
          "ca": 21,
          "daily_gain": 1.2,
          "digestible_protein": 0.58,
          "dm": 9.6,
          "neg": 7.73,
          "nem": 8.14,
          "p": 21,
          "roughage": 15,
          "tdn": 8,
          "total_protein": 0.97
        },
        {
          "ca": 22,
          "daily_gain": 1.3,
          "digestible_protein": 0.6,
          "dm": 10,
          "neg": 8.47,
          "nem": 8.14,
          "p": 22,
          "roughage": 15,
          "tdn": 8.7,
          "total_protein": 0.97
        }
      ]
    }
  }
};
var units3 = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "requirementsUnits": {
    "heifer": {
      "ca": "g",
      "daily_gain": "Kg",
      "digestible_protein": "Kg",
      "dm": "Kg",
      "neg": "Mcal",
      "nem": "Mcal",
      "p": "g",
      "roughage": "%",
      "tdn": "Kg",
      "total_protein": "Kg"
    },
    "steer": {
      "ca": "g",
      "daily_gain": "Kg",
      "digestible_protein": "Kg",
      "dm": "Kg",
      "neg": "Mcal",
      "nem": "Mcal",
      "p": "g",
      "roughage": "%",
      "tdn": "Kg",
      "total_protein": "Kg"
    }
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};

// ../feed-data-goat/dist/index.js
var requirements4 = {
  "additional_requirements": {
    "growth_weight_gain": {
      "100g_per_day": {
        "ca": 1,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0.36,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0.3,
        "p": 0.7,
        "tdn": 200,
        "tp": 28
      },
      "300g_per_day": {
        "ca": 2,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0.54,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0.45,
        "p": 1.4,
        "tdn": 300,
        "tp": 42
      },
      "50g_per_day": {
        "ca": 1,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0.18,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0.15,
        "p": 0.7,
        "tdn": 100,
        "tp": 14
      }
    },
    "late_pregnancy": {
      "all_sizes": {
        "ca": 2,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0.71,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0.59,
        "p": 1.4,
        "tdn": 397,
        "tp": 82
      }
    },
    "milk_production_per_kg": {
      "2.5_fat": {
        "ca": 2,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0,
        "p": 1.4,
        "tdn": 333,
        "tp": 59
      },
      "3.0_fat": {
        "ca": 2,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0,
        "p": 1.4,
        "tdn": 337,
        "tp": 64
      },
      "3.5_fat": {
        "ca": 2,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0,
        "p": 1.4,
        "tdn": 342,
        "tp": 68
      },
      "4.0_fat": {
        "ca": 3,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0,
        "p": 2.1,
        "tdn": 346,
        "tp": 72
      },
      "4.5_fat": {
        "ca": 3,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0,
        "p": 2.1,
        "tdn": 351,
        "tp": 77
      },
      "5.0_fat": {
        "ca": 3,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0,
        "p": 2.1,
        "tdn": 356,
        "tp": 82
      }
    }
  },
  "goat_requirements": {
    "maintenance_only": {
      "10_kg": {
        "ca": 1,
        "dm_2_0_bw": 2.8,
        "dm_2_0_total": 0.28,
        "dm_2_4_bw": 2.4,
        "dm_2_4_total": 0.24,
        "p": 0.7,
        "tdn": 159,
        "tp": 22
      },
      "20_kg": {
        "ca": 1,
        "dm_2_0_bw": 2.4,
        "dm_2_0_total": 0.48,
        "dm_2_4_bw": 2,
        "dm_2_4_total": 0.4,
        "p": 0.7,
        "tdn": 267,
        "tp": 38
      },
      "30_kg": {
        "ca": 2,
        "dm_2_0_bw": 2.2,
        "dm_2_0_total": 0.65,
        "dm_2_4_bw": 1.8,
        "dm_2_4_total": 0.54,
        "p": 1.4,
        "tdn": 362,
        "tp": 51
      },
      "40_kg": {
        "ca": 2,
        "dm_2_0_bw": 2,
        "dm_2_0_total": 0.81,
        "dm_2_4_bw": 1.7,
        "dm_2_4_total": 0.67,
        "p": 1.4,
        "tdn": 448,
        "tp": 63
      },
      "50_kg": {
        "ca": 3,
        "dm_2_0_bw": 1.9,
        "dm_2_0_total": 0.95,
        "dm_2_4_bw": 1.6,
        "dm_2_4_total": 0.79,
        "p": 2.1,
        "tdn": 530,
        "tp": 75
      },
      "60_kg": {
        "ca": 3,
        "dm_2_0_bw": 1.8,
        "dm_2_0_total": 1.09,
        "dm_2_4_bw": 1.5,
        "dm_2_4_total": 0.91,
        "p": 2.1,
        "tdn": 608,
        "tp": 86
      },
      "70_kg": {
        "ca": 4,
        "dm_2_0_bw": 1.8,
        "dm_2_0_total": 1.23,
        "dm_2_4_bw": 1.5,
        "dm_2_4_total": 1.02,
        "p": 2.8,
        "tdn": 682,
        "tp": 96
      }
    },
    "maintenance_plus_high_activity": {
      "100_kg": {
        "ca": 8,
        "dm_2_0_bw": 2.8,
        "dm_2_0_total": 2.81,
        "dm_2_4_bw": 2.3,
        "dm_2_4_total": 2.34,
        "p": 5.6,
        "tdn": 1559,
        "tp": 215
      },
      "10_kg": {
        "ca": 2,
        "dm_2_0_bw": 5,
        "dm_2_0_total": 0.5,
        "dm_2_4_bw": 4.2,
        "dm_2_4_total": 0.42,
        "p": 1.4,
        "tdn": 278,
        "tp": 38
      },
      "20_kg": {
        "ca": 2,
        "dm_2_0_bw": 4.2,
        "dm_2_0_total": 0.84,
        "dm_2_4_bw": 3.5,
        "dm_2_4_total": 0.7,
        "p": 1.4,
        "tdn": 467,
        "tp": 64
      },
      "30_kg": {
        "ca": 3,
        "dm_2_0_bw": 3.8,
        "dm_2_0_total": 1.14,
        "dm_2_4_bw": 3.2,
        "dm_2_4_total": 0.95,
        "p": 2.1,
        "tdn": 634,
        "tp": 87
      },
      "40_kg": {
        "ca": 4,
        "dm_2_0_bw": 3.5,
        "dm_2_0_total": 1.41,
        "dm_2_4_bw": 3,
        "dm_2_4_total": 1.18,
        "p": 2.8,
        "tdn": 784,
        "tp": 108
      },
      "50_kg": {
        "ca": 5,
        "dm_2_0_bw": 3.3,
        "dm_2_0_total": 1.67,
        "dm_2_4_bw": 2.7,
        "dm_2_4_total": 1.39,
        "p": 3.5,
        "tdn": 928,
        "tp": 128
      },
      "60_kg": {
        "ca": 6,
        "dm_2_0_bw": 3.2,
        "dm_2_0_total": 1.92,
        "dm_2_4_bw": 2.7,
        "dm_2_4_total": 1.6,
        "p": 4.2,
        "tdn": 1064,
        "tp": 146
      },
      "70_kg": {
        "ca": 6,
        "dm_2_0_bw": 3,
        "dm_2_0_total": 2.14,
        "dm_2_4_bw": 2.6,
        "dm_2_4_total": 1.79,
        "p": 4.2,
        "tdn": 1194,
        "tp": 165
      },
      "80_kg": {
        "ca": 7,
        "dm_2_0_bw": 3,
        "dm_2_0_total": 2.37,
        "dm_2_4_bw": 2.5,
        "dm_2_4_total": 1.98,
        "p": 4.9,
        "tdn": 1320,
        "tp": 182
      },
      "90_kg": {
        "ca": 8,
        "dm_2_0_bw": 2.9,
        "dm_2_0_total": 2.59,
        "dm_2_4_bw": 2.4,
        "dm_2_4_total": 2.16,
        "p": 5.6,
        "tdn": 1442,
        "tp": 198
      }
    },
    "maintenance_plus_low_activity": {
      "100_kg": {
        "ca": 6,
        "dm_2_0_bw": 2,
        "dm_2_0_total": 2,
        "dm_2_4_bw": 1.7,
        "dm_2_4_total": 1.67,
        "p": 4.2,
        "tdn": 1114,
        "tp": 153
      },
      "10_kg": {
        "ca": 1,
        "dm_2_0_bw": 3.6,
        "dm_2_0_total": 0.36,
        "dm_2_4_bw": 3,
        "dm_2_4_total": 0.3,
        "p": 0.7,
        "tdn": 199,
        "tp": 27
      },
      "20_kg": {
        "ca": 2,
        "dm_2_0_bw": 3,
        "dm_2_0_total": 0.6,
        "dm_2_4_bw": 2.5,
        "dm_2_4_total": 0.5,
        "p": 1.4,
        "tdn": 334,
        "tp": 46
      },
      "30_kg": {
        "ca": 2,
        "dm_2_0_bw": 2.7,
        "dm_2_0_total": 0.81,
        "dm_2_4_bw": 2.2,
        "dm_2_4_total": 0.67,
        "p": 1.4,
        "tdn": 452,
        "tp": 62
      },
      "40_kg": {
        "ca": 3,
        "dm_2_0_bw": 2.5,
        "dm_2_0_total": 1.01,
        "dm_2_4_bw": 2.1,
        "dm_2_4_total": 0.84,
        "p": 2.1,
        "tdn": 560,
        "tp": 77
      },
      "50_kg": {
        "ca": 4,
        "dm_2_0_bw": 2.4,
        "dm_2_0_total": 1.19,
        "dm_2_4_bw": 2,
        "dm_2_4_total": 0.99,
        "p": 2.8,
        "tdn": 662,
        "tp": 91
      },
      "60_kg": {
        "ca": 4,
        "dm_2_0_bw": 2.3,
        "dm_2_0_total": 1.36,
        "dm_2_4_bw": 1.9,
        "dm_2_4_total": 1.14,
        "p": 2.8,
        "tdn": 760,
        "tp": 105
      },
      "70_kg": {
        "ca": 5,
        "dm_2_0_bw": 2.2,
        "dm_2_0_total": 1.54,
        "dm_2_4_bw": 1.8,
        "dm_2_4_total": 1.28,
        "p": 3.5,
        "tdn": 852,
        "tp": 118
      },
      "80_kg": {
        "ca": 5,
        "dm_2_0_bw": 2.1,
        "dm_2_0_total": 1.7,
        "dm_2_4_bw": 1.8,
        "dm_2_4_total": 1.41,
        "p": 3.5,
        "tdn": 942,
        "tp": 130
      },
      "90_kg": {
        "ca": 6,
        "dm_2_0_bw": 2.1,
        "dm_2_0_total": 1.85,
        "dm_2_4_bw": 1.7,
        "dm_2_4_total": 1.54,
        "p": 4.2,
        "tdn": 1030,
        "tp": 142
      }
    },
    "maintenance_plus_medium_activity": {
      "100_kg": {
        "ca": 7,
        "dm_2_0_bw": 2.4,
        "dm_2_0_total": 2.41,
        "dm_2_4_bw": 2,
        "dm_2_4_total": 2.01,
        "p": 4.9,
        "tdn": 1336,
        "tp": 184
      },
      "10_kg": {
        "ca": 1,
        "dm_2_0_bw": 4.3,
        "dm_2_0_total": 0.43,
        "dm_2_4_bw": 3.6,
        "dm_2_4_total": 0.36,
        "p": 0.7,
        "tdn": 239,
        "tp": 33
      },
      "20_kg": {
        "ca": 2,
        "dm_2_0_bw": 3.6,
        "dm_2_0_total": 0.72,
        "dm_2_4_bw": 3,
        "dm_2_4_total": 0.6,
        "p": 1.4,
        "tdn": 400,
        "tp": 55
      },
      "30_kg": {
        "ca": 3,
        "dm_2_0_bw": 3.3,
        "dm_2_0_total": 0.98,
        "dm_2_4_bw": 2.7,
        "dm_2_4_total": 0.81,
        "p": 2.1,
        "tdn": 543,
        "tp": 74
      },
      "40_kg": {
        "ca": 4,
        "dm_2_0_bw": 3,
        "dm_2_0_total": 1.21,
        "dm_2_4_bw": 2.5,
        "dm_2_4_total": 1.01,
        "p": 2.8,
        "tdn": 672,
        "tp": 93
      },
      "50_kg": {
        "ca": 4,
        "dm_2_0_bw": 2.9,
        "dm_2_0_total": 1.43,
        "dm_2_4_bw": 2.4,
        "dm_2_4_total": 1.19,
        "p": 2.8,
        "tdn": 795,
        "tp": 110
      },
      "60_kg": {
        "ca": 5,
        "dm_2_0_bw": 2.7,
        "dm_2_0_total": 1.64,
        "dm_2_4_bw": 2.3,
        "dm_2_4_total": 1.37,
        "p": 3.5,
        "tdn": 912,
        "tp": 126
      },
      "70_kg": {
        "ca": 6,
        "dm_2_0_bw": 2.6,
        "dm_2_0_total": 1.84,
        "dm_2_4_bw": 2.2,
        "dm_2_4_total": 1.53,
        "p": 4.2,
        "tdn": 1023,
        "tp": 141
      },
      "80_kg": {
        "ca": 6,
        "dm_2_0_bw": 2.5,
        "dm_2_0_total": 2.03,
        "dm_2_4_bw": 2.1,
        "dm_2_4_total": 1.69,
        "p": 4.2,
        "tdn": 1131,
        "tp": 156
      },
      "90_kg": {
        "ca": 7,
        "dm_2_0_bw": 2.5,
        "dm_2_0_total": 2.22,
        "dm_2_4_bw": 2,
        "dm_2_4_total": 1.85,
        "p": 4.9,
        "tdn": 1236,
        "tp": 170
      }
    }
  }
};
var units4 = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};

// ../feed-data-sheep/dist/index.js
var requirements5 = {
  "concentrationsPercent": {
    "early_weaned_lambs": {
      "10": {
        "ca": 0.82,
        "concentrate": 90,
        "cp": 26.2,
        "forage": 10,
        "p": 0.38,
        "tdn": 80
      },
      "20": {
        "ca": 0.54,
        "concentrate": 85,
        "cp": 16.9,
        "forage": 15,
        "p": 0.24,
        "tdn": 78
      },
      "30": {
        "ca": 0.51,
        "concentrate": 85,
        "cp": 15.1,
        "forage": 15,
        "p": 0.24,
        "tdn": 78
      },
      "40": {
        "ca": 0.55,
        "concentrate": 85,
        "cp": 14.5,
        "forage": 15,
        "p": 0.28,
        "tdn": 78
      },
      "50": {
        "ca": 0.55,
        "concentrate": 85,
        "cp": 14.5,
        "forage": 15,
        "p": 0.28,
        "tdn": 78
      },
      "60": {
        "ca": 0.55,
        "concentrate": 85,
        "cp": 14.5,
        "forage": 15,
        "p": 0.28,
        "tdn": 78
      }
    },
    "ewe_lambs": {
      "gestation_early": {
        "55": {
          "ca": 0.35,
          "concentrate": 15,
          "cp": 10.6,
          "forage": 85,
          "p": 0.22,
          "tdn": 59
        }
      },
      "gestation_late_high_rate": {
        "55": {
          "ca": 0.48,
          "concentrate": 40,
          "cp": 12.8,
          "forage": 60,
          "p": 0.25,
          "tdn": 66
        }
      },
      "gestation_late_moderate_rate": {
        "55": {
          "ca": 0.39,
          "concentrate": 30,
          "cp": 11.8,
          "forage": 70,
          "p": 0.22,
          "tdn": 63
        }
      },
      "lactation_early_singles": {
        "55": {
          "ca": 0.3,
          "concentrate": 40,
          "cp": 13.1,
          "forage": 60,
          "p": 0.22,
          "tdn": 66
        }
      },
      "lactation_early_twins": {
        "55": {
          "ca": 0.37,
          "concentrate": 50,
          "cp": 13.7,
          "forage": 50,
          "p": 0.26,
          "tdn": 69
        }
      }
    },
    "ewes": {
      "flushing": {
        "70": {
          "ca": 0.32,
          "concentrate": 15,
          "cp": 9.1,
          "forage": 85,
          "p": 0.18,
          "tdn": 59
        }
      },
      "gestation_early": {
        "70": {
          "ca": 0.25,
          "concentrate": 0,
          "cp": 9.3,
          "forage": 100,
          "p": 0.2,
          "tdn": 55
        }
      },
      "gestation_late_singles_or_lactation_late_singles": {
        "70": {
          "ca": 0.35,
          "concentrate": 15,
          "cp": 10.7,
          "forage": 85,
          "p": 0.23,
          "tdn": 59
        }
      },
      "gestation_late_twins_high_rate": {
        "70": {
          "ca": 0.4,
          "concentrate": 35,
          "cp": 11.3,
          "forage": 65,
          "p": 0.24,
          "tdn": 65
        }
      },
      "lactation_early_singles_or_lactation_late_twins": {
        "70": {
          "ca": 0.32,
          "concentrate": 35,
          "cp": 13.4,
          "forage": 65,
          "p": 0.26,
          "tdn": 65
        }
      },
      "lactation_early_twins": {
        "70": {
          "ca": 0.39,
          "concentrate": 35,
          "cp": 15,
          "forage": 65,
          "p": 0.29,
          "tdn": 65
        }
      },
      "maintenance": {
        "70": {
          "ca": 0.2,
          "concentrate": 0,
          "cp": 9.4,
          "forage": 100,
          "p": 0.2,
          "tdn": 55
        }
      }
    },
    "lambs_finishing": {
      "30": {
        "ca": 0.51,
        "concentrate": 60,
        "cp": 14.7,
        "forage": 40,
        "p": 0.24,
        "tdn": 72
      },
      "40": {
        "ca": 0.42,
        "concentrate": 75,
        "cp": 11.6,
        "forage": 25,
        "p": 0.21,
        "tdn": 76
      },
      "50": {
        "ca": 0.35,
        "concentrate": 80,
        "cp": 10,
        "forage": 20,
        "p": 0.19,
        "tdn": 77
      }
    },
    "replacement_ewe_lambs": {
      "30": {
        "ca": 0.53,
        "concentrate": 35,
        "cp": 12.8,
        "forage": 65,
        "p": 0.22,
        "tdn": 65
      },
      "40": {
        "ca": 0.42,
        "concentrate": 35,
        "cp": 10.2,
        "forage": 65,
        "p": 0.18,
        "tdn": 65
      },
      "50": {
        "ca": 0.31,
        "concentrate": 15,
        "cp": 9.1,
        "forage": 85,
        "p": 0.17,
        "tdn": 59
      },
      "60": {
        "ca": 0.31,
        "concentrate": 15,
        "cp": 9.1,
        "forage": 85,
        "p": 0.17,
        "tdn": 59
      },
      "70": {
        "ca": 0.31,
        "concentrate": 15,
        "cp": 9.1,
        "forage": 85,
        "p": 0.17,
        "tdn": 59
      }
    },
    "replacement_ram_lambs": {
      "40": {
        "ca": 0.43,
        "concentrate": 30,
        "cp": 13.5,
        "forage": 70,
        "p": 0.21,
        "tdn": 63
      },
      "60": {
        "ca": 0.35,
        "concentrate": 30,
        "cp": 11,
        "forage": 70,
        "p": 0.18,
        "tdn": 63
      },
      "80": {
        "ca": 0.3,
        "concentrate": 30,
        "cp": 9.6,
        "forage": 70,
        "p": 0.16,
        "tdn": 63
      },
      "90": {
        "ca": 0.3,
        "concentrate": 30,
        "cp": 9.6,
        "forage": 70,
        "p": 0.16,
        "tdn": 63
      },
      "100": {
        "ca": 0.3,
        "concentrate": 30,
        "cp": 9.6,
        "forage": 70,
        "p": 0.16,
        "tdn": 63
      }
    }
  },
  "requirements": {
    "first_lambs_gestation_early": {
      "40": {
        "ca": 5.5,
        "cp": 156,
        "dm": 1.4,
        "dm_percent": 3.5,
        "p": 3,
        "tdn": 0.83
      },
      "50": {
        "ca": 5.2,
        "cp": 159,
        "dm": 1.5,
        "dm_percent": 3,
        "p": 3.1,
        "tdn": 0.88
      },
      "60": {
        "ca": 5.5,
        "cp": 161,
        "dm": 1.6,
        "dm_percent": 2.7,
        "p": 3.4,
        "tdn": 0.94
      }
    },
    "first_lambs_gestation_late": {
      "40": {
        "ca": 6.4,
        "cp": 187,
        "dm": 1.5,
        "dm_percent": 3.8,
        "p": 3.1,
        "tdn": 0.94
      },
      "50": {
        "ca": 6.3,
        "cp": 189,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 3.4,
        "tdn": 1
      },
      "60": {
        "ca": 6.6,
        "cp": 192,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 3.8,
        "tdn": 1.07
      }
    },
    "first_lambs_lactation_singles": {
      "40": {
        "ca": 6,
        "cp": 257,
        "dm": 1.7,
        "dm_percent": 4.2,
        "p": 4.3,
        "tdn": 1.12
      },
      "50": {
        "ca": 6.5,
        "cp": 282,
        "dm": 2.1,
        "dm_percent": 4.2,
        "p": 4.7,
        "tdn": 1.39
      },
      "60": {
        "ca": 6.8,
        "cp": 295,
        "dm": 2.3,
        "dm_percent": 3.8,
        "p": 5.1,
        "tdn": 1.52
      }
    },
    "first_lambs_lactation_twins": {
      "40": {
        "ca": 8.4,
        "cp": 306,
        "dm": 2.1,
        "dm_percent": 5.2,
        "p": 5.6,
        "tdn": 1.45
      },
      "50": {
        "ca": 8.7,
        "cp": 321,
        "dm": 2.3,
        "dm_percent": 4.6,
        "p": 6,
        "tdn": 1.59
      },
      "60": {
        "ca": 9,
        "cp": 336,
        "dm": 2.5,
        "dm_percent": 4.2,
        "p": 6.4,
        "tdn": 1.72
      }
    },
    "flushing": {
      "50": {
        "ca": 5.3,
        "cp": 150,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 2.6,
        "tdn": 0.94
      },
      "60": {
        "ca": 5.5,
        "cp": 157,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 2.9,
        "tdn": 1
      },
      "70": {
        "ca": 5.7,
        "cp": 164,
        "dm": 1.8,
        "dm_percent": 2.6,
        "p": 3.2,
        "tdn": 1.06
      }
    },
    "gestation_early": {
      "50": {
        "ca": 2.9,
        "cp": 112,
        "dm": 1.2,
        "dm_percent": 2.4,
        "p": 2.1,
        "tdn": 0.67
      },
      "60": {
        "ca": 3.2,
        "cp": 121,
        "dm": 1.3,
        "dm_percent": 2.2,
        "p": 2.5,
        "tdn": 0.72
      },
      "70": {
        "ca": 3.5,
        "cp": 130,
        "dm": 1.4,
        "dm_percent": 2,
        "p": 2.9,
        "tdn": 0.77
      }
    },
    "gestation_late_singles": {
      "50": {
        "ca": 5.9,
        "cp": 175,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 4.8,
        "tdn": 0.94
      },
      "60": {
        "ca": 6,
        "cp": 184,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 5.2,
        "tdn": 1
      },
      "70": {
        "ca": 6.2,
        "cp": 193,
        "dm": 1.8,
        "dm_percent": 2.6,
        "p": 5.6,
        "tdn": 1.06
      }
    },
    "lactation_early_singles": {
      "50": {
        "ca": 8.9,
        "cp": 304,
        "dm": 2.1,
        "dm_percent": 4.2,
        "p": 6.1,
        "tdn": 1.36
      },
      "60": {
        "ca": 9.1,
        "cp": 319,
        "dm": 2.3,
        "dm_percent": 3.8,
        "p": 6.6,
        "tdn": 1.5
      },
      "70": {
        "ca": 9.3,
        "cp": 334,
        "dm": 2.5,
        "dm_percent": 3.6,
        "p": 7,
        "tdn": 1.63
      }
    },
    "lactation_early_twins": {
      "50": {
        "ca": 10.5,
        "cp": 389,
        "dm": 2.4,
        "dm_percent": 4.8,
        "p": 7.3,
        "tdn": 1.56
      },
      "60": {
        "ca": 10.7,
        "cp": 405,
        "dm": 2.6,
        "dm_percent": 4.3,
        "p": 7.7,
        "tdn": 1.69
      },
      "70": {
        "ca": 11,
        "cp": 420,
        "dm": 2.8,
        "dm_percent": 4,
        "p": 8.1,
        "tdn": 1.82
      }
    },
    "lactation_late_singles": {
      "50": {
        "ca": 5.9,
        "cp": 175,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 4.8,
        "tdn": 0.94
      },
      "60": {
        "ca": 6,
        "cp": 184,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 5.2,
        "tdn": 1
      },
      "70": {
        "ca": 6.2,
        "cp": 193,
        "dm": 1.8,
        "dm_percent": 2.6,
        "p": 5.6,
        "tdn": 1.06
      }
    },
    "lactation_late_twins": {
      "50": {
        "ca": 8.9,
        "cp": 304,
        "dm": 2.1,
        "dm_percent": 4.2,
        "p": 6.1,
        "tdn": 1.36
      },
      "60": {
        "ca": 9.1,
        "cp": 319,
        "dm": 2.3,
        "dm_percent": 3.8,
        "p": 6.6,
        "tdn": 1.5
      },
      "70": {
        "ca": 9.3,
        "cp": 334,
        "dm": 2.5,
        "dm_percent": 3.6,
        "p": 7,
        "tdn": 1.63
      }
    },
    "lambs_early_weaned_moderate": {
      "10": {
        "ca": 4,
        "cp": 127,
        "dm": 0.5,
        "dm_percent": 5,
        "p": 1.9,
        "tdn": 0.4
      },
      "20": {
        "ca": 5.4,
        "cp": 167,
        "dm": 1,
        "dm_percent": 5,
        "p": 2.5,
        "tdn": 0.8
      },
      "30": {
        "ca": 6.7,
        "cp": 191,
        "dm": 1.3,
        "dm_percent": 4.3,
        "p": 3.2,
        "tdn": 1
      },
      "40": {
        "ca": 7.7,
        "cp": 202,
        "dm": 1.5,
        "dm_percent": 3.8,
        "p": 3.9,
        "tdn": 1.16
      },
      "50": {
        "ca": 7,
        "cp": 181,
        "dm": 1.5,
        "dm_percent": 3,
        "p": 3.8,
        "tdn": 1.16
      }
    },
    "lambs_early_weaned_rapid": {
      "10": {
        "ca": 4.9,
        "cp": 157,
        "dm": 0.6,
        "dm_percent": 6,
        "p": 2.2,
        "tdn": 0.48
      },
      "20": {
        "ca": 6.5,
        "cp": 205,
        "dm": 1.2,
        "dm_percent": 6,
        "p": 2.9,
        "tdn": 0.92
      },
      "30": {
        "ca": 7.2,
        "cp": 216,
        "dm": 1.4,
        "dm_percent": 4.7,
        "p": 3.4,
        "tdn": 1.1
      },
      "40": {
        "ca": 8.6,
        "cp": 234,
        "dm": 1.5,
        "dm_percent": 3.8,
        "p": 4.3,
        "tdn": 1.14
      },
      "50": {
        "ca": 9.4,
        "cp": 240,
        "dm": 1.7,
        "dm_percent": 3.4,
        "p": 4.8,
        "tdn": 1.29
      },
      "60": {
        "ca": 8.2,
        "cp": 240,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 4.5,
        "tdn": 1.29
      }
    },
    "lambs_finishing": {
      "30": {
        "ca": 6.6,
        "cp": 191,
        "dm": 1.3,
        "dm_percent": 4.3,
        "p": 3.2,
        "tdn": 0.94
      },
      "40": {
        "ca": 6.6,
        "cp": 185,
        "dm": 1.6,
        "dm_percent": 4,
        "p": 3.3,
        "tdn": 1.22
      },
      "50": {
        "ca": 5.6,
        "cp": 160,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 3,
        "tdn": 1.23
      }
    },
    "maintenance": {
      "50": {
        "ca": 2,
        "cp": 95,
        "dm": 1,
        "dm_percent": 2,
        "p": 1.8,
        "tdn": 0.55
      },
      "60": {
        "ca": 2.3,
        "cp": 104,
        "dm": 1.1,
        "dm_percent": 1.8,
        "p": 2.1,
        "tdn": 0.61
      },
      "70": {
        "ca": 2.5,
        "cp": 113,
        "dm": 1.2,
        "dm_percent": 1.7,
        "p": 2.4,
        "tdn": 0.66
      }
    },
    "replacement_ewe_lambs": {
      "30": {
        "ca": 6.4,
        "cp": 185,
        "dm": 1.2,
        "dm_percent": 4,
        "p": 2.6,
        "tdn": 0.78
      },
      "40": {
        "ca": 5.9,
        "cp": 176,
        "dm": 1.4,
        "dm_percent": 3.5,
        "p": 2.6,
        "tdn": 0.91
      },
      "50": {
        "ca": 4.8,
        "cp": 136,
        "dm": 1.5,
        "dm_percent": 3,
        "p": 2.4,
        "tdn": 0.88
      }
    },
    "replacement_ram_lambs": {
      "40": {
        "ca": 7.8,
        "cp": 243,
        "dm": 1.8,
        "dm_percent": 4.5,
        "p": 3.7,
        "tdn": 1.1
      },
      "60": {
        "ca": 8.4,
        "cp": 263,
        "dm": 2.4,
        "dm_percent": 4,
        "p": 4.2,
        "tdn": 1.5
      },
      "80": {
        "ca": 8.5,
        "cp": 268,
        "dm": 2.8,
        "dm_percent": 3.5,
        "p": 4.6,
        "tdn": 1.8
      }
    }
  }
};
var units5 = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "requirementsUnits": {
    "ca": "g",
    "cp": "g",
    "dm": "Kg",
    "dm_percent": "% Body Weight",
    "p": "g",
    "tdn": "Kg"
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};

// ../feed-data-rabbit/dist/index.js
var requirements6 = {
  "gestation": {
    "ca": 0.45,
    "carotene": 0.83,
    "cl": 0.3,
    "cu": 3,
    "de": 2500,
    "fat": 2,
    "fiber": 11,
    "i": 0.2,
    "na": 0.2,
    "p": 0.37,
    "protein": 15,
    "tdn": 58,
    "vit_a": 1160
  },
  "growth": {
    "ca": 0.4,
    "carotene": 0.83,
    "cl": 0.3,
    "cu": 3,
    "de": 2500,
    "fat": 2,
    "fiber": 11,
    "i": 0.2,
    "lysine": 0.65,
    "methionine": 0.6,
    "na": 0.2,
    "p": 0.22,
    "protein": 16,
    "tdn": 65,
    "vit_a": 580
  },
  "lactation": {
    "ca": 0.75,
    "cl": 0.3,
    "cu": 3,
    "de": 2500,
    "fat": 2,
    "fiber": 11,
    "i": 0.2,
    "na": 0.2,
    "p": 0.5,
    "protein": 17,
    "tdn": 70
  },
  "maintenance": {
    "cl": 0.3,
    "cu": 3,
    "de": 2100,
    "fat": 2,
    "fiber": 14,
    "i": 0.2,
    "na": 0.2,
    "protein": 12,
    "tdn": 55
  }
};
var units6 = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "requirementsUnits": {
    "ca": "%",
    "carotene": "mg",
    "cl": "%",
    "cu": "mg",
    "de": "Kcal",
    "fat": "%",
    "fiber": "%",
    "i": "mg",
    "lysine": "%",
    "methionine": "%",
    "na": "%",
    "p": "%",
    "protein": "%",
    "tdn": "%",
    "vit_a": "IU"
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};

// ../feed-data-poultry/dist/index.js
var requirements7 = {};
var units7 = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};

// ../../node_modules/.pnpm/@vetwo+nutrition-units@1.0.0/node_modules/@vetwo/nutrition-units/dist/index.js
var TARGET_UNITS = {
  cp: "g/day",
  trueProtein: "g/day",
  lys: "g/day",
  methionine: "g/day",
  metCys: "g/day",
  ee: "g/day",
  cf: "g/day",
  ndf: "g/day",
  adf: "g/day",
  lignin: "g/day",
  ash: "g/day",
  starch: "g/day",
  sugar: "g/day",
  totalCarbohydrates: "g/day",
  tdn: "g/day",
  dryMatter: "%",
  moisture: "%",
  ca: "g/day",
  p: "g/day",
  availableP: "g/day",
  mg: "g/day",
  k: "g/day",
  na: "g/day",
  cl: "g/day",
  s: "g/day",
  fe: "mg/day",
  mn: "mg/day",
  cu: "mg/day",
  zn: "mg/day",
  co: "mg/day",
  i: "mg/day",
  se: "mg/day",
  mo: "mg/day",
  cr: "mg/day",
  vitA: "IU/day",
  vitD: "IU/day",
  vitE: "IU/day",
  vitK: "IU/day",
  vitC: "mg/day",
  vitB1: "mg/day",
  vitB2: "mg/day",
  vitB3: "mg/day",
  vitB5: "mg/day",
  vitB6: "mg/day",
  vitB7: "mg/day",
  vitB9: "mg/day",
  vitB12: "mg/day",
  ge: "Mcal/day",
  de: "Mcal/day",
  me: "Kcal/day",
  nel: "Mcal/day",
  nem: "Mcal/day",
  neg: "Mcal/day",
  cost: "cur/day"
};
var TargetUnitRegistry = class {
  overrides = /* @__PURE__ */ new Map;
  getTargetUnit(nutrientKey) {
    return this.overrides.get(nutrientKey) ?? TARGET_UNITS[nutrientKey];
  }
  override(nutrientKey, unitSymbol) {
    this.overrides.set(nutrientKey, unitSymbol);
  }
};
var defaultTargetUnitRegistry = new TargetUnitRegistry;
var NUTRIENT_CONTRIBUTION_RULE = "nutrition.nutrientContribution";
var DIET_COST_RULE = "nutrition.dietCost";
function registerNutritionRules(registry = defaultCalculationRuleRegistry, _targetUnits = defaultTargetUnitRegistry) {
  registry.register(NUTRIENT_CONTRIBUTION_RULE, (...inputs) => {
    const feedIntake = inputs[0];
    const nutrientConcentration = inputs[1];
    if (!feedIntake || !nutrientConcentration) {
      throw new Error(`${NUTRIENT_CONTRIBUTION_RULE} expects [feedIntake, nutrientConcentration], received ${inputs.length} input(s)`);
    }
    return feedIntake.multiply(nutrientConcentration);
  });
  registry.register(DIET_COST_RULE, (...inputs) => {
    const feedIntake = inputs[0];
    const pricePerKg = inputs[1];
    if (!feedIntake || !pricePerKg) {
      throw new Error(`${DIET_COST_RULE} expects [feedIntake, pricePerKg], received ${inputs.length} input(s)`);
    }
    return feedIntake.multiply(pricePerKg);
  });
}
var NutritionMath = class {
  constructor(rules = defaultCalculationRuleRegistry, targetUnits = defaultTargetUnitRegistry) {
    this.rules = rules;
    this.targetUnits = targetUnits;
  }
  rules;
  targetUnits;
  calculate(feedIntake, nutrientConcentration, nutrientKey) {
    const raw = this.rules.run(NUTRIENT_CONTRIBUTION_RULE, feedIntake, nutrientConcentration);
    const targetUnit = this.targetUnits.getTargetUnit(nutrientKey);
    return raw.to(targetUnit);
  }
  calculateCost(feedIntake, pricePerKg) {
    const raw = this.rules.run(DIET_COST_RULE, feedIntake, pricePerKg);
    return raw.to(this.targetUnits.getTargetUnit("cost"));
  }
  sum(contributions) {
    if (contributions.length === 0)
      throw new Error("sum() requires at least one quantity");
    return contributions.reduce((acc, q) => acc.add(q));
  }
};
var nutritionMath = new NutritionMath;
var CoefficientResolver = class {
  constructor(math = nutritionMath) {
    this.math = math;
  }
  math;
  getCoefficient(feedUnitIntake, nutrientConcentration, nutrientKey) {
    const contribution = this.math.calculate(feedUnitIntake, nutrientConcentration, nutrientKey);
    if (!Number.isFinite(contribution.value)) {
      throw new Error(`CoefficientResolver.getCoefficient produced non-finite value ${contribution.value}`);
    }
    return contribution.value;
  }
  getCostCoefficient(feedUnitIntake, pricePerKg) {
    const v = this.math.calculateCost(feedUnitIntake, pricePerKg).value;
    if (!Number.isFinite(v))
      throw new Error(`CoefficientResolver.getCostCoefficient produced non-finite value ${v}`);
    return v;
  }
  getBound(quantity, targetUnit) {
    const v = quantity.to(targetUnit).value;
    if (!Number.isFinite(v))
      throw new Error(`CoefficientResolver.getBound produced non-finite value ${v}`);
    return v;
  }
};
var coefficientResolver = new CoefficientResolver;
var NutritionError = class extends UnitEngineError {
  constructor(message) {
    super(message);
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
};
var InvalidNutrientKindError = class extends NutritionError {
  constructor(id, detail) {
    super(`Invalid nutrient kind "${id}"${detail ? `: ${detail}` : ""}`);
  }
};
var InvalidNutritionBasisError = class extends NutritionError {
  constructor(basis, detail) {
    super(`Invalid nutrition basis "${basis}"${detail ? `: ${detail}` : ""}`);
  }
};
var NutritionContextError = class extends NutritionError {
  constructor(message) {
    super(message);
  }
};
var KIND_ID_PATTERN2 = /^[a-z][a-zA-Z0-9_-]*$/;
var ALIAS_PATTERN = /^[a-zA-Z][a-zA-Z0-9._\-:]*$/;
function assertDeclarative2(value, owner, depth = 0) {
  if (depth > 4)
    throw new UnitEngineError(`${owner} metadata is nested too deeply`);
  if (value === null || value === undefined)
    return;
  const t = typeof value;
  if (t === "function" || t === "symbol") {
    throw new UnitEngineError(`${owner} metadata must not contain executable values`);
  }
  if (t !== "object")
    return;
  if (Array.isArray(value)) {
    for (const item of value)
      assertDeclarative2(item, owner, depth + 1);
    return;
  }
  const record = value;
  if (Object.prototype.hasOwnProperty.call(record, "__proto__") || Object.prototype.hasOwnProperty.call(record, "constructor") || Object.prototype.hasOwnProperty.call(record, "prototype")) {
    throw new UnitEngineError(`${owner} metadata contains forbidden keys`);
  }
  for (const v of Object.values(record))
    assertDeclarative2(v, owner, depth + 1);
}
var NutrientKindRegistry = class _NutrientKindRegistry {
  kinds = /* @__PURE__ */ new Map;
  aliasToId = /* @__PURE__ */ new Map;
  constructor(seed = defaultSeedKinds2()) {
    for (const kind of seed)
      this.register(kind);
  }
  register(kind) {
    if (!kind || typeof kind !== "object" || Array.isArray(kind)) {
      throw new InvalidNutrientKindError(String(kind?.id ?? "unknown"), "kind must be a plain object");
    }
    const record = kind;
    if (Object.prototype.hasOwnProperty.call(record, "__proto__") || Object.prototype.hasOwnProperty.call(record, "constructor") || Object.prototype.hasOwnProperty.call(record, "prototype")) {
      throw new InvalidNutrientKindError(String(kind.id ?? "unknown"), "forbidden keys");
    }
    if (typeof kind.id !== "string" || !KIND_ID_PATTERN2.test(kind.id)) {
      throw new InvalidNutrientKindError(String(kind.id), `id must match ${KIND_ID_PATTERN2}`);
    }
    const lowerId = kind.id.toLowerCase();
    if (this.kinds.has(lowerId)) {
      throw new InvalidNutrientKindError(kind.id, "already registered");
    }
    if (typeof kind.name !== "string" || kind.name.trim().length === 0) {
      throw new InvalidNutrientKindError(kind.id, "needs a non-empty name");
    }
    if (kind.symbol !== undefined && (typeof kind.symbol !== "string" || kind.symbol.trim().length === 0)) {
      throw new InvalidNutrientKindError(kind.id, "symbol must be a non-empty string if provided");
    }
    if (kind.aliases !== undefined) {
      if (!Array.isArray(kind.aliases)) {
        throw new InvalidNutrientKindError(kind.id, "aliases must be an array of strings");
      }
      for (const alias of kind.aliases) {
        if (typeof alias !== "string" || !ALIAS_PATTERN.test(alias)) {
          throw new InvalidNutrientKindError(kind.id, `alias "${String(alias)}" must match ${ALIAS_PATTERN}`);
        }
        const lowerAlias = alias.toLowerCase();
        if (this.aliasToId.has(lowerAlias) || this.kinds.has(lowerAlias)) {
          throw new InvalidNutrientKindError(kind.id, `alias "${alias}" collides with an existing kind or alias`);
        }
      }
    }
    if (kind.defaultUnit !== undefined && (typeof kind.defaultUnit !== "string" || kind.defaultUnit.trim().length === 0)) {
      throw new InvalidNutrientKindError(kind.id, "defaultUnit must be a non-empty string if provided");
    }
    assertDeclarative2(kind.metadata, `Nutrient kind "${kind.id}"`);
    const frozen = Object.freeze({
      ...kind,
      id: lowerId,
      aliases: kind.aliases ? Object.freeze([...kind.aliases]) : undefined,
      metadata: kind.metadata ? Object.freeze({ ...kind.metadata }) : undefined
    });
    this.kinds.set(lowerId, frozen);
    if (frozen.aliases) {
      for (const alias of frozen.aliases) {
        this.aliasToId.set(alias.toLowerCase(), lowerId);
      }
    }
    this.aliasToId.set(lowerId, lowerId);
  }
  has(id) {
    if (typeof id !== "string")
      return false;
    return this.aliasToId.has(id.toLowerCase());
  }
  require(id) {
    if (typeof id !== "string" || id.trim().length === 0) {
      throw new InvalidNutrientKindError(String(id), "id must be a non-empty string");
    }
    const lower = id.toLowerCase();
    const canonical = this.aliasToId.get(lower);
    if (!canonical)
      throw new InvalidNutrientKindError(id, "unknown nutrient kind");
    const kind = this.kinds.get(canonical);
    if (!kind)
      throw new InvalidNutrientKindError(id, "unknown nutrient kind");
    return kind;
  }
  resolve(id) {
    if (typeof id !== "string")
      return;
    return this.aliasToId.get(id.toLowerCase());
  }
  list() {
    return [...this.kinds.values()].sort((a, b) => a.id.localeCompare(b.id));
  }
  snapshot() {
    const snap = new _NutrientKindRegistry([]);
    for (const [id, kind] of this.kinds)
      snap.kinds.set(id, kind);
    for (const [alias, canonical] of this.aliasToId)
      snap.aliasToId.set(alias, canonical);
    return snap;
  }
  get size() {
    return this.kinds.size;
  }
};
function defaultSeedKinds2() {
  return [
    {
      id: "cp",
      name: "Crude Protein",
      aliases: ["crudeProtein", "protein", "nutrient:crude-protein", "nutrient:protein", "CP"],
      category: "macro-nutrient",
      family: "protein",
      description: "Crude protein",
      defaultUnit: "g/day",
      metadata: { group: "macro" }
    },
    {
      id: "trueProtein",
      name: "True Protein",
      aliases: ["TP", "nutrient:true-protein"],
      category: "macro-nutrient",
      family: "protein",
      description: "True protein (distinct from crude protein)",
      defaultUnit: "g/day"
    },
    {
      id: "lys",
      name: "Lysine",
      category: "macro-nutrient",
      family: "protein",
      description: "Lysine (amino acid)",
      defaultUnit: "g/day"
    },
    {
      id: "methionine",
      name: "Methionine",
      aliases: ["met", "nutrient:methionine"],
      category: "macro-nutrient",
      family: "protein",
      description: "Methionine",
      defaultUnit: "g/day"
    },
    {
      id: "metCys",
      name: "Methionine + Cystine",
      category: "macro-nutrient",
      family: "protein",
      description: "Met + Cys",
      defaultUnit: "g/day"
    },
    {
      id: "ee",
      name: "Ether Extract",
      aliases: ["fat", "totalFat", "nutrient:ether-extract", "nutrient:fat"],
      category: "macro-nutrient",
      family: "lipid",
      description: "Ether extract (crude fat)",
      defaultUnit: "g/day"
    },
    {
      id: "cf",
      name: "Crude Fiber",
      aliases: ["nutrient:crude-fiber", "CF"],
      category: "macro-nutrient",
      family: "fiber",
      description: "Crude fiber",
      defaultUnit: "g/day"
    },
    {
      id: "ndf",
      name: "Neutral Detergent Fiber",
      aliases: ["nutrient:ndf"],
      category: "macro-nutrient",
      family: "fiber",
      description: "NDF",
      defaultUnit: "g/day"
    },
    {
      id: "adf",
      name: "Acid Detergent Fiber",
      aliases: ["nutrient:adf"],
      category: "macro-nutrient",
      family: "fiber",
      description: "ADF",
      defaultUnit: "g/day"
    },
    {
      id: "lignin",
      name: "Lignin",
      aliases: ["ADL", "nutrient:lignin"],
      category: "macro-nutrient",
      family: "fiber",
      description: "Lignin",
      defaultUnit: "g/day"
    },
    {
      id: "ash",
      name: "Ash",
      category: "macro-nutrient",
      family: "proximate",
      description: "Ash",
      defaultUnit: "g/day"
    },
    {
      id: "starch",
      name: "Starch",
      category: "macro-nutrient",
      family: "carbohydrate",
      description: "Starch",
      defaultUnit: "g/day"
    },
    {
      id: "sugar",
      name: "Sugar",
      aliases: ["sugars", "nutrient:sugar"],
      category: "macro-nutrient",
      family: "carbohydrate",
      description: "Sugar",
      defaultUnit: "g/day"
    },
    {
      id: "totalCarbohydrates",
      name: "Total Carbohydrates",
      aliases: ["CHO", "carbohydrates", "nutrient:total-carbohydrates"],
      category: "macro-nutrient",
      family: "carbohydrate",
      description: "Total carbohydrates",
      defaultUnit: "g/day"
    },
    {
      id: "tdn",
      name: "Total Digestible Nutrients",
      category: "macro-nutrient",
      family: "proximate",
      description: "TDN",
      defaultUnit: "g/day"
    },
    {
      id: "dryMatter",
      name: "Dry Matter",
      aliases: ["DM", "nutrient:dry-matter"],
      category: "proximate",
      family: "proximate",
      description: "Dry matter content — distinct from basis context",
      defaultUnit: "%"
    },
    {
      id: "moisture",
      name: "Moisture",
      aliases: ["water", "nutrient:moisture"],
      category: "proximate",
      family: "proximate",
      description: "Moisture content",
      defaultUnit: "%"
    },
    {
      id: "ca",
      name: "Calcium",
      symbol: "Ca",
      aliases: ["nutrient:calcium", "Ca"],
      category: "macro-mineral",
      family: "mineral",
      description: "Calcium",
      defaultUnit: "g/day"
    },
    {
      id: "p",
      name: "Phosphorus",
      symbol: "P",
      aliases: ["nutrient:phosphorus"],
      category: "macro-mineral",
      family: "mineral",
      description: "Phosphorus",
      defaultUnit: "g/day"
    },
    {
      id: "availableP",
      name: "Available Phosphorus",
      category: "macro-mineral",
      family: "mineral",
      description: "Available P",
      defaultUnit: "g/day"
    },
    {
      id: "mg",
      name: "Magnesium",
      symbol: "Mg",
      aliases: ["nutrient:magnesium", "Mg"],
      category: "macro-mineral",
      family: "mineral",
      description: "Magnesium",
      defaultUnit: "g/day"
    },
    {
      id: "k",
      name: "Potassium",
      symbol: "K",
      aliases: ["nutrient:potassium"],
      category: "macro-mineral",
      family: "mineral",
      description: "Potassium",
      defaultUnit: "g/day"
    },
    {
      id: "na",
      name: "Sodium",
      symbol: "Na",
      aliases: ["nutrient:sodium"],
      category: "macro-mineral",
      family: "mineral",
      description: "Sodium",
      defaultUnit: "g/day"
    },
    {
      id: "cl",
      name: "Chlorine",
      symbol: "Cl",
      aliases: ["nutrient:chlorine", "chloride"],
      category: "macro-mineral",
      family: "mineral",
      description: "Chlorine",
      defaultUnit: "g/day"
    },
    {
      id: "s",
      name: "Sulfur",
      symbol: "S",
      aliases: ["nutrient:sulfur"],
      category: "macro-mineral",
      family: "mineral",
      description: "Sulfur",
      defaultUnit: "g/day"
    },
    {
      id: "fe",
      name: "Iron",
      symbol: "Fe",
      aliases: ["nutrient:iron"],
      category: "trace-mineral",
      family: "mineral",
      description: "Iron",
      defaultUnit: "mg/day"
    },
    {
      id: "mn",
      name: "Manganese",
      symbol: "Mn",
      aliases: ["nutrient:manganese"],
      category: "trace-mineral",
      family: "mineral",
      description: "Manganese",
      defaultUnit: "mg/day"
    },
    {
      id: "cu",
      name: "Copper",
      symbol: "Cu",
      aliases: ["nutrient:copper"],
      category: "trace-mineral",
      family: "mineral",
      description: "Copper",
      defaultUnit: "mg/day"
    },
    {
      id: "zn",
      name: "Zinc",
      symbol: "Zn",
      aliases: ["nutrient:zinc"],
      category: "trace-mineral",
      family: "mineral",
      description: "Zinc",
      defaultUnit: "mg/day"
    },
    {
      id: "co",
      name: "Cobalt",
      symbol: "Co",
      aliases: ["nutrient:cobalt"],
      category: "trace-mineral",
      family: "mineral",
      description: "Cobalt",
      defaultUnit: "mg/day"
    },
    {
      id: "i",
      name: "Iodine",
      symbol: "I",
      aliases: ["nutrient:iodine"],
      category: "trace-mineral",
      family: "mineral",
      description: "Iodine",
      defaultUnit: "mg/day"
    },
    {
      id: "se",
      name: "Selenium",
      symbol: "Se",
      aliases: ["nutrient:selenium"],
      category: "trace-mineral",
      family: "mineral",
      description: "Selenium",
      defaultUnit: "mg/day"
    },
    {
      id: "mo",
      name: "Molybdenum",
      symbol: "Mo",
      aliases: ["nutrient:molybdenum"],
      category: "trace-mineral",
      family: "mineral",
      description: "Molybdenum",
      defaultUnit: "mg/day"
    },
    {
      id: "cr",
      name: "Chromium",
      symbol: "Cr",
      aliases: ["nutrient:chromium"],
      category: "trace-mineral",
      family: "mineral",
      description: "Chromium",
      defaultUnit: "mg/day"
    },
    {
      id: "vitA",
      name: "Vitamin A",
      aliases: ["nutrient:vitamin-a"],
      category: "vitamin",
      family: "vitamin",
      description: "Vitamin A",
      defaultUnit: "IU/day",
      chemicalMetadata: { forms: ["retinol"] }
    },
    {
      id: "vitD",
      name: "Vitamin D",
      aliases: ["nutrient:vitamin-d"],
      category: "vitamin",
      family: "vitamin",
      description: "Vitamin D",
      defaultUnit: "IU/day",
      chemicalMetadata: { forms: ["cholecalciferol"] }
    },
    {
      id: "vitE",
      name: "Vitamin E",
      aliases: ["nutrient:vitamin-e"],
      category: "vitamin",
      family: "vitamin",
      description: "Vitamin E",
      defaultUnit: "IU/day",
      chemicalMetadata: { forms: ["alpha-tocopherol"] }
    },
    {
      id: "vitK",
      name: "Vitamin K",
      aliases: ["nutrient:vitamin-k"],
      category: "vitamin",
      family: "vitamin",
      description: "Vitamin K",
      defaultUnit: "IU/day"
    },
    {
      id: "vitC",
      name: "Vitamin C",
      aliases: ["nutrient:vitamin-c", "ascorbicAcid"],
      category: "vitamin",
      family: "vitamin",
      description: "Vitamin C (ascorbic acid)",
      defaultUnit: "mg/day"
    },
    {
      id: "vitB1",
      name: "Vitamin B1",
      aliases: ["thiamine", "nutrient:vitamin-b1", "nutrient:thiamine"],
      category: "vitamin",
      family: "vitamin",
      description: "Thiamine",
      defaultUnit: "mg/day"
    },
    {
      id: "vitB2",
      name: "Vitamin B2",
      aliases: ["riboflavin", "nutrient:vitamin-b2", "nutrient:riboflavin"],
      category: "vitamin",
      family: "vitamin",
      description: "Riboflavin",
      defaultUnit: "mg/day"
    },
    {
      id: "vitB3",
      name: "Vitamin B3",
      aliases: ["niacin", "nutrient:vitamin-b3", "nutrient:niacin"],
      category: "vitamin",
      family: "vitamin",
      description: "Niacin",
      defaultUnit: "mg/day"
    },
    {
      id: "vitB5",
      name: "Vitamin B5",
      aliases: ["pantothenicAcid", "nutrient:vitamin-b5"],
      category: "vitamin",
      family: "vitamin",
      description: "Pantothenic acid",
      defaultUnit: "mg/day"
    },
    {
      id: "vitB6",
      name: "Vitamin B6",
      aliases: ["pyridoxine", "nutrient:vitamin-b6", "nutrient:pyridoxine"],
      category: "vitamin",
      family: "vitamin",
      description: "Pyridoxine",
      defaultUnit: "mg/day"
    },
    {
      id: "vitB7",
      name: "Vitamin B7",
      aliases: ["biotin", "nutrient:vitamin-b7", "nutrient:biotin"],
      category: "vitamin",
      family: "vitamin",
      description: "Biotin",
      defaultUnit: "mg/day"
    },
    {
      id: "vitB9",
      name: "Vitamin B9",
      aliases: ["folate", "folicAcid", "nutrient:vitamin-b9", "nutrient:folate"],
      category: "vitamin",
      family: "vitamin",
      description: "Folate",
      defaultUnit: "mg/day"
    },
    {
      id: "vitB12",
      name: "Vitamin B12",
      aliases: ["cobalamin", "nutrient:vitamin-b12", "nutrient:cobalamin"],
      category: "vitamin",
      family: "vitamin",
      description: "Cobalamin",
      defaultUnit: "mg/day"
    },
    {
      id: "ge",
      name: "Gross Energy",
      aliases: ["nutrient:gross-energy"],
      category: "energy",
      family: "energy",
      description: "Gross energy",
      defaultUnit: "Mcal/day"
    },
    {
      id: "de",
      name: "Digestible Energy",
      aliases: ["nutrient:digestible-energy"],
      category: "energy",
      family: "energy",
      description: "DE",
      defaultUnit: "Mcal/day"
    },
    {
      id: "me",
      name: "Metabolizable Energy",
      aliases: ["nutrient:metabolizable-energy"],
      category: "energy",
      family: "energy",
      description: "ME",
      defaultUnit: "Kcal/day"
    },
    {
      id: "nel",
      name: "Net Energy for Lactation",
      aliases: ["nutrient:nel"],
      category: "energy",
      family: "energy",
      description: "NE_L",
      defaultUnit: "Mcal/day"
    },
    {
      id: "nem",
      name: "Net Energy for Maintenance",
      aliases: ["nutrient:nem"],
      category: "energy",
      family: "energy",
      description: "NE_M",
      defaultUnit: "Mcal/day"
    },
    {
      id: "neg",
      name: "Net Energy for Gain",
      aliases: ["nutrient:neg"],
      category: "energy",
      family: "energy",
      description: "NE_G",
      defaultUnit: "Mcal/day"
    },
    {
      id: "cost",
      name: "Cost",
      category: "economics",
      description: "Feed cost",
      defaultUnit: "cur/day"
    }
  ];
}
var defaultNutrientKindRegistry = new NutrientKindRegistry;
var BASIS_ID_PATTERN = /^[a-z][a-zA-Z0-9_-]*$/;
var ALIAS_PATTERN2 = /^[a-zA-Z][a-zA-Z0-9._-]*$/;
function assertDeclarative22(value, owner, depth = 0) {
  if (depth > 4)
    throw new NutritionError(`${owner} metadata is nested too deeply`);
  if (value === null || value === undefined)
    return;
  const t = typeof value;
  if (t === "function" || t === "symbol")
    throw new NutritionError(`${owner} metadata must not contain executable values`);
  if (t !== "object")
    return;
  if (Array.isArray(value)) {
    for (const item of value)
      assertDeclarative22(item, owner, depth + 1);
    return;
  }
  const record = value;
  if (Object.prototype.hasOwnProperty.call(record, "__proto__") || Object.prototype.hasOwnProperty.call(record, "constructor") || Object.prototype.hasOwnProperty.call(record, "prototype")) {
    throw new NutritionError(`${owner} metadata contains forbidden keys`);
  }
  for (const v of Object.values(record))
    assertDeclarative22(v, owner, depth + 1);
}
var BasisRegistry = class _BasisRegistry {
  bases = /* @__PURE__ */ new Map;
  aliasToId = /* @__PURE__ */ new Map;
  constructor(seed = defaultSeedBases()) {
    for (const basis of seed)
      this.register(basis);
  }
  register(def) {
    if (!def || typeof def !== "object" || Array.isArray(def)) {
      throw new InvalidNutritionBasisError(String(def?.id ?? "unknown"), "basis must be a plain object");
    }
    const record = def;
    if (Object.prototype.hasOwnProperty.call(record, "__proto__") || Object.prototype.hasOwnProperty.call(record, "constructor") || Object.prototype.hasOwnProperty.call(record, "prototype")) {
      throw new InvalidNutritionBasisError(String(def.id ?? "unknown"), "forbidden keys");
    }
    if (typeof def.id !== "string" || !BASIS_ID_PATTERN.test(def.id)) {
      throw new InvalidNutritionBasisError(String(def.id), `id must match ${BASIS_ID_PATTERN}`);
    }
    const lowerId = def.id.toLowerCase();
    if (this.bases.has(lowerId)) {
      throw new InvalidNutritionBasisError(def.id, "already registered");
    }
    if (typeof def.name !== "string" || def.name.trim().length === 0) {
      throw new InvalidNutritionBasisError(def.id, "needs a non-empty name");
    }
    if (def.aliases !== undefined) {
      if (!Array.isArray(def.aliases))
        throw new InvalidNutritionBasisError(def.id, "aliases must be an array");
      for (const alias of def.aliases) {
        if (typeof alias !== "string" || !ALIAS_PATTERN2.test(alias)) {
          throw new InvalidNutritionBasisError(def.id, `alias "${String(alias)}" invalid`);
        }
        const lowerAlias = alias.toLowerCase();
        if (this.aliasToId.has(lowerAlias) || this.bases.has(lowerAlias)) {
          throw new InvalidNutritionBasisError(def.id, `alias "${alias}" collides`);
        }
      }
    }
    if (def.unitBasis !== undefined && typeof def.unitBasis !== "string") {
      throw new InvalidNutritionBasisError(def.id, "unitBasis must be a string if provided");
    }
    assertDeclarative22(def.metadata, `Basis "${def.id}"`);
    const frozen = Object.freeze({
      ...def,
      id: lowerId,
      aliases: def.aliases ? Object.freeze([...def.aliases]) : undefined,
      metadata: def.metadata ? Object.freeze({ ...def.metadata }) : undefined
    });
    this.bases.set(lowerId, frozen);
    this.aliasToId.set(lowerId, lowerId);
    if (frozen.aliases) {
      for (const alias of frozen.aliases)
        this.aliasToId.set(alias.toLowerCase(), lowerId);
    }
    if (frozen.unitBasis) {
      const lowerUnitBasis = frozen.unitBasis.toLowerCase();
      if (!this.aliasToId.has(lowerUnitBasis))
        this.aliasToId.set(lowerUnitBasis, lowerId);
    }
  }
  has(id) {
    if (typeof id !== "string")
      return false;
    return this.aliasToId.has(id.toLowerCase());
  }
  require(id) {
    if (typeof id !== "string" || id.trim().length === 0)
      throw new InvalidNutritionBasisError(String(id), "id must be non-empty");
    const canonical = this.aliasToId.get(id.toLowerCase());
    if (!canonical)
      throw new InvalidNutritionBasisError(id, "unknown basis");
    const def = this.bases.get(canonical);
    if (!def)
      throw new InvalidNutritionBasisError(id, "unknown basis");
    return def;
  }
  resolve(id) {
    if (typeof id !== "string")
      return;
    return this.aliasToId.get(id.toLowerCase());
  }
  list() {
    return [...this.bases.values()].sort((a, b) => a.id.localeCompare(b.id));
  }
  snapshot() {
    const snap = new _BasisRegistry([]);
    for (const [id, def] of this.bases)
      snap.bases.set(id, def);
    for (const [alias, canonical] of this.aliasToId)
      snap.aliasToId.set(alias, canonical);
    return snap;
  }
  get size() {
    return this.bases.size;
  }
};
function defaultSeedBases() {
  return [
    {
      id: "asFed",
      name: "As-fed",
      aliases: ["as-fed", "as_fed", "af", "fresh"],
      description: "Composition relative to total weight including moisture",
      unitBasis: undefined
    },
    {
      id: "dryMatter",
      name: "Dry Matter",
      aliases: ["DM", "dry-matter", "dry_matter", "dm", "dry"],
      description: "Composition relative to dry weight (moisture removed)",
      unitBasis: "DM"
    },
    {
      id: "freshMatter",
      name: "Fresh Matter",
      aliases: ["FM", "fresh-matter"],
      description: "Fresh weight basis",
      unitBasis: "FM"
    },
    {
      id: "wet",
      name: "Wet Basis",
      aliases: ["WB", "wet-basis"],
      description: "Wet basis (alternative to as-fed)",
      unitBasis: "WB"
    },
    {
      id: "normalized",
      name: "Normalized",
      aliases: ["norm", "normalized-basis"],
      description: "Normalized basis (e.g., 88% DM reference)",
      unitBasis: undefined
    }
  ];
}
var defaultBasisRegistry = new BasisRegistry;
var migrations = /* @__PURE__ */ new Map;
function registerMigration(fromVersion, toVersion, fn) {
  const key = `${fromVersion}->${toVersion}`;
  if (migrations.has(key))
    throw new NutritionContextError(`migration already registered for ${key}`);
  migrations.set(key, fn);
}
registerMigration(0, 1, (data) => {
  const r = data;
  if (!r || typeof r !== "object" || Array.isArray(r))
    throw new NutritionContextError("invalid v0 data for migration");
  return {
    version: 1,
    type: "nutrition-measurement",
    schemaVersion: 1,
    measurement: r.measurement ?? {
      version: 1,
      type: "measurement",
      value: r.value,
      uncertainty: { version: 1, type: "quantity", value: 0, unit: r.unit },
      method: "linearized"
    },
    nutrient: r.nutrient ?? r.nutrientId ?? "unknown",
    basis: r.basis ?? "asFed",
    context: r.context,
    metadata: r.metadata
  };
});
registerNutritionRules();

// calc/requirements/resolver.ts
var DEFAULT_DATA_VERSION = "1.0.0";
var DEFAULT_FORMAT = "typescript";
var SOURCE_UNIT_ALIASES = {
  Kg: "kg",
  UI: "IU"
};
var KNOWN_NUTRIENT_KEYS = new Set([
  "cp",
  "lys",
  "methionine",
  "metCys",
  "ee",
  "cf",
  "ndf",
  "adf",
  "ash",
  "starch",
  "sugar",
  "tdn",
  "ca",
  "p",
  "availableP",
  "mg",
  "k",
  "na",
  "cl",
  "s",
  "fe",
  "mn",
  "cu",
  "zn",
  "co",
  "i",
  "se",
  "vitA",
  "vitD",
  "vitE",
  "de",
  "me",
  "nel",
  "cost"
]);
var speciesRawData = new Map([
  [
    "horse",
    {
      species: "horse",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements,
      units: mergeRequirementsUnits(units, "horse"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "dairy",
    {
      species: "dairy",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements2,
      units: mergeRequirementsUnits(units2, "dairy"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "beef",
    {
      species: "beef",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements3,
      units: mergeRequirementsUnits(units3, "beef"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "goat",
    {
      species: "goat",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements4,
      units: mergeRequirementsUnits(units4, "goat"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "sheep",
    {
      species: "sheep",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements5,
      units: mergeRequirementsUnits(units5, "sheep"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "rabbit",
    {
      species: "rabbit",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements6,
      units: mergeRequirementsUnits(units6, "rabbit"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "poultry",
    {
      species: "poultry",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements7,
      units: mergeRequirementsUnits(units7, "poultry"),
      format: DEFAULT_FORMAT
    }
  ]
]);
function createDefaultProvider() {
  const provider = new RequirementsProvider;
  const speciesEntries = Array.from(speciesRawData.entries());
  for (const [species, raw] of speciesEntries) {
    try {
      provider.register(species, raw);
    } catch {}
  }
  return provider;
}
var defaultProvider = null;
function getDefaultProvider() {
  if (!defaultProvider) {
    defaultProvider = createDefaultProvider();
  }
  return defaultProvider;
}
function getSourceFormat(species) {
  return speciesRawData.get(species)?.format ?? DEFAULT_FORMAT;
}
function nutrientRequirement(input, provider = getDefaultProvider(), traceContext) {
  const { species, status, weightKg } = input;
  const enabled = isTracingEnabled(traceContext);
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "workflow",
      type: "workflow.started",
      status: "started",
      data: {
        workflowId: "NUTRIENT_REQUIREMENTS",
        stepId: "NUTRIENT_REQUIREMENTS-02",
        title: "Nutrient Requirements Lookup",
        inputs: { species, status, weightKg }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "req:input:species",
      actualValue: species,
      type: "string",
      key: "species",
      provenance: runtimeProvenance({
        sourceName: "caller input (resolved by Animal Status)",
        field: "species"
      }),
      producingStepId: "NUTRIENT_REQUIREMENTS-02"
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "req:input:status",
      actualValue: status,
      type: "string",
      key: "status",
      provenance: runtimeProvenance({
        sourceName: "caller input (resolved by Animal Status)",
        field: "status"
      }),
      producingStepId: "NUTRIENT_REQUIREMENTS-02"
    });
    if (typeof weightKg === "number") {
      recordProvenanceValue({
        context: traceContext,
        valueId: "req:input:weightKg",
        actualValue: weightKg,
        type: "number",
        unit: "kg",
        key: "weightKg",
        provenance: runtimeProvenance({
          sourceName: "caller input",
          field: "weightKg",
          unit: "kg"
        }),
        producingStepId: "NUTRIENT_REQUIREMENTS-02"
      });
    }
  }
  if (typeof species !== "string" || species.length === 0) {
    return errorResult("INVALID_PARAMETERS", `Species must be a non-empty string, received: ${JSON.stringify(species)}`, { field: "species", value: species });
  }
  if (!provider.hasSpecies(species)) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "NUTRIENT_REQUIREMENTS-02",
        sequence: traceContext.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "NUTRIENT_REQUIREMENTS-02",
          reason: "unregistered species",
          species,
          registered: provider.listSpecies()
        },
        error: {
          category: "lookup",
          code: "UNREGISTERED_SPECIES",
          message: `Species "${species}" is not registered.`,
          stepId: "NUTRIENT_REQUIREMENTS-02",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return errorResult("UNREGISTERED_SPECIES", `Species "${species}" is not registered. Registered species: ${provider.listSpecies().join(", ")}`, { species, registered: provider.listSpecies() });
  }
  if (typeof status !== "string" || status.length === 0) {
    return errorResult("INVALID_PARAMETERS", `Status must be a non-empty string, received: ${JSON.stringify(status)}`, { field: "status", value: status });
  }
  const availableWeights = provider.listWeights(species);
  const isWeightless = availableWeights.length === 0;
  if (!isWeightless) {
    if (typeof weightKg !== "number" || !Number.isFinite(weightKg)) {
      return errorResult("INVALID_PARAMETERS", `Weight must be a finite number, received: ${JSON.stringify(weightKg)}`, { field: "weightKg", value: weightKg });
    }
    if (weightKg <= 0) {
      return errorResult("INVALID_PARAMETERS", `Weight must be greater than zero, received: ${weightKg}`, { field: "weightKg", value: weightKg });
    }
  }
  const lookupWeight = isWeightless ? undefined : weightKg;
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "dataRetrieval",
      type: "dataRetrieval.started",
      status: "started",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        source: "RequirementsProvider",
        lookupKey: { species, weight: lookupWeight, status },
        isWeightless
      }
    });
  }
  let lookup;
  try {
    lookup = provider.getRequirements(species, lookupWeight, status);
  } catch (error) {
    const err = error;
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "NUTRIENT_REQUIREMENTS-02",
        sequence: traceContext.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "dataRetrieval",
        type: "dataRetrieval.failed",
        status: "failed",
        data: {
          stepId: "NUTRIENT_REQUIREMENTS-02",
          source: "RequirementsProvider",
          lookupKey: { species, weight: lookupWeight, status },
          error: String(error)
        },
        error: {
          category: "lookup",
          code: err instanceof RequirementsError ? err.code : "INVALID_REQUIREMENTS_DATA",
          message: err.message,
          stepId: "NUTRIENT_REQUIREMENTS-02",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    if (err instanceof UnregisteredSpeciesError) {
      return errorResult("UNREGISTERED_SPECIES", err.message, {
        species,
        registered: provider.listSpecies()
      });
    }
    if (err instanceof WeightNotFoundError) {
      return errorResult("WEIGHT_NOT_FOUND", err.message, {
        species,
        weightKg,
        availableWeights: err.details.availableWeights
      });
    }
    if (err instanceof StatusNotFoundError) {
      return errorResult("STATUS_NOT_FOUND", err.message, {
        species,
        weightKg,
        statusId: err.details.statusId,
        availableStatuses: err.details.availableStatuses
      });
    }
    if (err instanceof InvalidRequirementsDataError) {
      return errorResult("INVALID_REQUIREMENTS_DATA", err.message, {
        species: err.details.species,
        field: err.details.field,
        reason: err.details.reason,
        value: err.details.value
      });
    }
    if (err instanceof UnsupportedDataSourceError) {
      return errorResult("UNSUPPORTED_DATA_SOURCE", err.message, {
        source: err.details.source,
        supported: err.details.supported
      });
    }
    return errorResult("INVALID_REQUIREMENTS_DATA", `Unexpected lookup error for species "${species}": ${String(error)}`, { species, weightKg, status });
  }
  if (enabled) {
    recordProvenanceValue({
      context: traceContext,
      valueId: "req:lookup:result",
      actualValue: {
        species: lookup.species,
        statusId: lookup.statusId,
        weightKg: lookup.weightKg,
        nutrientCount: lookup.nutrients.size,
        sourceFile: lookup.source.file,
        dataVersion: lookup.source.dataVersion
      },
      type: "object",
      key: "lookupResult",
      provenance: canonicalProvenance({
        sourceName: `@vetwo/feed-data-${species}`,
        sourcePath: `packages/feed-data-${species}/src/requirements.ts`,
        provider: "RequirementsProvider.getRequirements",
        datasetId: "requirements",
        lookupKey: `${species}:${lookupWeight === undefined ? status : lookupWeight + ":" + status}`,
        recordId: lookup.statusId,
        species,
        status: lookup.statusId
      }),
      producingStepId: "NUTRIENT_REQUIREMENTS-02",
      consumingStepIds: ["NUTRIENT_REQUIREMENTS-03"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "dataRetrieval",
      type: "dataRetrieval.completed",
      status: "completed",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        source: "RequirementsProvider",
        lookupKey: { species, weight: lookupWeight, status },
        recordId: lookup.statusId,
        fieldsRetrieved: Array.from(lookup.nutrients.keys()),
        nutrientCount: lookup.nutrients.size,
        sourceFile: lookup.source.file,
        dataVersion: lookup.source.dataVersion
      }
    });
  }
  let source;
  let requirements;
  try {
    source = {
      format: getSourceFormat(species),
      species: lookup.species,
      weightKey: lookup.weightKg === undefined ? undefined : String(lookup.weightKg),
      file: lookup.source.file,
      dataVersion: lookup.source.dataVersion
    };
    requirements = buildRequirementsMap(species, lookup.nutrients, weightKg);
  } catch (error) {
    if (error instanceof UnsupportedUnitError2) {
      return errorResult("UNSUPPORTED_UNIT", error.message, error.details);
    }
    if (error instanceof InvalidQuantityError) {
      return errorResult("INVALID_QUANTITY", error.message, error.details);
    }
    if (error instanceof InvalidNutritionalBasisError) {
      return errorResult("INVALID_NUTRITIONAL_BASIS", error.message, error.details);
    }
    if (error instanceof UnsupportedNutritionalBasisError) {
      return errorResult(error.code, error.message, error.details);
    }
    if (error instanceof MissingRequiredMetadataError) {
      return errorResult("MISSING_REQUIRED_METADATA", error.message, error.details);
    }
    return errorResult("INVALID_REQUIREMENTS_DATA", `Unexpected result-building error for species "${species}": ${String(error)}`, { species, weightKg, status });
  }
  const warnings = [];
  if (lookup.nutrients.size === 0) {
    warnings.push(`No nutrient requirements found for species "${species}" status "${status}" at weight ${weightKg} kg.`);
  }
  if (enabled) {
    const requirementEntries = {};
    for (const [key, entry] of requirements) {
      requirementEntries[key] = {
        value: entry.value,
        unit: entry.unit,
        sourceValue: entry.sourceValue,
        sourceUnit: entry.sourceUnit,
        targetUnit: entry.targetUnit,
        identity: entry.identity
      };
    }
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "output",
      type: "output.produced",
      status: "completed",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        output: "requirements",
        requirements: requirementEntries,
        source,
        warnings,
        nutrientCount: requirements.size
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "workflow",
      type: "workflow.completed",
      status: "completed",
      data: {
        workflowId: "NUTRIENT_REQUIREMENTS",
        output: {
          species: lookup.species,
          status: lookup.statusId,
          weightKg: lookup.weightKg,
          nutrientCount: requirements.size,
          source
        }
      }
    });
  }
  return {
    ok: true,
    result: {
      species: lookup.species,
      status: lookup.statusId,
      weightKg: lookup.weightKg,
      requirements,
      source,
      warnings
    }
  };
}
function errorResult(code, message, details = {}) {
  return {
    ok: false,
    code,
    message,
    details
  };
}
function buildRequirementsMap(species, nutrients, animalWeightKg) {
  const result = new Map;
  for (const [key, value] of nutrients) {
    assertValidQuantity(value.value, species, `nutrients.${key}.value`);
    assertSupportedUnit(value.unit, species);
    assertValidNutritionalBasis(value.basis, species, key);
    let normalizedValue = value.value;
    let normalizedUnit = value.unit;
    let quantity;
    if (key === "cp") {
      const sourceMassUnit = CP_MASS_UNITS[value.unit];
      if (!sourceMassUnit) {
        throw new InvalidNutritionalBasisError(species, key, value.unit);
      }
      quantity = Quantity.of(value.value, sourceMassUnit).to("kg");
      normalizedValue = quantity.value;
      normalizedUnit = "kg";
    } else if (key === "de") {
      if (species === "rabbit" && value.unit === "Kcal") {
        throw new UnsupportedNutritionalBasisError(species, key, value.unit, "Rabbit source declares Kcal but does not document a daily or per-body-weight basis");
      }
      if (value.unit === "Mcal/kg") {
        quantity = Quantity.of(value.value, value.unit);
        normalizedValue = quantity.value;
        normalizedUnit = "Mcal/kg";
      } else {
        if (value.unit !== "Mcal/day") {
          throw new InvalidNutritionalBasisError(species, key, value.unit);
        }
        if (typeof animalWeightKg !== "number" || !Number.isFinite(animalWeightKg) || animalWeightKg <= 0) {
          throw new MissingRequiredMetadataError(species, key, "finite positive animal weight in kg");
        }
        const perBodyWeight = Quantity.of(value.value, "Mcal").divide(Quantity.of(animalWeightKg, "kg"));
        normalizedValue = perBodyWeight.value;
        quantity = Quantity.of(normalizedValue, "Mcal/kg");
        normalizedUnit = "Mcal/kg";
      }
    } else {
      quantity = Quantity.of(value.value, value.unit);
    }
    let identity;
    if (KNOWN_NUTRIENT_KEYS.has(key)) {
      identity = key;
    }
    let targetUnit;
    if (identity) {
      targetUnit = defaultTargetUnitRegistry.getTargetUnit(identity);
    }
    result.set(key, {
      key: value.key,
      identity,
      basis: value.basis,
      context: undefined,
      value: normalizedValue,
      unit: normalizedUnit,
      quantity,
      sourceValue: value.value,
      sourceUnit: value.unit,
      targetUnit: key === "cp" ? "kg" : key === "de" ? "Mcal/kg" : targetUnit
    });
  }
  return result;
}
var CP_MASS_UNITS = {
  g: "g",
  "g/day": "g",
  kg: "kg"
};
function mergeRequirementsUnits(units, species) {
  const merged = { ...units.requirements };
  const sourceUnits = units.requirementsUnits;
  const visit = (candidate) => {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate))
      return;
    for (const [key, rawUnit] of Object.entries(candidate)) {
      if (typeof rawUnit === "string") {
        if (key === "de" && species !== "rabbit")
          continue;
        const normalized = SOURCE_UNIT_ALIASES[rawUnit] ?? rawUnit;
        try {
          parseUnit(normalized);
          if (key === "cp" || key === "de" && species === "rabbit" || !(key in merged)) {
            merged[key] = normalized;
          }
        } catch {}
      } else {
        visit(rawUnit);
      }
    }
  };
  visit(sourceUnits);
  return merged;
}
function inputFromAnimalStatus(statusResult) {
  if (!statusResult.success) {
    throw new InvalidParametersError("statusResult", "Animal Status result is not a success; cannot build nutrient requirement input", statusResult);
  }
  const { species, statusId } = statusResult;
  const weightKg = statusResult.weightKg;
  if (typeof weightKg !== "number" || !Number.isFinite(weightKg) || weightKg <= 0) {
    throw new InvalidParametersError("weightKg", `Weight must be a finite positive number, received: ${JSON.stringify(weightKg)}`, { weightKg });
  }
  return {
    species,
    status: statusId,
    weightKg
  };
}

// calc/requirements/workflow.ts
function resolveNutrientRequirements(input, provider, traceContext) {
  const enabled = isTracingEnabled(traceContext);
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "workflow",
      type: "workflow.started",
      status: "started",
      data: {
        workflowId: "NUTRIENT_REQUIREMENTS",
        title: "Nutrient Requirements Resolution",
        inputs: {
          species: input.species,
          season: input.season,
          weightKg: input.weightKg
        }
      }
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-01",
        title: "Animal Status Resolution",
        nestedWorkflow: "ANIMAL_STATUS"
      }
    });
  }
  const statusTraceContext = enabled ? createChildContext(traceContext, "ANIMAL_STATUS") : undefined;
  const statusResult = resolveAnimalStatus(input, statusTraceContext);
  if (enabled) {
    const stepStatus = statusResult.success ? "completed" : "failed";
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: statusResult.success ? "step.completed" : "step.failed",
      status: stepStatus,
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-01",
        title: "Animal Status Resolution",
        nestedWorkflow: "ANIMAL_STATUS",
        result: statusResult.success ? {
          species: statusResult.species,
          statusId: statusResult.statusId,
          parametersUsed: statusResult.parametersUsed
        } : {
          code: statusResult.code,
          message: statusResult.message,
          field: statusResult.field
        }
      }
    });
  }
  if (!statusResult.success) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        sequence: traceContext.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "workflow",
        type: "workflow.failed",
        status: "failed",
        data: {
          workflowId: "NUTRIENT_REQUIREMENTS",
          failingStage: "animalStatus",
          code: statusResult.code,
          message: statusResult.message
        },
        error: {
          category: "orchestration",
          code: statusResult.code,
          message: statusResult.message,
          stepId: "NUTRIENT_REQUIREMENTS-01",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return {
      ok: false,
      stage: "animalStatus",
      code: statusResult.code,
      message: statusResult.message,
      details: {
        species: statusResult.species,
        field: statusResult.field,
        parameterDetails: statusResult.parameterDetails
      }
    };
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        title: "Nutrient Requirements Lookup",
        inputs: {
          species: statusResult.species,
          status: statusResult.statusId,
          weightKg: input.weightKg
        }
      }
    });
  }
  const reqInput = {
    species: statusResult.species,
    status: statusResult.statusId,
    weightKg: input.weightKg
  };
  const reqResult = nutrientRequirement(reqInput, provider, traceContext);
  if (enabled) {
    const stepStatus = reqResult.ok ? "completed" : "failed";
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: reqResult.ok ? "step.completed" : "step.failed",
      status: stepStatus,
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        title: "Nutrient Requirements Lookup",
        result: reqResult.ok ? {
          species: reqResult.result.species,
          status: reqResult.result.status,
          weightKg: reqResult.result.weightKg,
          nutrientCount: reqResult.result.requirements.size
        } : { code: reqResult.code, message: reqResult.message }
      }
    });
  }
  if (!reqResult.ok) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        sequence: traceContext.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "workflow",
        type: "workflow.failed",
        status: "failed",
        data: {
          workflowId: "NUTRIENT_REQUIREMENTS",
          failingStage: "nutrientRequirements",
          code: reqResult.code,
          message: reqResult.message
        },
        error: {
          category: "orchestration",
          code: reqResult.code,
          message: reqResult.message,
          stepId: "NUTRIENT_REQUIREMENTS-02",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return {
      ok: false,
      stage: "nutrientRequirements",
      code: reqResult.code,
      message: reqResult.message,
      details: reqResult.details
    };
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-03",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-03",
        title: "Result Construction",
        stage: "complete"
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "workflow",
      type: "workflow.completed",
      status: "completed",
      data: {
        workflowId: "NUTRIENT_REQUIREMENTS",
        output: {
          species: reqResult.result.species,
          status: reqResult.result.status,
          weightKg: reqResult.result.weightKg,
          nutrientCount: reqResult.result.requirements.size,
          stage: "complete"
        }
      }
    });
  }
  return {
    ok: true,
    stage: "complete",
    species: reqResult.result.species,
    status: reqResult.result.status,
    weightKg: reqResult.result.weightKg,
    requirements: reqResult.result.requirements,
    source: reqResult.result.source,
    warnings: reqResult.result.warnings,
    animalStatus: statusResult
  };
}
export {
  IncompatibleDimensionError,
  InvalidNutritionalBasisError,
  InvalidParametersError,
  InvalidQuantityError,
  InvalidRequirementsDataError,
  MissingRequiredMetadataError,
  MissingRequirementsUnitsError,
  RequirementsError,
  RequirementsProvider,
  StatusNotFoundError,
  UndeclaredUnitError,
  UnregisteredSpeciesError,
  UnsupportedDataSourceError,
  UnsupportedNutritionalBasisError,
  UnsupportedUnitError2 as UnsupportedUnitError,
  WeightNotFoundError,
  assertDeclaredUnit,
  assertFiniteNumber,
  assertSupportedUnit,
  assertValidNutritionalBasis,
  assertValidQuantity,
  buildRawSpeciesRequirements,
  buildUnitMap,
  createRequirementsProvider,
  fromGeneratedPackage,
  inputFromAnimalStatus,
  normalizeSpeciesRequirements,
  nutrientRequirement,
  parseRecordKey,
  recordKey,
  resolveNutrientRequirements
};

//# debugId=FED3635E8565CD5764756E2164756E21
