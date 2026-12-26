export interface Rational {
  readonly numerator: bigint;
  readonly denominator: bigint;
}

const ZERO: Rational = Object.freeze({ numerator: 0n, denominator: 1n });
const ONE: Rational = Object.freeze({ numerator: 1n, denominator: 1n });

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const remainder = x % y;
    x = y;
    y = remainder;
  }
  return x;
}

function normalize(numerator: bigint, denominator: bigint): Rational {
  if (denominator < 0n) {
    return Object.freeze({
      numerator: -numerator,
      denominator: -denominator,
    });
  }
  const divisor = gcd(numerator, denominator);
  return Object.freeze({
    numerator: numerator / divisor,
    denominator: denominator / divisor,
  });
}

export function rationalZero(): Rational {
  return ZERO;
}

export function rationalOne(): Rational {
  return ONE;
}

export function rationalFromNumber(value: number): Rational | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value === 0) {
    return value === 0 ? ZERO : null;
  }
  const match = /^([+-]?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(
    value.toString(),
  );
  if (match === null) return null;

  const sign = match[1] === "-" ? -1n : 1n;
  const integer = match[2] ?? "0";
  const fraction = match[3] ?? "";
  const exponent = Number(match[4] ?? "0");
  if (!Number.isSafeInteger(exponent)) return null;

  let numerator = BigInt(`${integer}${fraction}`);
  let denominator = 10n ** BigInt(fraction.length);
  if (exponent > 0) {
    numerator *= 10n ** BigInt(exponent);
  } else if (exponent < 0) {
    denominator *= 10n ** BigInt(-exponent);
  }
  return normalize(sign * numerator, denominator);
}

export function rationalAdd(left: Rational, right: Rational): Rational {
  return normalize(
    left.numerator * right.denominator + right.numerator * left.denominator,
    left.denominator * right.denominator,
  );
}

export function rationalMultiply(left: Rational, right: Rational): Rational {
  return normalize(
    left.numerator * right.numerator,
    left.denominator * right.denominator,
  );
}

export function rationalDivide(
  left: Rational,
  right: Rational,
): Rational | null {
  if (right.numerator === 0n) return null;
  return normalize(
    left.numerator * right.denominator,
    left.denominator * right.numerator,
  );
}

export function rationalCompare(left: Rational, right: Rational): number {
  const lhs = left.numerator * right.denominator;
  const rhs = right.numerator * left.denominator;
  return lhs < rhs ? -1 : lhs > rhs ? 1 : 0;
}

export function rationalIsZero(value: Rational): boolean {
  return value.numerator === 0n;
}

export function rationalIsPositive(value: Rational): boolean {
  return value.numerator > 0n;
}

export function rationalIsNegative(value: Rational): boolean {
  return value.numerator < 0n;
}

export function rationalGreaterThan(left: Rational, right: Rational): boolean {
  return rationalCompare(left, right) > 0;
}

export function rationalLessThan(left: Rational, right: Rational): boolean {
  return rationalCompare(left, right) < 0;
}
