/** A single machine-readable validation finding. */
export interface DataIssue {
  /** Species id, `_shared`, or `_repo` for repository-level problems. */
  species: string;
  /** File relative to the repository root, e.g. `data/horse/feeds.json`. */
  file: string;
  /** JSON path inside the file, e.g. `feeds.Corn_grain.cp`. Empty for file-level issues. */
  path: string;
  /** Human-readable reason. */
  reason: string;
}

export function formatIssue(issue: DataIssue): string {
  const where = issue.path ? ` at ${issue.path}` : "";
  return `[${issue.species}] ${issue.file}${where}: ${issue.reason}`;
}

/** Thrown when source data fails validation. Carries every issue found. */
export class DataValidationError extends Error {
  readonly issues: DataIssue[];

  constructor(issues: DataIssue[]) {
    super(
      `data validation failed with ${issues.length} issue(s):\n` +
        issues.map((i) => `  - ${formatIssue(i)}`).join("\n"),
    );
    this.name = "DataValidationError";
    this.issues = issues;
  }
}
