import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Lives in tests/ to keep the project root tidy. Paths below point back to the root.
const root = fileURLToPath(new URL("..", import.meta.url));

export default defineConfig({
  resolve: { alias: { "@": root } },
  test: { root, include: ["tests/unit/**/*.test.ts"] },
});
