import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { z } from "zod";

const HERE = dirname(fileURLToPath(import.meta.url));
export const TOKEN_FILE = resolve(HERE, "../design-tokens.json");
export const REPORT_JSON = resolve(
  HERE,
  "../../../docs/design-tokens/contrast-report.json",
);
export const REPORT_MARKDOWN = resolve(
  HERE,
  "../../../docs/design-tokens/contrast-report.md",
);

const tokenSchema = z
  .object({
    $type: z.string().min(1),
    $value: z.union([z.string(), z.number(), z.array(z.string())]),
    $description: z.string().optional(),
  })
  .strict();

type Token = z.infer<typeof tokenSchema>;
type TokenTree = Token | { [key: string]: TokenTree };
const tokenTreeSchema: z.ZodType<TokenTree> = z.lazy(() =>
  z.union([tokenSchema, z.record(z.string(), tokenTreeSchema)]),
);

const semanticCategoryNames = [
  "text",
  "surface",
  "border",
  "interactive",
  "status",
] as const;
const themeSchema = z.object({ color: tokenTreeSchema });
const tokenRecordSchema = z.record(z.string(), tokenTreeSchema);
const primitivesSchema = z
  .object({
    color: z
      .object({ neutral: tokenRecordSchema, alpha: tokenRecordSchema })
      .strict(),
    opacity: tokenRecordSchema,
    fontFamily: tokenRecordSchema,
    fontWeight: tokenRecordSchema,
    fontSize: tokenRecordSchema,
    lineHeight: tokenRecordSchema,
    letterSpacing: tokenRecordSchema,
    spacing: tokenRecordSchema,
    sizing: tokenRecordSchema,
    radius: tokenRecordSchema,
    borderWidth: tokenRecordSchema,
    zIndex: tokenRecordSchema,
  })
  .strict();
const documentSchema = z
  .object({
    $schema: z.string().min(1),
    name: z.literal("@vetwo/design-tokens"),
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    description: z.string().min(1),
    primitives: primitivesSchema,
    themes: z.object({ light: themeSchema, dark: themeSchema }).strict(),
    color: z.record(z.string(), z.string()),
    colorLight: z.record(z.string(), z.string()),
    contrastNotes: z.record(z.string(), z.string()),
    font: z.record(z.string(), z.unknown()),
    layout: z.record(z.string(), z.unknown()),
    legacyMetadata: z.record(
      z.string(),
      z.record(
        z.string(),
        z
          .object({
            deprecated: z.literal(true),
            replacement: z.string().nullable(),
            reason: z.string().min(1),
          })
          .strict(),
      ),
    ),
    statusAccessibility: z.object({
      policy: z.string().min(1),
      disabledPolicy: z.string().min(1),
    }),
  })
  .strict();

export type TokenDocument = z.infer<typeof documentSchema>;

export type ContrastStatus = "PASS" | "FAIL" | "ADVISORY";
export type ContrastCheck = {
  theme: "light" | "dark";
  foregroundToken: string;
  backgroundToken: string;
  measuredRatio: number;
  requiredThreshold: string;
  status: ContrastStatus;
  aaaPass?: boolean;
  note?: string;
};
export type ContrastReport = {
  standard: "WCAG 2.2";
  generatedBy: "@vetwo/design-tokens validate";
  checks: ContrastCheck[];
  summary: { pass: number; fail: number; advisory: number };
};

export function findDuplicateJsonKeys(source: string): string[] {
  const duplicates: string[] = [];
  const frames: Array<{ kind: "object" | "array"; keys: Set<string> }> = [];
  let i = 0;
  const skipWhitespace = () => {
    while (/\s/.test(source[i] ?? "")) i += 1;
  };
  while (i < source.length) {
    skipWhitespace();
    const ch = source[i];
    if (ch === "{") {
      frames.push({ kind: "object", keys: new Set() });
      i += 1;
    } else if (ch === "[") {
      frames.push({ kind: "array", keys: new Set() });
      i += 1;
    } else if (ch === "}" || ch === "]") {
      frames.pop();
      i += 1;
    } else if (ch === '"') {
      const start = i++;
      let escaped = false;
      while (i < source.length) {
        const current = source[i++];
        if (escaped) escaped = false;
        else if (current === "\\") escaped = true;
        else if (current === '"') break;
      }
      const raw = source.slice(start, i);
      skipWhitespace();
      const frame = frames.at(-1);
      if (source[i] === ":" && frame?.kind === "object") {
        const key = JSON.parse(raw) as string;
        if (frame.keys.has(key)) duplicates.push(key);
        frame.keys.add(key);
      }
    } else {
      i += 1;
    }
  }
  return duplicates;
}

function isToken(value: TokenTree): value is Token {
  return (
    typeof value === "object" &&
    value !== null &&
    "$type" in value &&
    "$value" in value
  );
}

function entries(
  tree: TokenTree,
  prefix: string[] = [],
): Array<{ path: string; token: Token }> {
  if (isToken(tree)) return [{ path: prefix.join("."), token: tree }];
  return Object.entries(tree).flatMap(([key, child]) =>
    entries(child, [...prefix, key]),
  );
}

export function flattenTokenTree(
  tree: TokenTree,
  prefix: string[] = [],
): Array<{ path: string; token: Token }> {
  return entries(tree, prefix);
}

function getPath(root: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((value, part) => {
    if (typeof value !== "object" || value === null || !(part in value))
      return undefined;
    return (value as Record<string, unknown>)[part];
  }, root);
}

function referencePath(token: Token): string | undefined {
  if (typeof token.$value !== "string") return undefined;
  const match = token.$value.match(/^\{([^{}]+)\}$/);
  return match?.[1];
}

export function resolveTokenValue(
  document: TokenDocument,
  path: string,
  trail: string[] = [],
): unknown {
  if (trail.includes(path))
    throw new Error(
      `Circular token reference: ${[...trail, path].join(" -> ")}`,
    );
  const found = getPath(document, path);
  if (
    typeof found !== "object" ||
    found === null ||
    !("$value" in found) ||
    !("$type" in found)
  ) {
    throw new Error(`Unresolved token reference: ${path}`);
  }
  const token = found as Token;
  const ref = referencePath(token);
  return ref
    ? resolveTokenValue(document, ref, [...trail, path])
    : token.$value;
}

function parseRgb(
  value: unknown,
  backdrop?: [number, number, number],
): [number, number, number] {
  if (typeof value !== "string")
    throw new Error(`Expected color string, received ${String(value)}`);
  const hex = value.match(/^#([\da-f]{3}|[\da-f]{6})$/i);
  if (hex) {
    const raw =
      hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
    return [0, 2, 4].map((i) => Number.parseInt(raw.slice(i, i + 2), 16)) as [
      number,
      number,
      number,
    ];
  }
  const rgba = value.match(
    /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*(?:,\s*(\d*\.?\d+)\s*)?\)$/i,
  );
  if (!rgba) throw new Error(`Unsupported color value: ${value}`);
  const rgb: [number, number, number] = [
    Number(rgba[1]),
    Number(rgba[2]),
    Number(rgba[3]),
  ];
  const alpha = rgba[4] === undefined ? 1 : Number(rgba[4]);
  if (
    rgb.some((channel) => channel < 0 || channel > 255) ||
    alpha < 0 ||
    alpha > 1
  ) {
    throw new Error(`Out-of-range color value: ${value}`);
  }
  if (alpha === 1) return rgb;
  if (!backdrop) throw new Error(`Alpha color needs a backdrop: ${value}`);
  return rgb.map(
    (channel, i) => channel * alpha + backdrop[i]! * (1 - alpha),
  ) as [number, number, number];
}

function luminance(rgb: [number, number, number]): number {
  const channels = rgb.map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.04045
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return channels[0]! * 0.2126 + channels[1]! * 0.7152 + channels[2]! * 0.0722;
}

export function contrastRatio(foreground: string, background: string): number {
  const backdrop = parseRgb(background);
  const fg = luminance(parseRgb(foreground, backdrop));
  const bg = luminance(backdrop);
  return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
}

function tokenAt(document: TokenDocument, path: string): Token {
  const value = getPath(document, path);
  if (
    typeof value !== "object" ||
    value === null ||
    !("$value" in value) ||
    !("$type" in value)
  ) {
    throw new Error(`Expected token at ${path}`);
  }
  return value as Token;
}

function validatePrimitiveValues(document: TokenDocument): string[] {
  const problems: string[] = [];
  const all = flattenTokenTree(document.primitives as unknown as TokenTree, [
    "primitives",
  ]);
  if (all.length === 0)
    problems.push("primitives must contain at least one token");
  const names = new Set<string>();
  for (const { path, token } of all) {
    if (names.has(path)) problems.push(`Duplicate token path: ${path}`);
    names.add(path);
    if (
      token.$value === "" ||
      (Array.isArray(token.$value) && token.$value.length === 0)
    ) {
      problems.push(`Empty primitive value: ${path}`);
      continue;
    }
    if (token.$type === "color") {
      try {
        parseRgb(token.$value, [255, 255, 255]);
      } catch (error) {
        problems.push(`${path}: ${(error as Error).message}`);
      }
    } else if (token.$type === "dimension") {
      if (
        typeof token.$value !== "string" ||
        !/^-?(?:\d+\.?\d*|\.\d+)(?:px|em|rem)$/.test(token.$value)
      ) {
        problems.push(`Invalid dimension at ${path}: ${String(token.$value)}`);
      }
    } else if (token.$type === "number" || token.$type === "fontWeight") {
      if (typeof token.$value !== "number" || !Number.isFinite(token.$value))
        problems.push(`Invalid numeric primitive at ${path}`);
      else if (
        token.$type === "fontWeight" &&
        (!Number.isInteger(token.$value) ||
          token.$value < 100 ||
          token.$value > 900)
      ) {
        problems.push(
          `Font weight must be an integer from 100 through 900 at ${path}`,
        );
      } else if (
        path.startsWith("primitives.opacity.") &&
        (token.$value < 0 || token.$value > 1)
      ) {
        problems.push(`Opacity must be between 0 and 1 at ${path}`);
      } else if (
        path.startsWith("primitives.lineHeight.") &&
        (token.$value <= 0 || token.$value > 3)
      ) {
        problems.push(
          `Line height must be greater than 0 and at most 3 at ${path}`,
        );
      } else if (
        path.startsWith("primitives.zIndex.") &&
        (!Number.isInteger(token.$value) || token.$value < 0)
      ) {
        problems.push(`Z-index must be a nonnegative integer at ${path}`);
      }
    } else if (token.$type === "fontFamily") {
      if (
        !Array.isArray(token.$value) ||
        token.$value.some((part) => !part.trim())
      )
        problems.push(`Invalid font family stack at ${path}`);
    } else {
      problems.push(`Unsupported primitive type ${token.$type} at ${path}`);
    }
  }
  const neutral = flattenTokenTree(
    document.primitives.color.neutral as unknown as TokenTree,
    ["primitives", "color", "neutral"],
  );
  const colorValues = neutral.map(({ token }) => token.$value);
  if (new Set(colorValues).size !== colorValues.length)
    problems.push("Neutral palette contains duplicate raw colors");
  const colorSteps = Object.keys(document.primitives.color.neutral).map(Number);
  if (
    colorSteps.some((step) => !Number.isFinite(step)) ||
    colorSteps.some((step, i) => i > 0 && step <= colorSteps[i - 1]!)
  ) {
    problems.push(
      "Neutral palette keys must be strictly increasing numeric steps",
    );
  }
  return problems;
}

function validateReferences(document: TokenDocument): string[] {
  const problems: string[] = [];
  const trees: Array<[string, TokenTree]> = [
    ["primitives", document.primitives as unknown as TokenTree],
    ["themes.light.color", document.themes.light.color as unknown as TokenTree],
    ["themes.dark.color", document.themes.dark.color as unknown as TokenTree],
  ];
  for (const [root, tree] of trees) {
    for (const { path, token } of flattenTokenTree(tree, root.split("."))) {
      const ref = referencePath(token);
      if (root.startsWith("themes.") && !ref)
        problems.push(`Semantic token must reference a primitive: ${path}`);
      if (root.startsWith("themes.") && token.$type !== "color")
        problems.push(`Semantic color token must use $type color: ${path}`);
      if (
        typeof token.$value === "string" &&
        token.$value.includes("{") &&
        !ref
      )
        problems.push(`Malformed reference at ${path}`);
      if (ref) {
        if (!ref.startsWith("primitives."))
          problems.push(
            `Theme token must reference primitives only: ${path} -> ${ref}`,
          );
        try {
          resolveTokenValue(document, path);
        } catch (error) {
          problems.push((error as Error).message);
        }
      }
    }
  }
  return problems;
}

function validateLegacyMappings(document: TokenDocument): string[] {
  const problems: string[] = [];
  for (const [legacyGroup, themeName] of [
    ["color", "dark"],
    ["colorLight", "light"],
  ] as const) {
    const oldValues = document[legacyGroup];
    const metadata = document.legacyMetadata[legacyGroup];
    for (const [key, meta] of Object.entries(metadata ?? {})) {
      if (!(key in oldValues)) {
        problems.push(
          `Legacy metadata has no corresponding ${legacyGroup}.${key} value`,
        );
        continue;
      }
      if (meta.replacement === null) continue;
      try {
        const targetValue = resolveTokenValue(document, meta.replacement);
        if (targetValue !== oldValues[key]) {
          problems.push(
            `Legacy alias ${legacyGroup}.${key} does not equal ${meta.replacement}`,
          );
        }
      } catch (error) {
        problems.push(
          `Legacy alias ${legacyGroup}.${key}: ${(error as Error).message}`,
        );
      }
    }
    for (const key of Object.keys(oldValues)) {
      if (!metadata?.[key])
        problems.push(
          `Legacy token ${legacyGroup}.${key} has no migration metadata`,
        );
    }
    if (themeName !== (legacyGroup === "color" ? "dark" : "light")) {
      problems.push(`Invalid legacy theme mapping for ${legacyGroup}`);
    }
  }
  return problems;
}

function validateThemeContract(document: TokenDocument): string[] {
  const problems: string[] = [];
  const required: Record<string, string[]> = {
    text: [
      "primary",
      "secondary",
      "tertiary",
      "disabled",
      "inverse",
      "link",
      "placeholder",
    ],
    surface: [
      "canvas",
      "primary",
      "secondary",
      "elevated",
      "sunken",
      "overlay",
      "inverse",
    ],
    border: ["subtle", "default", "strong", "focus", "disabled"],
    interactive: [
      "primary",
      "secondary",
      "tertiary",
      "hover",
      "pressed",
      "selected",
      "disabled",
    ],
    status: ["success", "warning", "danger", "info"],
  };
  const contracts: string[] = [];
  for (const themeName of ["light", "dark"] as const) {
    const color = document.themes[themeName].color as unknown as Record<
      string,
      unknown
    >;
    for (const category of semanticCategoryNames) {
      const group = color[category];
      if (typeof group !== "object" || group === null) {
        problems.push(`${themeName} theme is missing color.${category}`);
        continue;
      }
      for (const key of required[category]!) {
        const role = (group as Record<string, unknown>)[key];
        if (role === undefined)
          problems.push(
            `${themeName} theme is missing color.${category}.${key}`,
          );
        if (category === "interactive" && role && typeof role === "object") {
          for (const part of ["foreground", "background", "border"]) {
            if (!(part in role))
              problems.push(
                `${themeName} theme is missing color.interactive.${key}.${part}`,
              );
            contracts.push(`interactive.${key}.${part}`);
          }
        } else if (category === "status" && role && typeof role === "object") {
          for (const part of [
            "foreground",
            "background",
            "border",
            "icon",
            "subtleBackground",
          ]) {
            if (!(part in role))
              problems.push(
                `${themeName} theme is missing color.status.${key}.${part}`,
              );
            contracts.push(`status.${key}.${part}`);
          }
        } else if (role && typeof role === "object" && "$value" in role) {
          contracts.push(`${category}.${key}`);
        }
      }
    }
  }
  const light = document.themes.light.color as unknown as Record<
    string,
    unknown
  >;
  const dark = document.themes.dark.color as unknown as Record<string, unknown>;
  const pathShape = (value: unknown): string[] => {
    if (typeof value !== "object" || value === null) return [];
    return Object.entries(value).flatMap(([key, child]) =>
      "$value" in child
        ? [key]
        : pathShape(child).map((path) => `${key}.${path}`),
    );
  };
  if (
    JSON.stringify(pathShape(light).sort()) !==
    JSON.stringify(pathShape(dark).sort())
  ) {
    problems.push(
      "Light and dark themes do not implement the same semantic token contract",
    );
  }
  if (contracts.length === 0) problems.push("Theme contract is empty");
  return problems;
}

export function validateDocument(raw: string): {
  document?: TokenDocument;
  errors: string[];
} {
  const errors: string[] = [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch (error) {
    return { errors: [`Invalid JSON: ${(error as Error).message}`] };
  }
  const duplicateKeys = findDuplicateJsonKeys(raw);
  for (const key of duplicateKeys)
    errors.push(`Duplicate JSON object key: ${key}`);
  const result = documentSchema.safeParse(parsed);
  if (!result.success) {
    for (const issue of result.error.issues)
      errors.push(`${issue.path.join(".") || "document"}: ${issue.message}`);
    return { errors };
  }
  const document = result.data;
  errors.push(
    ...validatePrimitiveValues(document),
    ...validateReferences(document),
    ...validateThemeContract(document),
    ...validateLegacyMappings(document),
  );
  return { document, errors };
}

function resolvedColor(
  document: TokenDocument,
  path: string,
  backdropPath?: string,
): string {
  const token = tokenAt(document, path);
  if (token.$type !== "color")
    throw new Error(`Expected color token at ${path}`);
  const value = resolveTokenValue(document, path);
  if (typeof value !== "string")
    throw new Error(`Resolved color is not a string: ${path}`);
  if (!value.toLowerCase().startsWith("rgba(")) return value;
  if (!backdropPath)
    throw new Error(`Alpha color needs a semantic backdrop: ${path}`);
  const backdrop = resolveTokenValue(document, backdropPath);
  if (typeof backdrop !== "string")
    throw new Error(`Backdrop is not a color: ${backdropPath}`);
  const mixed = parseRgb(value, parseRgb(backdrop));
  return `rgb(${mixed.map((channel) => Math.round(channel)).join(", ")})`;
}

function makeCheck(
  document: TokenDocument,
  theme: "light" | "dark",
  foreground: string,
  background: string,
  threshold: number | null,
  note?: string,
  thresholdType: "large-text" | "non-text" = "non-text",
): ContrastCheck {
  const root = `themes.${theme}.color`;
  const bgResolved = resolvedColor(document, `${root}.${background}`);
  const fgResolved = resolvedColor(
    document,
    `${root}.${foreground}`,
    background.startsWith("border.")
      ? `${root}.surface.canvas`
      : `${root}.${background}`,
  );
  const ratio = contrastRatio(fgResolved, bgResolved);
  const advisory = threshold === null;
  return {
    theme,
    foregroundToken: `color.${foreground}`,
    backgroundToken: `color.${background}`,
    measuredRatio: Number(ratio.toFixed(2)),
    requiredThreshold: advisory
      ? "Advisory only (decorative or inactive state)"
      : threshold === 3
        ? thresholdType === "large-text"
          ? "3:1 WCAG 2.2 AA large-text contrast"
          : "3:1 WCAG 2.2 non-text contrast"
        : "4.5:1 WCAG 2.2 AA normal-text contrast",
    status: advisory ? "ADVISORY" : ratio >= threshold ? "PASS" : "FAIL",
    ...(threshold === 4.5 ? { aaaPass: ratio >= 7 } : {}),
    ...(note ? { note } : {}),
  };
}

export function buildContrastReport(document: TokenDocument): ContrastReport {
  const checks: ContrastCheck[] = [];
  for (const theme of ["light", "dark"] as const) {
    checks.push(
      makeCheck(document, theme, "text.primary", "surface.canvas", 4.5),
      makeCheck(
        document,
        theme,
        "text.primary",
        "surface.canvas",
        3,
        "Large-text AA threshold.",
        "large-text",
      ),
      makeCheck(document, theme, "text.secondary", "surface.canvas", 4.5),
      makeCheck(
        document,
        theme,
        "text.secondary",
        "surface.canvas",
        3,
        "Large-text AA threshold.",
        "large-text",
      ),
      makeCheck(document, theme, "text.tertiary", "surface.canvas", 4.5),
      makeCheck(
        document,
        theme,
        "text.tertiary",
        "surface.canvas",
        3,
        "Large-text AA threshold.",
        "large-text",
      ),
      makeCheck(document, theme, "text.placeholder", "surface.primary", 4.5),
      makeCheck(document, theme, "text.primary", "surface.elevated", 4.5),
      makeCheck(document, theme, "text.inverse", "surface.inverse", 4.5),
      makeCheck(document, theme, "border.default", "surface.canvas", 3),
      makeCheck(document, theme, "border.focus", "surface.canvas", 3),
      makeCheck(document, theme, "border.focus", "surface.elevated", 3),
      makeCheck(
        document,
        theme,
        "border.subtle",
        "surface.canvas",
        null,
        "Subtle separators are decorative and must not be the sole boundary of an interactive control.",
      ),
      makeCheck(
        document,
        theme,
        "border.disabled",
        "surface.canvas",
        null,
        "Inactive control treatment is advisory; disabled content remains included for review.",
      ),
    );
    for (const state of [
      "primary",
      "secondary",
      "tertiary",
      "hover",
      "pressed",
      "selected",
      "disabled",
    ]) {
      checks.push(
        makeCheck(
          document,
          theme,
          `interactive.${state}.foreground`,
          `interactive.${state}.background`,
          state === "disabled" ? null : 4.5,
          state === "disabled"
            ? "Inactive control contrast is advisory under applicable WCAG exceptions; retain visible state cues."
            : undefined,
        ),
        makeCheck(
          document,
          theme,
          `interactive.${state}.border`,
          "surface.canvas",
          state === "disabled" ? null : 3,
          state === "disabled"
            ? "Inactive control boundary contrast is advisory; the measured value remains visible."
            : "Control boundary is checked against its surrounding canvas.",
        ),
      );
    }
    for (const status of ["success", "warning", "danger", "info"]) {
      checks.push(
        makeCheck(
          document,
          theme,
          `status.${status}.foreground`,
          `status.${status}.background`,
          4.5,
        ),
        makeCheck(
          document,
          theme,
          `status.${status}.border`,
          `status.${status}.background`,
          3,
          "Status border is checked against its status surface; text and icon cues remain required.",
        ),
      );
    }
  }
  return {
    standard: "WCAG 2.2",
    generatedBy: "@vetwo/design-tokens validate",
    checks,
    summary: {
      pass: checks.filter((check) => check.status === "PASS").length,
      fail: checks.filter((check) => check.status === "FAIL").length,
      advisory: checks.filter((check) => check.status === "ADVISORY").length,
    },
  };
}

export function renderContrastMarkdown(report: ContrastReport): string {
  const tableRows = [
    [
      "Theme",
      "Foreground token",
      "Background token",
      "Measured ratio",
      "Required threshold",
      "Result",
    ],
    ...report.checks.map((check) => [
      check.theme,
      `\`${check.foregroundToken}\``,
      `\`${check.backgroundToken}\``,
      `${check.measuredRatio}:1`,
      check.requiredThreshold,
      `${check.status}${check.aaaPass ? " (AAA)" : ""}`,
    ]),
  ];
  const widths = tableRows[0]!.map((_, column) =>
    Math.max(...tableRows.map((row) => row[column]!.length)),
  );
  const renderRow = (row: string[]) =>
    `| ${row
      .map((cell, column) =>
        column === 3
          ? cell.padStart(widths[column]!)
          : cell.padEnd(widths[column]!),
      )
      .join(" | ")} |`;
  const table = [
    renderRow(tableRows[0]!),
    `| ${widths.map((width, column) => "-".repeat(width - (column === 3 ? 1 : 0)) + (column === 3 ? ":" : "")).join(" | ")} |`,
    ...tableRows.slice(1).map(renderRow),
  ];
  const lines = [
    "# Design Token Contrast Report",
    "",
    `Standard: ${report.standard}. Generated deterministically by \`${report.generatedBy}\`.`,
    "",
    `Summary: ${report.summary.pass} PASS, ${report.summary.fail} FAIL, ${report.summary.advisory} ADVISORY.`,
    "",
    ...table,
    "",
    "Decorative subtle dividers and inactive states are shown as advisory because applicable WCAG contrast exceptions or non-essential decoration may apply. Focus indicators and functional borders have required non-text contrast checks.",
    "",
  ];
  return lines.join("\n");
}

export async function validateAndWriteReports(): Promise<ContrastReport> {
  const raw = await readFile(TOKEN_FILE, "utf8");
  const result = validateDocument(raw);
  if (!result.document || result.errors.length)
    throw new Error(result.errors.join("\n"));
  const report = buildContrastReport(result.document);
  const failures = report.checks.filter((check) => check.status === "FAIL");
  await writeFile(REPORT_JSON, `${JSON.stringify(report, null, 2)}\n`);
  await writeFile(REPORT_MARKDOWN, renderContrastMarkdown(report));
  if (failures.length)
    throw new Error(
      `${failures.length} accessibility contrast check(s) failed; see ${REPORT_MARKDOWN}`,
    );
  return report;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  validateAndWriteReports()
    .then((report) =>
      console.log(
        `Token validation passed: ${report.summary.pass} PASS, ${report.summary.advisory} ADVISORY.`,
      ),
    )
    .catch((error: unknown) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exitCode = 1;
    });
}
