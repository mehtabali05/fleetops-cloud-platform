import { Injectable } from "@nestjs/common";
import { database } from "@/configs/connection.config";
import { systemLogs, users } from "@/schemas/schema";
import { createId } from "@paralleldrive/cuid2";
import { desc, eq, ilike, or } from "drizzle-orm";

@Injectable()
export class SystemLogsService {
  async log(data: {
    userId?: string | null;
    action: string;
    details?: string;
    ipAddress?: string;
    userAgent?: string;
  }) {
    await database.insert(systemLogs).values({
      id: createId(),
      userId: data.userId || null,
      action: data.action,
      details: data.details,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
    });
  }

  async findAll(filters: { search?: string }) {
    const conditions: any[] = [];
    
    if (filters.search) {
      const s = `%${filters.search}%`;
      conditions.push(or(
        ilike(systemLogs.action, s),
        ilike(systemLogs.details, s),
        ilike(users.name, s)
      ));
    }

    return await database.query.systemLogs.findMany({
      with: {
        user: {
            columns: {
                name: true,
                email: true,
                role: true
            }
        }
      },
      orderBy: [desc(systemLogs.createdAt)],
      limit: 100,
    });
  }
}
