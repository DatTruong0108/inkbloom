import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // Next tự hiểu gói này khi build, còn Vitest thì không tìm thấy.
      "server-only": fileURLToPath(new URL("./node_modules/next/dist/compiled/server-only/empty.js", import.meta.url)),
    },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}"], // e2e do Playwright chạy
    coverage: {
      include: ["src/lib/**/*.{ts,tsx}"],
      exclude: ["src/lib/**/*.test.{ts,tsx}"],
      reporter: ["text", "html"],
      // Ngưỡng nằm trong CONSTRAINTS.md. Không hạ để cho qua.
      thresholds: { lines: 90, branches: 90, functions: 90, statements: 90 },
    },
  },
});
