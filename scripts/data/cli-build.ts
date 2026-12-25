import { DATA_DIR, GENERATED_DIR } from "./paths";
import { cleanGenerated, generateAll } from "./generate";
import { formatIssue } from "./errors";
import { DataValidationError } from "./errors";

try {
  await cleanGenerated(GENERATED_DIR);
  const report = await generateAll(DATA_DIR, GENERATED_DIR);
  console.log(
    `data build complete (${report.species.length} species, ${report.packages.length} packages, ${report.filesWritten} files)`,
  );
  for (const pkg of report.packages) {
    console.log(
      `  - ${pkg.packageName} (${pkg.datasets.join(", ") || "meta only"})`,
    );
  }
} catch (err) {
  if (err instanceof DataValidationError) {
    for (const issue of err.issues) console.error(`  - ${formatIssue(issue)}`);
  } else {
    console.error((err as Error).message);
  }
  process.exit(1);
}
