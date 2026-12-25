import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** Repository root (…/Feed-Formulation). All data tooling resolves from here. */
export const REPO_ROOT = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);

/** Human-maintained source of truth. Never generated, always edited by hand. */
export const DATA_DIR = join(REPO_ROOT, "data");

/** Machine-generated auxiliary outputs (csv, sql, sqlite, mock). */
export const GENERATED_DIR = join(REPO_ROOT, "generated");

/** Production generated feed-data packages (`packages/feed-data-*`). */
export const PACKAGES_DIR = join(REPO_ROOT, "packages");

/** Directory names under data/ that are never treated as species. */
export const IGNORED_DATA_DIRS = new Set([
  "shared",
  "_shared",
  "_source",
  "schema",
]);

/** Dataset files recognized inside a species directory (without extension). */
export const SPECIES_DATASETS = ["feeds", "requirements", "minerals"] as const;
export type SpeciesDataset = (typeof SPECIES_DATASETS)[number];
