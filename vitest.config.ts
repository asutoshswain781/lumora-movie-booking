import { defineConfig } from "vitest/config";
process.env.DATABASE_URL ??= "file:./dev.db";
export default defineConfig({ test: { environment: "node", include: ["tests/**/*.test.ts", "src/**/*.test.ts"], testTimeout: 20_000, hookTimeout: 20_000 } });
