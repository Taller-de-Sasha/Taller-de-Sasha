import { defineConfig } from "vitest/config";

// Propiedades del blog con Hegel (ver tests/blog.props.test.ts).
export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    testTimeout: 30000,
  },
});
