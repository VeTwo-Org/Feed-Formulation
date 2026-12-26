//==========================================================================================//
//  Formulation Domain — Phase 05 Validation Barrel                                         //
//==========================================================================================//

// -----------------------------------------------------------------------------
// Types (type-only re-exports).
// -----------------------------------------------------------------------------

export type {
  FormulationValidationMetadata,
  FormulationValidationResult,
} from "./types";

// -----------------------------------------------------------------------------
// Runtime API.
// -----------------------------------------------------------------------------

export { validateFormulationRequest } from "./validate";
export { FORMULATION_VALIDATOR_VERSION } from "./types";

// -----------------------------------------------------------------------------
// Diagnostics (policy surface, re-exported for consumers and tests).
// -----------------------------------------------------------------------------

export type { FormulationErrorCode } from "../errors";
export {
  collectDiagnostics,
  mergeDiagnostic,
  entryKey,
  BLOCKING_CODES,
} from "./diagnostics";
