import { database } from "./src/configs/connection.config";
import { sql } from "drizzle-orm";

async function run() {
  try {
    console.log("Dropping address column...");
    await database.execute(sql`ALTER TABLE customers DROP COLUMN IF EXISTS address;`);
    
    console.log("Adding street_address...");
    await database.execute(sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS street_address varchar(255);`);
    
    console.log("Adding city...");
    await database.execute(sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS city varchar(100);`);
    
    console.log("Adding state...");
    await database.execute(sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS state varchar(100);`);
    
    console.log("Adding zip_code...");
    await database.execute(sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS zip_code varchar(20);`);

    console.log("Adding profile_image...");
    await database.execute(sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS profile_image varchar(500);`);
    
    console.log("Done");
  } catch (error) {
    console.error("Error executing fix:", error);
  }
  process.exit();
}

run();
