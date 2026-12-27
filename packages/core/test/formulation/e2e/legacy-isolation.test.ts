import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import * as ts from "typescript";
import { describe, expect, it, vi } from "vitest";

vi.mock("../../../calc/engine", () => {
  throw new Error("legacy calc/engine was loaded");
});
vi.mock("../../../calc/solver", () => {
  throw new Error("legacy calc/solver was loaded");
});
vi.mock("../../../calc/speciesData", () => {
  throw new Error("legacy calc/speciesData was loaded");
});
vi.mock("../../../calc/forceDynamicFormulation", () => {
  throw new Error("legacy forceDynamicFormulation was loaded");
});
vi.mock("../../../calc/softDynamicFormulation", () => {
  throw new Error("legacy softDynamicFormulation was loaded");
});
vi.mock("../../../calc/validation/business-input", () => {
  throw new Error("legacy business-input validation was loaded");
});

import { solveFormulationModel } from "../../../calc/formulation";
import { buildModel } from "../model-validation/helpers";

const repoRoot = fileURLToPath(new URL("../../../../../", import.meta.url));
const coreRoot = join(repoRoot, "packages", "core");
const calcRoot = join(coreRoot, "calc");

function collectFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) return collectFiles(fullPath);
    return entry.isFile() && /\.ts$/.test(entry.name) ? [fullPath] : [];
  });
}

function resolveImport(fromFile: string, specifier: string): string | null {
  if (!specifier.startsWith(".")) return null;
  const base = resolve(dirname(fromFile), specifier);
  const candidates = [base, `${base}.ts`, join(base, "index.ts")];
  return (
    candidates.find(
      (candidate) => existsSync(candidate) && statSync(candidate).isFile(),
    ) ?? null
  );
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

function buildDependencyGraph(): Record<string, string[]> {
  const graph: Record<string, string[]> = {};
  for (const file of collectFiles(calcRoot)) {
    const key = relative(calcRoot, file).split(sep).join("/");
    graph[key] = collectSpecifiers(file)
      .map((specifier) => resolveImport(file, specifier))
      .filter((target): target is string => target !== null)
      .map((target) => relative(calcRoot, target).split(sep).join("/"));
  }
  return graph;
}

const forbidden = [
  /^engine\//,
  /^solver\//,
  /^speciesData\//,
  /forceDynamicFormulation/,
  /softDynamicFormulation/,
  /validation\/business-input/,
  /legacy/,
];

describe("Phase 16 legacy isolation", () => {
  it("has no transitive dependency path from formulation to legacy modules", () => {
    const graph = buildDependencyGraph();

    const roots = Object.keys(graph).filter((key) =>
      key.startsWith("formulation/"),
    );
    expect(roots.length).toBeGreaterThan(0);
    const seen = new Set<string>();
    const queue = [...roots];
    while (queue.length > 0) {
      const current = queue.pop();
      if (!current || seen.has(current)) continue;
      seen.add(current);
      queue.push(...(graph[current] ?? []));
    }

    const hits = [...seen].filter((node) =>
      forbidden.some((pattern) => pattern.test(node)),
    );
    expect(hits).toEqual([]);
    expect(seen.has("animal-status/engine.ts")).toBe(true);
    expect(seen.has("requirements/resolver.ts")).toBe(true);
    expect(seen.has("consumption/workflow.ts")).toBe(true);
  });

  it("loads and solves through the new engine without loading forbidden modules", async () => {
    const model = buildModel();
    const result = await solveFormulationModel(model, {});
    expect(result.ok).toBe(true);
    expect(result.outcome).toBe("optimal");
    expect(result.accepted).not.toBeNull();
  });
});
