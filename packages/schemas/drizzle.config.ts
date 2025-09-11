import { defineConfig } from "drizzle-kit";
import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);

export default defineConfig({
  out: "./migrations",
  schema: "./src/index.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: env.DATABASE_URL,
  },
});
