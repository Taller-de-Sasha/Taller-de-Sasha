/**
 * Purpose: Vitest configuration for the property tests in tests/.
 * Responsibilities: pick the test files (tests/**\/*.test.ts), give Hegel
 *   runs a generous timeout (each test draws and shrinks many cases), and cap
 *   parallel workers so a full run cannot exhaust RAM.
 * Rationale: no coverage thresholds or aliases (unlike Hegel's own repo): the
 *   code under test is plain scripts/blog/*.mjs, and the suite has to stay a
 *   one-second `just props`. Workers: the machine has 16 CPUs and each worker
 *   can hold ~3.8 GB under memory pressure, so the default worker-per-core
 *   pool would risk ~60 GB if the suite ever grows. maxWorkers 4 caps the
 *   pool at ~15 GB worst case (a real OOM on 2026-12-21 came from another
 *   repo's 79-file suite; this cap is preventive).
 */

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    testTimeout: 30000,
    minWorkers: 1,
    maxWorkers: 4,
  },
});
