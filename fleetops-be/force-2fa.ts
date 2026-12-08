import { database } from "./src/configs/connection.config";
import * as schema from "./src/schemas/schema";
import { eq } from "drizzle-orm";

async function forceEnable2FA() {
    try {
        console.log("Enabling 2FA for all users...");
        await database.update(schema.users).set({ twoFactorEnabled: true });
        console.log("Done.");
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

forceEnable2FA();
