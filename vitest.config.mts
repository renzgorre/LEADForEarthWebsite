import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path("./src"),
      // Next provides this module at build time; it does nothing in tests.
      "server-only": path("./tests/server-only.ts"),
    },
  },
  test: { include: ["tests/**/*.test.ts"] },
});
