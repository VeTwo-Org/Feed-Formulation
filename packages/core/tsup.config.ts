import { defineConfig } from "tsup";

export default defineConfig({
  entry: [
    "calc/main.ts",
    "calc/forceDynamicFormulation.ts",
    "calc/softDynamicFormulation.ts",
    "calc/requirements/index.ts",
    "calc/consumption/index.ts",
    "calc/workflow/index.ts",
    "calc/animal-status/index.ts",
    "calc/validation/index.ts",
    "calc/formulation/index.ts",
  ],
  format: ["esm"],
  target: "node20",
  dts: true,
  sourcemap: true,
  clean: true,
  splitting: false,
  // Generated feed-data JSON is inlined into the bundle; externalizing it
  // leaves raw JSON imports that require import attributes in native ESM.
  noExternal: [/^@vetwo\/feed-data-/],
});
