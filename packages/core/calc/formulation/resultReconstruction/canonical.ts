//==========================================================================================//
//  Formulation Domain — Phase 14 Canonical Model Fingerprint                              //
//  Deterministic canonical JSON and SHA-256 content fingerprint. No calculation.           //
//==========================================================================================//

import { createHash } from "node:crypto";

import type { FormulationModel } from "../model/types";

export const MODEL_FINGERPRINT_DOMAIN = "vetwo.feed.formulation.model";
export const MODEL_FINGERPRINT_VERSION = "1";

function stableStringify(value: unknown): string {
  if (value === undefined) return "undefined";
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? "undefined";
  }

  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  }

  const record = value as Record<string, unknown>;
  const keys = Object.keys(record)
    .filter((key) => record[key] !== undefined)
    .sort();
  return `{${keys
    .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
    .join(",")}}`;
}

/** Deterministic JSON with sorted object keys and preserved array order. */
export function canonicalJson(value: unknown): string {
  return stableStringify(value);
}

/**
 * Content fingerprint over a domain/version-tagged canonical model payload.
 * Array order is significant; object key order is not.
 */
export function computeModelFingerprint(model: FormulationModel): string {
  const payload = {
    domain: MODEL_FINGERPRINT_DOMAIN,
    version: MODEL_FINGERPRINT_VERSION,
    model,
  };
  return createHash("sha256")
    .update(canonicalJson(payload), "utf8")
    .digest("hex");
}

/** Structural/content equality using the same canonical ordering rules. */
export function stableEqual(left: unknown, right: unknown): boolean {
  return canonicalJson(left) === canonicalJson(right);
}
