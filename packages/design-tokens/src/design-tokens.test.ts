import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";
import {
  buildContrastReport,
  contrastRatio,
  findDuplicateJsonKeys,
  flattenTokenTree,
  renderContrastMarkdown,
  resolveTokenValue,
  TOKEN_FILE,
  validateDocument,
  type TokenDocument,
} from "./validate.js";

const readCanonical = async () => readFile(TOKEN_FILE, "utf8");
const parseCanonical = async () => {
  const raw = await readCanonical();
  const result = validateDocument(raw);
  assert.deepStrictEqual(result.errors, []);
  assert.ok(result.document);
  return { raw, document: result.document };
};

describe("design token primitives", () => {
  it("defines every required primitive category and preserves VeTwo values", async () => {
    const { document } = await parseCanonical();
    assert.deepStrictEqual(Object.keys(document.primitives).sort(), [
      "borderWidth",
      "color",
      "fontFamily",
      "fontSize",
      "fontWeight",
      "letterSpacing",
      "lineHeight",
      "opacity",
      "radius",
      "sizing",
      "spacing",
      "zIndex",
    ]);
    assert.deepStrictEqual(Object.keys(document.primitives.spacing), [
      "4",
      "8",
      "12",
      "16",
      "24",
      "32",
      "48",
      "64",
    ]);
    assert.equal(
      (document.primitives.radius as Record<string, { $value: unknown }>)
        .control.$value,
      "6px",
    );
    assert.deepStrictEqual(
      (document.primitives.color.neutral["0"] as { $value: unknown }).$value,
      "#FFFFFF",
    );
    assert.deepStrictEqual(
      (document.primitives.color.neutral["1000"] as { $value: unknown }).$value,
      "#000000",
    );
    assert.deepStrictEqual(
      (document.primitives.fontFamily.sans as { $value: unknown }).$value,
      ["var(--font-instrument)", "ui-sans-serif", "system-ui", "sans-serif"],
    );
  });

  it("has unique paths, valid nonempty values, and no duplicate neutral colors", async () => {
    const { document } = await parseCanonical();
    const paths = flattenTokenTree(document.primitives as never, [
      "primitives",
    ]).map(({ path }) => path);
    assert.equal(new Set(paths).size, paths.length);
    assert.ok(paths.every((path) => path.startsWith("primitives.")));
    assert.ok(paths.length > 70);
  });

  it("detects duplicate JSON keys, including escaped-equivalent keys", () => {
    assert.deepStrictEqual(findDuplicateJsonKeys('{"a":1,"a":2}'), ["a"]);
    assert.deepStrictEqual(findDuplicateJsonKeys('{"a":1,"\\u0061":2}'), ["a"]);
    assert.deepStrictEqual(
      findDuplicateJsonKeys('{"outer":{"a":1},"items":[{"a":2}]}'),
      [],
    );
  });

  it("rejects malformed primitive values instead of coercing them", async () => {
    const raw = (await readCanonical()).replace('"#FAFAFA"', '"not-a-color"');
    const result = validateDocument(raw);
    assert.ok(
      result.errors.some((error) => error.includes("Unsupported color value")),
    );
    const invalidOpacity = (await readCanonical()).replace(
      '"$value": 0.08',
      '"$value": 8',
    );
    assert.ok(
      validateDocument(invalidOpacity).errors.some((error) =>
        error.includes("Opacity must be between 0 and 1"),
      ),
    );
  });
});

describe("semantic themes and aliases", () => {
  it("provides the complete same semantic token contract in both themes", async () => {
    const { document } = await parseCanonical();
    const leafPaths = (theme: "light" | "dark") =>
      flattenTokenTree(document.themes[theme].color as never, ["color"]).map(
        ({ path }) => path,
      );
    assert.deepStrictEqual(leafPaths("light"), leafPaths("dark"));
    for (const theme of ["light", "dark"] as const) {
      const color = document.themes[theme].color as Record<string, unknown>;
      for (const category of [
        "text",
        "surface",
        "border",
        "interactive",
        "status",
      ]) {
        assert.ok(color[category]);
      }
    }
  });

  it("resolves every semantic reference to an existing primitive without changing the source", async () => {
    const { raw, document } = await parseCanonical();
    for (const theme of ["light", "dark"] as const) {
      for (const { path, token } of flattenTokenTree(
        document.themes[theme].color as never,
        [`themes.${theme}`, "color"],
      )) {
        assert.equal(typeof token.$value, "string", path);
        const value = resolveTokenValue(document, path);
        assert.ok(typeof value === "string", path);
      }
    }
    assert.equal(await readCanonical(), raw);
  });

  it("reports unresolved references and circular aliases", async () => {
    const raw = (await readCanonical()).replace(
      "{primitives.color.neutral.50}",
      "{primitives.color.neutral.missing}",
    );
    assert.ok(
      validateDocument(raw).errors.some((error) =>
        error.includes("Unresolved token reference"),
      ),
    );

    const { document } = await parseCanonical();
    const mutable = structuredClone(document) as TokenDocument;
    mutable.primitives.color.neutral["50"].$value =
      "{primitives.color.neutral.50}";
    assert.throws(
      () => resolveTokenValue(mutable, "primitives.color.neutral.50"),
      /Circular token reference/,
    );
  });

  it("keeps current direct JSON consumer and documents every legacy token", async () => {
    const { document } = await parseCanonical();
    assert.equal(document.colorLight.background, "#FFFFFF");
    for (const legacyKey of Object.keys(document.color)) {
      assert.ok(document.legacyMetadata.color[legacyKey]?.deprecated);
      assert.ok(document.legacyMetadata.color[legacyKey]?.reason);
    }
    assert.equal(
      document.legacyMetadata.color.secondaryGreen.replacement,
      null,
    );
  });
});

describe("contrast validation", () => {
  it("calculates known WCAG contrast ratios correctly", () => {
    assert.equal(contrastRatio("#000000", "#FFFFFF"), 21);
    assert.equal(contrastRatio("#777777", "#FFFFFF"), 4.478089453577214);
  });

  it("covers both themes, all interactive states, statuses, focus, and produces deterministic reports", async () => {
    const { document } = await parseCanonical();
    const reportA = buildContrastReport(document);
    const reportB = buildContrastReport(document);
    assert.deepStrictEqual(reportA, reportB);
    assert.equal(
      reportA.checks.filter((check) => check.theme === "light").length,
      reportA.checks.filter((check) => check.theme === "dark").length,
    );
    for (const theme of ["light", "dark"]) {
      for (const state of [
        "primary",
        "secondary",
        "tertiary",
        "hover",
        "pressed",
        "selected",
        "disabled",
      ]) {
        assert.ok(
          reportA.checks.some(
            (check) =>
              check.theme === theme &&
              check.foregroundToken === `color.interactive.${state}.foreground`,
          ),
        );
      }
      for (const status of ["success", "warning", "danger", "info"]) {
        assert.ok(
          reportA.checks.some(
            (check) =>
              check.theme === theme &&
              check.foregroundToken === `color.status.${status}.foreground`,
          ),
        );
      }
      assert.ok(
        reportA.checks.some(
          (check) =>
            check.theme === theme &&
            check.foregroundToken === "color.border.focus",
        ),
      );
      assert.ok(
        reportA.checks.some(
          (check) =>
            check.theme === theme &&
            check.foregroundToken === "color.text.primary" &&
            check.requiredThreshold.includes("large-text"),
        ),
      );
      assert.ok(
        reportA.checks.some(
          (check) =>
            check.theme === theme &&
            check.foregroundToken === "color.interactive.secondary.border" &&
            check.requiredThreshold.includes("non-text"),
        ),
      );
      assert.ok(
        reportA.checks.some(
          (check) =>
            check.theme === theme &&
            check.foregroundToken === "color.status.info.border",
        ),
      );
    }
    assert.equal(reportA.summary.fail, 0);
    assert.ok(reportA.summary.pass > 0);
    assert.ok(reportA.summary.advisory > 0);
    assert.ok(renderContrastMarkdown(reportA).includes("WCAG 2.2"));
    assert.equal(
      renderContrastMarkdown(reportA),
      renderContrastMarkdown(reportB),
    );
    assert.equal(JSON.stringify(reportA), JSON.stringify(reportB));
  });

  it("keeps disabled contrast visible as advisory instead of omitting it", async () => {
    const { document } = await parseCanonical();
    const report = buildContrastReport(document);
    assert.ok(
      report.checks.some(
        (check) =>
          check.foregroundToken === "color.interactive.disabled.foreground" &&
          check.status === "ADVISORY",
      ),
    );
  });
});
