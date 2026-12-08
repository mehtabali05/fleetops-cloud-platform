import { Injectable, NotFoundException } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { database } from "@/configs/connection.config";
import { users } from "@/schemas/schema";
import { UpdateUserProfileDto } from "@/dto/user-profile.dto";

@Injectable()
export class UserService {
    async getUserProfile(userId: string) {
        const [user] = await database
            .select({
                id: users.id,
                name: users.name,
                email: users.email,
                phoneNumber: users.phoneNumber,
                role: users.role,
                status: users.status,
                branchId: users.branchId,
                createdAt: users.createdAt,
                updatedAt: users.updatedAt,
            })
            .from(users)
            .where(eq(users.id, userId));

        if (!user) {
            throw new NotFoundException("User not found");
        }

        return user;
    }

    async updateUserProfile(userId: string, dto: UpdateUserProfileDto) {
        const [existing] = await database
            .select({ id: users.id, name: users.name, branchId: users.branchId })
            .from(users)
            .where(eq(users.id, userId));

        if (!existing) {
            throw new NotFoundException("User not found");
        }

        const updateData: Partial<typeof users.$inferInsert> = {};

        if (dto.fullName !== undefined) {
            updateData.name = dto.fullName;
        }
        if (dto.email !== undefined) {
            updateData.email = dto.email;
        }

        const [updated] = await database
            .update(users)
            .set(updateData)
            .where(eq(users.id, userId))
            .returning({
                id: users.id,
                name: users.name,
                email: users.email,
                phoneNumber: users.phoneNumber,
                role: users.role,
                status: users.status,
                branchId: users.branchId,
                createdAt: users.createdAt,
                updatedAt: users.updatedAt,
            });

        return updated;
    }
} 
