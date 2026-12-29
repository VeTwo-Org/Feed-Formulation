export class InvalidModelError extends Error {
  constructor(m: string) {
    super(m);
    this.name = 'InvalidModelError';
  }
}
export class UnsupportedCapabilityError extends Error {
  constructor(m: string) {
    super(m);
    this.name = 'UnsupportedCapabilityError';
  }
}
export class InitializationError extends Error {
  constructor(m: string) {
    super(m);
    this.name = 'InitializationError';
  }
}
