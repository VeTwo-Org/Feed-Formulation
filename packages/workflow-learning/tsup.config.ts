import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "svg/index": "src/svg/index.ts",
    "pdf/index": "src/pdf/index.ts",
    "educational-docs/index": "src/educational-docs/index.ts",
    "definitions/index": "src/definitions/index.ts",
    "validation/index": "src/validation/index.ts",
    "trace/index": "src/trace/index.ts",
    "publishing/index": "src/publishing/index.ts",
    "audit/index": "src/audit/index.ts",
  },
  format: ["esm"],
  target: "node20",
  dts: false,
  sourcemap: true,
  clean: true,
  splitting: false,
  external: [/^@vetwo\/feed-core/, "pdf-lib", "@pdf-lib/fontkit"],
});
