/**
 * Purpose: Vitest configuration for the property tests in tests/.
 * Responsibilities: pick the test files (tests/**\/*.test.ts) and give Hegel
 *   runs a generous timeout (each test draws and shrinks many cases).
 * Rationale: no coverage thresholds or aliases (unlike Hegel's own repo): the
 *   code under test is plain scripts/blog/*.mjs, and the suite has to stay a
 *   one-second `just props`.
 */

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    testTimeout: 30000,
  },
});
