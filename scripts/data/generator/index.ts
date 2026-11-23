export type {
  DatasetDefinition,
  GenerationReport,
  LoadedDataset,
  ManifestDataset,
  SpeciesContext,
  SpeciesDataDefinition,
  SpeciesManifest,
  ValidationIssue,
} from "./types.js";
export {
  ALL_DEFINITIONS,
  ALL_SPECIES,
  SHARED_DATA_VERSION,
} from "./species.js";
export * as species from "./species.js";
export { discoverSpecies } from "./discover.js";
export { loadShared, loadSpecies } from "./loader.js";
export {
  checkSharedConflict,
  throwIfIssues,
  validateConstraintReferences,
  validateSourceMode,
  validateSpecies,
} from "./validate.js";
export {
  canonicalize,
  hashTree,
  serializeCanonical,
  sortKeysDeep,
} from "./canonical.js";
export { buildManifest, emitDatasetModule, emitIndexModule } from "./emit.js";
export { buildDataModel } from "./model.js";
export type { DataModel, SharedModelData, SpeciesModelData } from "./model.js";
export {
  effectiveDatasets,
  effectiveFeedCatalog,
  effectiveFeedIds,
  mergeUnits,
} from "./merge.js";
export type {
  EffectiveDataset,
  FeedCatalog,
  FeedCatalogFeed,
} from "./merge.js";
export {
  REL_SPECIES_ORDER,
  buildRelationalModel,
  rowsForSpecies,
} from "./relational.js";
export {
  PG_INSERT_BATCH,
  PG_SCHEMA,
  RELATIONAL_SCHEMA_VERSION,
  generatePostgresSql,
  pgLiteral,
} from "./targets/postgres.js";
export type { PostgresArtifact, PostgresManifest } from "./targets/postgres.js";
export { sqliteCreateTable, writeSqliteFile } from "./targets/sqlite.js";
export type { SqliteResult } from "./targets/sqlite.js";
export type {
  RelColumn,
  RelForeignKey,
  RelIndex,
  RelRow,
  RelTable,
  RelationalModel,
  Scalar,
} from "./relational.js";
export {
  CSV_SPECS,
  buildConstraints,
  buildNestedMap,
  buildRecordMap,
  buildRowGroups,
  buildUnitsTable,
  cellValue,
  escapeCell,
  generateCsvArtifacts,
  serializeCsv,
} from "./targets/csv.js";
export type {
  BuiltTable,
  CsvArtifact,
  CsvManifest,
  CsvManifestSpecies,
  SkippedTable,
} from "./targets/csv.js";
export {
  GENERATOR_VERSION,
  generateAllPackages,
  planAllFromModel,
  planAllPackages,
  planMergedPackage,
  planSpeciesPackage,
  writePlannedPackages,
} from "./generate.js";
export type { GenerateAllOptions, PlannedPackage } from "./generate.js";
