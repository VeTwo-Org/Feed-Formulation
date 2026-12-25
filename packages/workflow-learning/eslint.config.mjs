// @ts-check
import tseslint from "typescript-eslint";

// Flat ESLint config for @vetwo/feed-workflow-learning (TypeScript only).
// Replaces the previous no-op lint stub with a real lint gate.
export default tseslint.config(
  {
    ignores: ["dist/**", "node_modules/**", "coverage/**", "temp/**"],
  },
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.ts", "test/**/*.ts"],
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
);
