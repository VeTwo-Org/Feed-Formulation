import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import * as ts from "typescript";
import { describe, expect, it } from "vitest";

const repoRoot = fileURLToPath(new URL("../../../../../", import.meta.url));
const webRoots = ["app", "components", "lib"].map((directory) =>
  join(repoRoot, directory),
);

function collectFiles(directory: string): string[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) {
        return [];
      }
      return collectFiles(fullPath);
    }
    return entry.isFile() && /\.(ts|tsx)$/.test(entry.name) ? [fullPath] : [];
  });
}

function collectSpecifiers(file: string): string[] {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const specifiers: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      const specifier = node.moduleSpecifier;
      if (specifier && ts.isStringLiteral(specifier)) {
        specifiers.push(specifier.text);
      }
    }
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      if (
        (ts.isIdentifier(expression) && expression.text === "require") ||
        ts.isImportCall(expression)
      ) {
        const argument = node.arguments[0];
        if (argument && ts.isStringLiteral(argument)) {
          specifiers.push(argument.text);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return specifiers;
}

const ALLOWED_CORE_SUBPATHS = new Set([
  "@vetwo/feed-core/formulation",
  "@vetwo/feed-core/validation",
  "@vetwo/feed-core/animal-status",
]);

const FORBIDDEN_WEB_SPECIFIERS = [
  /forceDynamicFormulation/,
  /softDynamicFormulation/,
  /feed-core\/(force|soft)$/,
  /packages\/core\/calc\//,
  /@\/packages\/core\/calc\//,
  /(^|\/)calc\/(engine|solver|speciesData)(\/|$)/,
  /\/legacy(\/|$)/,
];

describe("web formulation legacy isolation", () => {
  it("imports only approved formulation subpaths and no legacy modules", () => {
    const files = webRoots.flatMap(collectFiles);
    expect(files.length).toBeGreaterThan(0);

    const violations: string[] = [];
    const coreSpecifiers = new Set<string>();

    for (const file of files) {
      for (const specifier of collectSpecifiers(file)) {
        if (specifier.startsWith("@vetwo/feed-core")) {
          coreSpecifiers.add(specifier);
          if (!ALLOWED_CORE_SUBPATHS.has(specifier)) {
            violations.push(
              `${relative(repoRoot, file)}: disallowed core import "${specifier}"`,
            );
          }
        }
        if (
          FORBIDDEN_WEB_SPECIFIERS.some((pattern) => pattern.test(specifier))
        ) {
          violations.push(
            `${relative(repoRoot, file)}: forbidden legacy import "${specifier}"`,
          );
        }
      }
    }

    expect(violations).toEqual([]);
    expect(coreSpecifiers.has("@vetwo/feed-core/formulation")).toBe(true);
  });

  it("keeps the formulation result UI free of independent nutrient math", () => {
    const panel = readFileSync(
      join(repoRoot, "components", "FormulationResultPanel.tsx"),
      "utf8",
    );
    // The panel renders presentation-model fields only; it must not recompute
    // coefficients, quantities, or nutrient totals from feed analyses.
    expect(panel).not.toMatch(/feeds\.json/);
    expect(panel).not.toMatch(/cp\s*\*\s*10/);
    expect(panel).not.toMatch(/quantity\s*\*\s*.*(cp|de)/i);
    expect(panel).toContain("@vetwo/feed-core/formulation");
    expect(statSync(join(repoRoot, "lib", "formulation-web.ts")).isFile()).toBe(
      true,
    );
  });
});
