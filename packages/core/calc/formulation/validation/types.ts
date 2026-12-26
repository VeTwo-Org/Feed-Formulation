//==========================================================================================//
//  Formulation Domain — Phase 05 Validation Result Types                                 //
//  Result contracts only: no calculation, no solver, no presentation formatting.         //
//==========================================================================================//

import type { FormulationErrorEntry, FormulationErrorCode } from "../errors";
import type {
  FormulationRequest,
  FormulationRequestCompleteness,
} from "../requestAssembly";
import type { FormulationSettings, RequirementsAdapterState } from "../types";

/** Validator contract version. Independent of the request schema version. */
export const FORMULATION_VALIDATOR_VERSION = "1.0" as const;

/** Safe metadata about the validated request; contains no clocks or randomness. */
export interface FormulationValidationMetadata {
  readonly validatorVersion: typeof FORMULATION_VALIDATOR_VERSION;
  readonly requestId: string;
  readonly schemaVersion: string;
  readonly completeness: FormulationRequestCompleteness;
  readonly horseState: RequirementsAdapterState | "missing";
  readonly statusId?: string;
  readonly weightKg?: number;
  readonly feedCount: number;
  readonly quantityBasis?: NonNullable<FormulationSettings["quantityBasis"]>;
  readonly objectivePolicy?: NonNullable<
    FormulationSettings["objectivePolicy"]
  >;
}

/** Result of validating a canonical Phase 04 FormulationRequest. */
export interface FormulationValidationResult {
  /**
   * True only when the request is complete and has no blocking diagnostics.
   * A partial request is never ready, even when it carries only warnings.
   */
  readonly ok: boolean;
  readonly completeness: FormulationRequestCompleteness;
  /** The original request reference; validation does not clone, freeze, or mutate it. */
  readonly request: FormulationRequest;
  /** Merged, deduped, deterministically ordered blocking + warning entries. */
  readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
  /** Entries that block readiness; `ok` is false when this is non-empty or incomplete. */
  readonly blocking: ReadonlyArray<FormulationErrorEntry>;
  /** Non-blocking entries; allowed for a complete, otherwise valid request. */
  readonly warnings: ReadonlyArray<FormulationErrorEntry>;
  readonly metadata: FormulationValidationMetadata;
  /** Whether collection stopped early. Phase 05 collects independently where safe. */
  readonly stoppedEarly: boolean;
  readonly stoppedAtCode?: FormulationErrorCode;
}

export type { FormulationErrorEntry, FormulationErrorCode };
