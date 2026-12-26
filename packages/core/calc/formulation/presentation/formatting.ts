import type {
  PresentationFormatPolicy,
  PresentationOptions,
  PresentationRounding,
} from "./types";

export const defaultPresentationFormat: PresentationFormatPolicy = {
  locale: "en-US",
  rounding: { quantity: 6, nutrient: 6, currency: 2 },
  unavailableText: "—",
  currencyDisplay: "code",
  showZeroQuantityRows: true,
  showIdentifiers: true,
  includeConstraints: true,
  includeObjective: true,
  includeDiagnostics: true,
  includeWarnings: true,
  showVerificationStatus: true,
  showResiduals: true,
};

function safeDecimals(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(20, Math.max(0, Math.trunc(value)));
}

export function resolvePresentationFormat(
  options: PresentationOptions = {},
): PresentationFormatPolicy {
  const format = options.format ?? {};
  const rounding: PresentationRounding = {
    quantity: safeDecimals(
      format.rounding?.quantity ?? defaultPresentationFormat.rounding.quantity,
      defaultPresentationFormat.rounding.quantity,
    ),
    nutrient: safeDecimals(
      format.rounding?.nutrient ?? defaultPresentationFormat.rounding.nutrient,
      defaultPresentationFormat.rounding.nutrient,
    ),
    currency: safeDecimals(
      format.rounding?.currency ?? defaultPresentationFormat.rounding.currency,
      defaultPresentationFormat.rounding.currency,
    ),
  };
  return {
    ...defaultPresentationFormat,
    ...format,
    rounding,
  };
}

function numberFormat(
  locale: string,
  maximumFractionDigits: number,
): Intl.NumberFormat {
  try {
    return new Intl.NumberFormat(locale, {
      useGrouping: true,
      minimumFractionDigits: 0,
      maximumFractionDigits: safeDecimals(maximumFractionDigits, 6),
    });
  } catch {
    return new Intl.NumberFormat("en-US", {
      useGrouping: true,
      minimumFractionDigits: 0,
      maximumFractionDigits: safeDecimals(maximumFractionDigits, 6),
    });
  }
}

export function formatNumber(
  value: number,
  policy: PresentationFormatPolicy,
  kind: "quantity" | "nutrient" | "currency" = "nutrient",
): string {
  if (!Number.isFinite(value)) return policy.unavailableText;
  const digits =
    kind === "quantity"
      ? policy.rounding.quantity
      : kind === "currency"
        ? policy.rounding.currency
        : policy.rounding.nutrient;
  return numberFormat(policy.locale, digits).format(value);
}

export function formatPresentValue(
  value:
    | { readonly kind: "present"; readonly value: number }
    | { readonly kind: "missing" },
  policy: PresentationFormatPolicy,
  kind: "quantity" | "nutrient" | "currency" = "nutrient",
): string {
  return value.kind === "present"
    ? formatNumber(value.value, policy, kind)
    : policy.unavailableText;
}

export function formatCurrency(
  value: number | null | undefined,
  currency: string | undefined,
  policy: PresentationFormatPolicy,
): string | null {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return policy.unavailableText;
  }
  if (!currency || currency.trim() === "")
    return formatNumber(value, policy, "currency");
  try {
    const options: Intl.NumberFormatOptions = {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: safeDecimals(policy.rounding.currency, 2),
    };
    if (policy.currencyDisplay === "code") options.currencyDisplay = "code";
    if (policy.currencyDisplay === "symbol") options.currencyDisplay = "symbol";
    return new Intl.NumberFormat(policy.locale, options).format(value);
  } catch {
    return `${formatNumber(value, policy, "currency")} ${currency}`;
  }
}
