//==========================================================================================//
//  Formulation Domain — Phase 06 Normalization Result Types                               //
//  Contracts only: no calculation, no solver, no presentation formatting.                  //
//==========================================================================================//

import type { FormulationErrorEntry, FormulationErrorCode } from "../errors";
import type { FormulationRequest } from "../requestAssembly";
import type { NormalizedFormulationInput } from "../types";

/** Normalizer contract version; independent of the request schema version. */
export const FORMULATION_NORMALIZER_VERSION = "1.0" as const;

/** Effective quantity basis metadata. */
export type NormalizationQuantityBasis =
  | "kgAsFedPerDay"
  | "kgDMPerDay";

/** Safe metadata about the normalization run; contains no clocks or randomness. */
export interface NormalizationMetadata {
  readonly normalizerVersion: typeof FORMULATION_NORMALIZER_VERSION;
  readonly requestId: string;
  readonly requestSchemaVersion: string;
  /** Basis declared by the caller (undefined when omitted). */
  readonly declaredQuantityBasis: NormalizationQuantityBasis | undefined;
  /** Whether the caller declared the quantity basis. */
  readonly quantityBasisDeclared: boolean;
  /** Basis actually used by the normalizer. */
  readonly effectiveQuantityBasis: NormalizationQuantityBasis;
  readonly feedCount: number;
  readonly coefficientCount: number;
  /** Number of feed coefficient conversions actually performed. */
  readonly conversionOperationCount: number;
  readonly completeness: "complete" | "partial";
}

/** Successful normalization result. */
export interface FormulationNormalizationSuccess {
  readonly ok: true;
  readonly normalized: NormalizedFormulationInput;
  /** Merged, deduped, deterministically ordered blocking + warning entries. */
  readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
  /** Entries that block readiness; empty on success. */
  readonly blocking: ReadonlyArray<FormulationErrorEntry>;
  /** Non-blocking entries; may include `QUANTITY_BASIS_NOT_DECLARED`. */
  readonly warnings: ReadonlyArray<FormulationErrorEntry>;
  readonly metadata: NormalizationMetadata;
  readonly stoppedEarly: false;
  readonly stoppedAtCode?: undefined;
}

/** Failed normalization result; `normalized` is always null. */
export interface FormulationNormalizationFailure {
  readonly ok: false;
  readonly normalized: null;
  readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
  readonly blocking: ReadonlyArray<FormulationErrorEntry>;
  readonly warnings: ReadonlyArray<FormulationErrorEntry>;
  readonly metadata: NormalizationMetadata;
  readonly stoppedEarly: boolean;
  readonly stoppedAtCode?: FormulationErrorCode;
}

export type FormulationNormalizationResult =
  | FormulationNormalizationSuccess
  | FormulationNormalizationFailure;

export type { FormulationErrorEntry, FormulationErrorCode };