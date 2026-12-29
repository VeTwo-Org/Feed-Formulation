// src/errors.ts
var InvalidModelError = class extends Error {
  constructor(m) {
    super(m);
    this.name = 'InvalidModelError';
  }
};
var UnsupportedCapabilityError = class extends Error {
  constructor(m) {
    super(m);
    this.name = 'UnsupportedCapabilityError';
  }
};
var InitializationError = class extends Error {
  constructor(m) {
    super(m);
    this.name = 'InitializationError';
  }
};

// src/validation.ts
function validateModel(m) {
  const ids = /* @__PURE__ */ new Set();
  for (const v of m.variables) {
    if (ids.has(v.id)) throw new InvalidModelError('duplicate variable id ' + v.id);
    ids.add(v.id);
  }
  const cids = /* @__PURE__ */ new Set();
  for (const c of m.constraints) {
    if (cids.has(c.id)) throw new InvalidModelError('duplicate constraint id ' + c.id);
    cids.add(c.id);
  }
  for (const v of m.variables) {
    if (v.lowerBound !== void 0 && v.upperBound !== void 0 && v.lowerBound > v.upperBound)
      throw new InvalidModelError('bounds ordering ' + v.id);
  }
  for (const t of m.objective.terms) {
    if (!ids.has(t.variableId))
      throw new InvalidModelError('unknown var in objective ' + t.variableId);
    if (!Number.isFinite(t.coefficient)) throw new InvalidModelError('non-finite coeff');
  }
  for (const c of m.constraints) {
    for (const t of c.terms) {
      if (!ids.has(t.variableId))
        throw new InvalidModelError('unknown var in constraint ' + t.variableId);
      if (!Number.isFinite(t.coefficient)) throw new InvalidModelError('non-finite coeff');
    }
  }
}
export { InitializationError, InvalidModelError, UnsupportedCapabilityError, validateModel };
//# sourceMappingURL=index.js.map
