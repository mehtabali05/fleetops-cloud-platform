import { database } from "./src/configs/connection.config";
import * as schema from "./src/schemas/schema";

async function dump() {
    try {
        const settings = await database.select().from(schema.systemSecuritySettings);
        console.log("SYSTEM SETTINGS:", JSON.stringify(settings, null, 2));
        
        const users = await database.select().from(schema.users).limit(5);
        console.log("SAMPLE USERS:", JSON.stringify(users.map(u => ({ 
            id: u.id, 
            email: u.email, 
            role: u.role,
            twoFactorEnabled: (u as any).twoFactorEnabled 
        })), null, 2));
        
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

dump();
