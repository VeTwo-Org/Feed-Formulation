//==========================================================================================//
//  Formulation Domain — Feed Classification Barrel (Phase 02)                              //
//  Runtime surface: classifier functions and feed data adapter.                            //
//  Types are re-exported as type-only to avoid pulling contract declarations into runtime   //
//  bundles.                                                                                //
//==========================================================================================//

// -----------------------------------------------------------------------------
// Types (type-only re-exports).
// -----------------------------------------------------------------------------

export type {
  FeedClassification,
  ClassificationStatus,
  ClassificationSourceValue,
  FeedClassificationResult,
  NutrientSourceStatus,
  NutrientSourceDescriptor,
  FeedRecordIdentity,
  ClassifiedFeedRecord,
  ClassifiedFeedCatalogResult,
  SourceFeedRecord,
} from "./types";

// -----------------------------------------------------------------------------
// Runtime values from types module.
// -----------------------------------------------------------------------------

export { RECOGNIZED_CLASSIFICATIONS, isFeedClassification } from "./types";

// -----------------------------------------------------------------------------
// Classifier (runtime).
// -----------------------------------------------------------------------------

export { classifyFeedRecord, classifyFeedCatalog } from "./classifier";

// -----------------------------------------------------------------------------
// Feed data adapter (runtime).
// -----------------------------------------------------------------------------

export {
  loadFeeds,
  loadFeedUnits,
  getFeedCatalog,
  getFeedById,
  FEED_UNITS,
} from "./feedDataAdapter";
