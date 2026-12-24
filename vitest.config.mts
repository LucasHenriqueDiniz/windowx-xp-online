import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const alias = { "@": fileURLToPath(new URL("./src", import.meta.url)) };

export default defineConfig({
  test: {
    projects: [
      { resolve: { alias }, test: { name: "unit", include: ["src/**/*.test.ts"] } },
      { resolve: { alias }, test: { name: "rules", include: ["tests/rules.test.ts"], testTimeout: 20000 } },
    ],
  },
});
