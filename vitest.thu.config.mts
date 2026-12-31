// Chỉ dùng cho npm run thu-tho. Gọi Gemini thật nên không nằm trong npm test và CI.
import { defineConfig } from "vitest/config";
import chung from "./vitest.config.mjs";

export default defineConfig({
  resolve: chung.resolve,
  test: { include: ["scripts/*.thu.ts"], testTimeout: 0, disableConsoleIntercept: true, reporters: ["dot"] },
});
