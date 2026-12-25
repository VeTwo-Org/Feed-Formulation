import { REPO_ROOT } from "./paths";
import { buildFeedConstraints } from "./feed-constraints";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const PREVIEW_DIR = join(REPO_ROOT, "data");

try {
  // Preview-local only. data/ is never resolved by this task.
  const result = await buildFeedConstraints(PREVIEW_DIR);
  console.log(
    `Canonical identifiers: horse/feeds.json (${result.catalogKeys.length} feeds, source order, unrenamed)`,
  );
  console.log(
    `Shared feed list for other species: shared/feeds.json (${result.sharedKeys.length} identifiers)`,
  );
  for (const s of result.species) {
    const kept = result.skippedClean.includes(s) ? " (existing preserved)" : "";
    const dest = JSON.parse(
      await readFile(join(PREVIEW_DIR, s, "feed-constraints.json"), "utf-8"),
    ) as Record<string, unknown>;
    const total = Object.keys(dest).length;
    const nonEmpty = Object.values(dest).filter(
      (v) => v !== null && typeof v === "object" && Object.keys(v).length > 0,
    ).length;
    console.log(
      `  ${s}/feed-constraints.json: ${nonEmpty} feeds with constraints, ` +
        `${total - nonEmpty} empty (of ${total} keys)${kept}`,
    );
  }
  console.log(
    `Cleaned feeds files: ${result.cleanedFeeds.join(", ") || "none"}`,
  );
  console.log(`\nProvenance appended to data/transformation-map.json`);
} catch (err) {
  console.error(`feed constraints build failed: ${(err as Error).message}`);
  process.exit(1);
}
