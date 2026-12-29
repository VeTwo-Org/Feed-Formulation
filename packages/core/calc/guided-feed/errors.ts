export class GuidedFeedError extends Error {
  readonly code: string;
  readonly details: Record<string, unknown>;
  constructor(
    code: string,
    message: string,
    details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = "GuidedFeedError";
    this.code = code;
    this.details = details;
  }
}

export class UnsupportedSpeciesError extends GuidedFeedError {
  constructor(species: string) {
    super(
      "UNSUPPORTED_SPECIES",
      `Species "${species}" has no diet proportion data.`,
      { species },
    );
  }
}

export class UnknownStatusError extends GuidedFeedError {
  constructor(species: string, status: string, available: readonly string[]) {
    super(
      "UNKNOWN_STATUS",
      `Status "${status}" not found for species "${species}".`,
      { species, status, available },
    );
  }
}

export class InvalidDFIError extends GuidedFeedError {
  constructor(value: number) {
    super(
      "INVALID_DFI",
      `lowEndDFI must be a finite non-negative number, got ${value}.`,
      { value },
    );
  }
}

export class InvalidProportionError extends GuidedFeedError {
  constructor(species: string, status: string, reason: string) {
    super(
      "INVALID_PROPORTION",
      `Invalid proportion for "${species}/${status}": ${reason}`,
      { species, status, reason },
    );
  }
}
