import { defineConfig } from "drizzle-kit";
import { env } from "./src/utils/env";

export default defineConfig({ 
  dbCredentials: { url: env.database },
  schema: "./src/schemas/schema.ts",
  dialect: "postgresql"
});
