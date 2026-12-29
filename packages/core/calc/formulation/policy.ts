//==========================================================================================//
//  Formulation Domain — Phase 06 Quantity-Basis Policy                                    //
//  Shared, pure decisions for the canonical Phase 04 request settings.                       //
//  No calculation, no conversion, no solver, no mutation.                                   //
//==========================================================================================//

import type { FormulationSettings } from "./types";

/** Supported Phase 04 quantity basis values. */
export type QuantityBasis = "kgDMPerDay" | "kgAsFedPerDay";

/** Phase 06 canonical basis. */
export const PHASE_06_QUANTITY_BASIS: QuantityBasis = "kgAsFedPerDay";

/**
 * Resolve the effective quantity basis for a request.
 *
 * Omitted settings resolve to the Phase 06 canonical as-fed basis. Unknown or
 * non-string values also resolve to as-fed here; callers that need to reject
 * them must use the Phase 04/05 validators, which emit
 * `UNSUPPORTED_FORMULATION_SETTING`.
 */
export function effectiveQuantityBasis(
  settings?: Pick<FormulationSettings, "quantityBasis"> | null,
): QuantityBasis {
  const basis = settings?.quantityBasis;
  return basis === "kgDMPerDay" || basis === "kgAsFedPerDay"
    ? basis
    : PHASE_06_QUANTITY_BASIS;
}

/** True when the effective basis requires a dry-matter conversion (deferred). */
export function requiresDmForNormalization(
  settings?: Pick<FormulationSettings, "quantityBasis"> | null,
): boolean {
  return effectiveQuantityBasis(settings) === "kgDMPerDay";
}

/**
 * Whether DM analysis is irrelevant to the as-fed target.
 *
 * As-fed coefficients and DFI bounds do not consume feed DM, so a missing DM
 * analysis is a warning, not a readiness blocker. A DM-basis target consumes
 * DM and therefore requires it.
 */
export function dmIsRequiredForNormalization(
  settings?: Pick<FormulationSettings, "quantityBasis"> | null,
): boolean {
  return requiresDmForNormalization(settings);
}
