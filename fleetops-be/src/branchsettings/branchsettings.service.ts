import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { eq } from "drizzle-orm";
import { database } from "@/configs/connection.config";
import { users, branches, userSettings } from "@/schemas/schema";
import { auth } from "@/lib/auth";
import { createId } from "@paralleldrive/cuid2";
import { UpdateMySettingsDto } from "./dto/update-my-settings.dto";
import { NotificationsService } from "@/notifications/notifications.service";

@Injectable()
export class BranchSettingsService {
  constructor(private readonly notificationsService: NotificationsService) { }

  private getWebHeaders(reqHeaders: Record<string, any>): Headers {
    const headers = new Headers();
    Object.entries(reqHeaders || {}).forEach(([key, value]) => {
      if (value) headers.set(key, String(value));
    });
    return headers;
  }

  async getMyProfile(currentUser: any) {
    const [user] = await database
      .select({
        id: users.id,
        fullName: users.name,
        email: users.email,
        phoneNumber: users.phoneNumber,
        role: users.role,
        branchId: users.branchId,
        branchName: branches.name,
        status: users.status,
        settings: {
          notifyNewBooking: userSettings.notifyNewBooking,
          notifyOverdueReturn: userSettings.notifyOverdueReturn,
          notifyLowStock: userSettings.notifyLowStock,
          notifyJobAssigned: userSettings.notifyJobAssigned,
          notifyJobCompleted: userSettings.notifyJobCompleted,
          notifyStatusChanged: userSettings.notifyStatusChanged,
          notifyPartsUpdates: userSettings.notifyPartsUpdates,
          notifyStaffClockInOut: userSettings.notifyStaffClockInOut,
        }
      })
      .from(users)
      .leftJoin(branches, eq(users.branchId, branches.id))
      .leftJoin(userSettings, eq(users.id, userSettings.userId))
      .where(eq(users.id, currentUser.id))
      .limit(1);

    if (!user) throw new NotFoundException("User not found");
    return user;
  }

  async updateMyProfile(dto: UpdateMySettingsDto, currentUser: any, reqHeaders: Record<string, any>) {
    const userId = currentUser.id;
    const webHeaders = this.getWebHeaders(reqHeaders);

    if (dto.fullName?.trim()) {
      await database.update(users).set({ name: dto.fullName.trim() }).where(eq(users.id, userId));
    }

    const wantsPasswordChange = dto.currentPassword || dto.newPassword || dto.confirmPassword;
    if (wantsPasswordChange) {
      if (!dto.currentPassword || !dto.newPassword || !dto.confirmPassword) {
        throw new BadRequestException("All password fields are required");
      }
      if (dto.newPassword !== dto.confirmPassword) {
        throw new BadRequestException("Passwords do not match");
      }
      if (!/^(?=.*[!@%]).+$/.test(dto.newPassword)) {
        throw new BadRequestException("Password must include at least one special character from (!@%)");
      }

      await auth.api.changePassword({
        headers: webHeaders,
        body: {
          currentPassword: dto.currentPassword,
          newPassword: dto.newPassword,
          revokeOtherSessions: true,
        },
      });
    }

    const hasSettings = dto.notifyNewBooking !== undefined || dto.notifyOverdueReturn !== undefined || dto.notifyLowStock !== undefined || dto.notifyJobAssigned !== undefined || dto.notifyJobCompleted !== undefined || dto.notifyStatusChanged !== undefined || dto.notifyPartsUpdates !== undefined || dto.notifyStaffClockInOut !== undefined;

    if (hasSettings) {
      const [existing] = await database.select().from(userSettings).where(eq(userSettings.userId, userId));
      if (existing) {
        await database.update(userSettings).set({
          notifyNewBooking: dto.notifyNewBooking ?? existing.notifyNewBooking,
          notifyOverdueReturn: dto.notifyOverdueReturn ?? existing.notifyOverdueReturn,
          notifyLowStock: dto.notifyLowStock ?? existing.notifyLowStock,
          notifyJobAssigned: dto.notifyJobAssigned ?? existing.notifyJobAssigned,
          notifyJobCompleted: dto.notifyJobCompleted ?? existing.notifyJobCompleted,
          notifyStatusChanged: dto.notifyStatusChanged ?? existing.notifyStatusChanged,
          notifyPartsUpdates: dto.notifyPartsUpdates ?? existing.notifyPartsUpdates,
          notifyStaffClockInOut: dto.notifyStaffClockInOut ?? existing.notifyStaffClockInOut,
        }).where(eq(userSettings.id, existing.id));
      } else {
        await database.insert(userSettings).values({
          id: createId(),
          userId,
          notifyNewBooking: dto.notifyNewBooking ?? true,
          notifyOverdueReturn: dto.notifyOverdueReturn ?? true,
          notifyLowStock: dto.notifyLowStock ?? true,
          notifyJobAssigned: dto.notifyJobAssigned ?? true,
          notifyJobCompleted: dto.notifyJobCompleted ?? true,
          notifyStatusChanged: dto.notifyStatusChanged ?? true,
          notifyPartsUpdates: dto.notifyPartsUpdates ?? true,
          notifyStaffClockInOut: dto.notifyStaffClockInOut ?? true,
        });
      }
    }

    // 🔔 NOTIFICATIONS - Notify Admins
    const [user] = await database
      .select({
        name: users.name,
        role: users.role,
        branchName: branches.name,
      })
      .from(users)
      .leftJoin(branches, eq(users.branchId, branches.id))
      .where(eq(users.id, userId))
      .limit(1);

    if (user) {
      const displayRole = (user.role || "user").charAt(0).toUpperCase() + (user.role || "user").slice(1);
      await this.notificationsService.notifyRoles({
        roles: ["admin"],
        title: `${displayRole} Updated Profile`,
        description: `${displayRole} ${user.name} (Branch: ${user.branchName || "N/A"}) has updated their profile settings.`,
        type: "System",
        excludeUserId: userId,
        preferenceKey: "notifyUserManagement",
      });
    }

    return this.getMyProfile(currentUser);
  }
}