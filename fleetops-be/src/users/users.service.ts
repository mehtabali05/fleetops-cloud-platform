import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { and, desc, eq, ilike, inArray, or } from "drizzle-orm";
import { database } from "@/configs/connection.config";
import { branches, users, userSettings } from "@/schemas/schema";
import { CreateUserDto, UserRole } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { auth } from "@/lib/auth";
import * as schema from "@/schemas/schema";
import { NotificationsService } from "@/notifications/notifications.service";


interface FindAllFilters {
  role?: string;
  branch?: string;
  status?: string;
  search?: string;
}

// Roles allowed to be managed via this service
const ALLOWED_USER_MANAGEMENT_ROLES = [
  UserRole.MANAGER,
  UserRole.TECHNICIAN,
] as const;

@Injectable()
export class UsersService {
  constructor(private readonly notificationsService: NotificationsService) { }

  private getWebHeaders(reqHeaders: Record<string, any>): Headers {
    const headers = new Headers();
    Object.entries(reqHeaders || {}).forEach(([key, value]) => {
      if (value) {
        headers.set(key, String(value));
      }
    });

    return headers;
  }

  private handleBetterAuthError(error: any, fallbackMessage: string): never {
    console.error("Better Auth Error Detail:", error);

    const message = error?.message || fallbackMessage;
    const statusCode = error?.statusCode || (typeof error?.status === 'number' ? error.status : null);

    // If Better Auth returns 401/403, it means the ADMIN session is missing or invalid
    if (statusCode === 401 || statusCode === 403 || error?.status === 'UNAUTHORIZED') {
      throw new ForbiddenException("Admin session required or insufficient permissions.");
    }

    throw new BadRequestException(message);
  }

  private async getCurrentUser(reqHeaders: Record<string, any>) {
    const session = await auth.api.getSession({
      headers: this.getWebHeaders(reqHeaders),
    });

    if (!session?.user?.id) {
      throw new UnauthorizedException("User session not found");
    }

    const [currentUser] = await database
      .select({
        id: users.id,
        name: users.name,
        role: users.role,
        branchId: users.branchId,
      })
      .from(users)
      .where(eq(users.id, session.user.id));

    if (!currentUser) {
      throw new UnauthorizedException("User not found");
    }

    return currentUser;
  }

  async create(dto: CreateUserDto, requestHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(requestHeaders);
    if (!ALLOWED_USER_MANAGEMENT_ROLES.includes(dto.role as any)) {
      throw new BadRequestException("Invalid role selection.");
    }

    // Branch Isolation for Managers
    if (currentUser.role === "manager") {
      if (dto.role !== UserRole.TECHNICIAN) {
        throw new ForbiddenException("Managers can only create technicians.");
      }
      dto.branchId = currentUser.branchId!; // Force manager's branch
    }

    // Check email uniqueness in our DB first
    const [existingUser] = await database
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, dto.email))
      .limit(1);

    if (existingUser) throw new BadRequestException("Email already exists.");

    let createdResponse: any;

    try {
      createdResponse = await (auth.api as any).createUser({
        headers: this.getWebHeaders(requestHeaders),
        body: {
          email: dto.email,
          password: dto.password,
          name: dto.fullName,
          role: "user", // The role within Better Auth's system
          data: {
            phoneNumber: dto.phone ?? null,
            branchId: dto.branchId ?? null,
            status: dto.isActive ? "active" : "inactive",
          },
        },
      });
    } catch (error) {
      this.handleBetterAuthError(error, "Failed to create user via Auth provider");
    }

    // Update the app-specific role (manager/technician) in our main users table
    const [updatedUser] = await database
      .update(users)
      .set({
        role: dto.role,
        phoneNumber: dto.phone ?? null,
        branchId: dto.branchId ?? null,
        status: dto.isActive ? "active" : "inactive",
      })
      .where(eq(users.id, createdResponse.user.id))
      .returning();

    // 🔔 NOTIFICATIONS
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: updatedUser.branchId,
      title: "New User Registered",
      description: `New ${updatedUser.role} ${updatedUser.name} has been added to the system.`,
      type: "System",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyUserManagement",
    });

    return {
      message: "User created successfully",
      ...updatedUser,
      userId: this.toDisplayUserId(updatedUser.id)
    };
  }

  async updateRolePermissions(role: UserRole, permissions: any) {
    if (!ALLOWED_USER_MANAGEMENT_ROLES.includes(role as any)) {
      throw new BadRequestException("Invalid role for permission update.");
    }

    // ✅ FIX: convert object → flat array
    const flatPermissions: string[] = Object.entries(permissions).flatMap(
      ([section, actions]) =>
        (actions as string[]).map((action) => `${section}:${action}`)
    );

    await database
      .update(users)
      .set({ permissions: flatPermissions }) // ✅ now array
      .where(eq(users.role, role));

    return { message: "Permissions updated successfully" };
  }

  async findAll(filters: FindAllFilters, requestHeaders?: Record<string, any>) {
    const conditions = [inArray(users.role, [...ALLOWED_USER_MANAGEMENT_ROLES])];

    if (requestHeaders) {
      const currentUser = await this.getCurrentUser(requestHeaders);
      if (currentUser.role === "manager") {
        conditions.push(eq(users.branchId, currentUser.branchId!));
      }
    }

    if (filters.role && filters.role !== "all") {
      conditions.push(eq(users.role, filters.role as any));
    }
    if (filters.branch && filters.branch !== "all") {
      conditions.push(eq(users.branchId, filters.branch));
    }
    if (filters.status && filters.status !== "all") {
      conditions.push(eq(users.status, filters.status as any));
    }
    if (filters.search?.trim()) {
      const s = `%${filters.search.trim()}%`;
      conditions.push(or(ilike(users.name, s), ilike(users.email, s))!);
    }

    const rows = await database
      .select({
        id: users.id,
        fullName: users.name,
        email: users.email,
        phone: users.phoneNumber,
        role: users.role,
        branchId: users.branchId,
        branchName: branches.name,
        status: users.status,
        createdAt: users.createdAt,
      })
      .from(users)
      .leftJoin(branches, eq(users.branchId, branches.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(users.createdAt));

    return rows.map(r => ({ ...r, userId: this.toDisplayUserId(r.id) }));
  }

  async findOne(id: string) {
    const [user] = await database
      .select({
        id: users.id,
        fullName: users.name,
        email: users.email,
        phone: users.phoneNumber,
        role: users.role,
        permissions: users.permissions,
        branchId: users.branchId,
        status: users.status,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!user) throw new NotFoundException("User not found.");
    return { ...user, userId: this.toDisplayUserId(user.id) };
  }

  async update(id: string, dto: UpdateUserDto, requestHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(requestHeaders);
    const webHeaders = this.getWebHeaders(requestHeaders);


    try {
      // 1. Verify the user exists in your DB
      const [existingUser] = await database
        .select()
        .from(users)
        .where(eq(users.id, id))
        .limit(1);

      if (!existingUser) throw new NotFoundException("User not found");

      // 2. Update standard profile fields (Name, Phone, etc.) in Drizzle
      const dbUpdate: any = {};
      if (dto.fullName && dto.fullName !== existingUser.name) dbUpdate.name = dto.fullName;
      if (dto.email && dto.email !== existingUser.email) dbUpdate.email = dto.email;
      if (dto.phone !== undefined && dto.phone !== existingUser.phoneNumber) dbUpdate.phoneNumber = dto.phone;

      // Operational Info
      if (dto.branchId !== undefined && dto.branchId !== existingUser.branchId) {
        if (currentUser.role === "manager") {
          throw new ForbiddenException("Managers cannot change branch assignments.");
        }
        dbUpdate.branchId = dto.branchId;
      }

      if (dto.role && dto.role !== existingUser.role) {
        if (currentUser.role === "manager") {
          throw new ForbiddenException("Managers cannot change user roles.");
        }
        dbUpdate.role = dto.role;
      }

      // Manager Isolation check
      if (currentUser.role === "manager") {
        if (existingUser.role !== "technician" || existingUser.branchId !== currentUser.branchId) {
          throw new ForbiddenException("You can only update technicians in your branch.");
        }
      }

      // Status (Active/Inactive) logic
      if (dto.isActive !== undefined) {
        const newStatus = dto.isActive ? "active" : "inactive";
        if (newStatus !== existingUser.status) dbUpdate.status = newStatus;
      }

      if (dto.permissions) {
        await database.update(users)
          .set({ permissions: dto.permissions })
          .where(eq(users.id, id));
      }

      if (Object.keys(dbUpdate).length > 0) {
        await database.update(users).set(dbUpdate).where(eq(users.id, id));

        // 🔔 NOTIFICATIONS
        if (dbUpdate.branchId || dbUpdate.role || dbUpdate.status) {
          const title = "Account Profile Updated";
          const description = `Account ${existingUser.name} (${this.toDisplayUserId(id)}) was updated. Type: ${dbUpdate.role || existingUser.role}`;

          // Notify the User themselves
          await this.notificationsService.createNotification({
            userId: id,
            title,
            description: "Your account profile has been updated by the administrator.",
            type: "System",
            sendEmail: true,
            preferenceKey: "notifyGeneralUpdates",
          });


          // Notify Admin & Manager
          const currentAdmin = await this.getCurrentUser(requestHeaders);
          await this.notificationsService.notifyRoles({
            roles: ["admin", "manager"],
            branchId: dbUpdate.branchId || existingUser.branchId,
            title: "User Profile Updated",
            description,
            type: "System",
            excludeUserId: currentAdmin.id,
            preferenceKey: "notifyUserManagement",
          });
        }
      }

      // 3. Handle Administrative Password Override
      if (dto.password) {
        // Better Auth Admin Plugin method
        await auth.api.setUserPassword({
          headers: webHeaders, // Must contain the Admin's session cookie
          body: {
            userId: id,
            newPassword: dto.password,
          },
        });

        // 4. Force logout the user from all devices for security
        await database
          .delete(schema.session)
          .where(eq(schema.session.userId, id));
      }

      const updated = await this.findOne(id);
      return {
        message: "User updated successfully",
        ...updated,
      };
    } catch (error: any) {
      // Log the error for debugging
      console.error("Update Error:", error);
      throw new BadRequestException(error.message || "Failed to update user");
    }
  }

  async remove(id: string, requestHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(requestHeaders);
    const webHeaders = this.getWebHeaders(requestHeaders);

    try {
      // 1. OPTIONAL: verify admin session (important security)
      const session = await auth.api.getSession({
        headers: webHeaders,
      });

      if (!session?.user || !["admin", "manager"].includes(session.user.role || "")) {
        throw new ForbiddenException("Management access required");
      }

      // 2. Check user exists
      const [existingUser] = await database
        .select({ id: users.id, name: users.name, branchId: users.branchId, role: users.role })
        .from(users)
        .where(eq(users.id, id))
        .limit(1);

      if (!existingUser) {
        throw new NotFoundException("User not found");
      }

      // Manager Isolation check
      if (currentUser.role === "manager") {
        if (existingUser.role !== "technician" || existingUser.branchId !== currentUser.branchId) {
          throw new ForbiddenException("You can only delete technicians in your branch.");
        }
      }

      // 3. Delete related sessions (IMPORTANT)
      await database
        .delete(schema.session)
        .where(eq(schema.session.userId, id));

      // 4. Delete related accounts
      await database
        .delete(schema.account)
        .where(eq(schema.account.userId, id));

      // 5. Delete user
      await database.delete(users).where(eq(users.id, id));

      // 🔔 NOTIFICATIONS
      await this.notificationsService.notifyRoles({
        roles: ["admin", "manager"],
        branchId: existingUser.branchId,
        title: "User Deleted",
        description: `User ${existingUser.name} (${this.toDisplayUserId(id)}) has been removed from the system.`,
        type: "System",
        excludeUserId: session!.user.id,
        preferenceKey: "notifyUserManagement",
      });

    } catch (error) {
      this.handleBetterAuthError(error, "Failed to delete user");
    }

    return { message: "User deleted successfully." };
  }

  async getTechnicians(requestHeaders: Record<string, any>) {
    const session = await auth.api.getSession({
      headers: this.getWebHeaders(requestHeaders),
    });

    if (!session?.user?.id) {
      throw new ForbiddenException("Unauthorized");
    }

    const [currentUser] = await database
      .select({
        id: users.id,
        role: users.role,
        branchId: users.branchId,
      })
      .from(users)
      .where(eq(users.id, session.user.id));

    return database
      .select({
        id: users.id,
        name: users.name,
      })
      .from(users)
      .where(
        currentUser.role === "manager"
          ? and(eq(users.role, "technician"), eq(users.branchId, currentUser.branchId!))
          : eq(users.role, "technician")
      );
  }

  async getManagers(requestHeaders: Record<string, any>) {
    const session = await auth.api.getSession({
      headers: this.getWebHeaders(requestHeaders),
    });

    if (!session?.user?.id) {
      throw new ForbiddenException("Unauthorized");
    }

    const [currentUser] = await database
      .select({
        id: users.id,
        role: users.role,
        branchId: users.branchId,
      })
      .from(users)
      .where(eq(users.id, session.user.id));

    return database
      .select({
        id: users.id,
        name: users.name,
      })
      .from(users)
      .where(
        currentUser.role === "manager"
          ? and(eq(users.role, "manager"), eq(users.branchId, currentUser.branchId!))
          : eq(users.role, "manager")
      );
  }

  async getSettings(requestHeaders: Record<string, any>) {
    const session = await auth.api.getSession({
      headers: this.getWebHeaders(requestHeaders),
    });

    if (!session?.user?.id) {
      throw new UnauthorizedException("Unauthorized");
    }

    const [settings] = await database
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, session.user.id));

    if (!settings) {
      // Create default settings if not exists
      const [newSettings] = await database
        .insert(userSettings)
        .values({
          userId: session.user.id,
        })
        .returning();
      return newSettings;
    }

    return settings;
  }

  async updateSettings(dto: any, requestHeaders: Record<string, any>) {
    const session = await auth.api.getSession({
      headers: this.getWebHeaders(requestHeaders),
    });

    if (!session?.user?.id) {
      throw new UnauthorizedException("Unauthorized");
    }

    const allowedKeys = [
      "clientTheme",
      "clientUrl",
      "notifyNewBooking",
      "notifyOverdueReturn",
      "notifyLowStock",
      "notifyJobAssigned",
      "notifyJobCompleted",
      "notifyRentalStatusChanged",
      "notifyServiceStatusChanged",
      "notifyStatusChanged",
      "notifyPartsUpdates",
      "notifyStaffClockInOut",
      "notifyGeneralUpdates",
      "notifyUserManagement",
      "notifyPartReplacementRequest",
      "notifyBranchAssignment",
      "notifyPermissionChange",
    ];

    const filteredDto: any = {};
    for (const key of allowedKeys) {
      if (dto[key] !== undefined) {
        filteredDto[key] = dto[key];
      }
    }

    const [updated] = await database
      .update(userSettings)
      .set({
        ...filteredDto,
        updatedAt: new Date(),
      })
      .where(eq(userSettings.userId, session.user.id))
      .returning();

    return updated;
  }

  private toDisplayUserId(id: string) {
    return `US-${id.slice(-6).toUpperCase()}`;
  }
}