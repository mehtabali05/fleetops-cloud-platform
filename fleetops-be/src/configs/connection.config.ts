import { migrate } from "drizzle-orm/node-postgres/migrator";
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "@/schemas/schema";
import { env } from "@/utils/env";
import { Pool } from "pg";

export const database = drizzle(env.database, {
  casing: "snake_case",
  schema,
});

export const connection = new Pool({ connectionString: env.database });

export const migrateSchema = async (
  db: NodePgDatabase<Record<string, unknown>>
) => await migrate(db, { migrationsFolder: "drizzle" });