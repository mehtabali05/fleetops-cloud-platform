import { database } from "./src/configs/connection.config";
import { sql } from "drizzle-orm";

async function run() {
  try {
    console.log("Adding customer notification preferences...");
    await database.execute(sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS notify_email boolean DEFAULT true;`);
    await database.execute(sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS notify_sms boolean DEFAULT true;`);
    await database.execute(sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS notify_rentals boolean DEFAULT true;`);
    await database.execute(sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS notify_services boolean DEFAULT true;`);
    await database.execute(sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS notify_payments boolean DEFAULT true;`);
    await database.execute(sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS notify_marketing boolean DEFAULT false;`);
    
    console.log("Creating notifications table...");
    await database.execute(sql`
      CREATE TABLE IF NOT EXISTS notifications (
        id varchar(128) PRIMARY KEY,
        user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title varchar(255) NOT NULL,
        description text NOT NULL,
        type varchar(255) NOT NULL,
        is_unread boolean NOT NULL DEFAULT true,
        created_at timestamp DEFAULT now(),
        updated_at timestamp
      );
    `);
    
    console.log("Done");
  } catch (error) {
    console.error("Error executing fix:", error);
  }
  process.exit();
}

run();
