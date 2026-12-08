import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ForbiddenException,
  UnauthorizedException,
} from "@nestjs/common";
import { and, eq, or, ilike, sql } from "drizzle-orm";
import { database } from "@/configs/connection.config";
import { branches, services, users } from "@/schemas/schema";
import { CreateTechnicianDto } from "./dto/create-technician.dto";
import { UpdateTechnicianDto } from "./dto/update-technician.dto";
import { auth } from "@/lib/auth";
import { NotificationsService } from "@/notifications/notifications.service";

@Injectable()
export class TechniciansService {
  constructor(private readonly notificationsService: NotificationsService) {}
  // =========================================================
  // HELPERS
  // =========================================================

  private getWebHeaders(reqHeaders: Record<string, any>): Headers {
    const headers = new Headers();

    Object.entries(reqHeaders || {}).forEach(([key, value]) => {
      if (value) headers.set(key, String(value));
    });

    return headers;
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

  private async ensureBranchAccess(
    reqHeaders: Record<string, any>,
    resourceBranchId: string | null | undefined,
  ) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    if (currentUser.role === "admin") return currentUser;

    if (currentUser.role === "manager") {
      if (!currentUser.branchId) {
        throw new ForbiddenException("Manager branch is not assigned");
      }

      if (resourceBranchId !== currentUser.branchId) {
        throw new ForbiddenException("You can only access your own branch data");
      }

      return currentUser;
    }

    throw new ForbiddenException("Access denied");
  }

  private toDisplayTechnicianId(id: string) {
    return `TEC-${id.slice(-6).toUpperCase()}`;
  }

  // =========================================================
  // CREATE
  // =========================================================

  async create(dto: CreateTechnicianDto, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    console.log(currentUser, "currentUser");
    if (!["admin", "manager"].includes(currentUser.role || "")) {
      throw new ForbiddenException("Only admin or manager can create technicians");
    }

    const effectiveBranchId =
      currentUser.role === "manager" ? currentUser.branchId : dto.branchId ?? null;

    if (
      currentUser.role === "manager" &&
      dto.branchId &&
      dto.branchId !== currentUser.branchId
    ) {
      throw new ForbiddenException("Manager cannot create technician for another branch");
    }

    const [existingUser] = await database
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, dto.email));

    if (existingUser) {
      throw new BadRequestException("Email already exists");
    }

    let createdAuthUser: any;

    try {
      createdAuthUser = await (auth.api as any).createUser({
        headers: this.getWebHeaders(reqHeaders),
        body: {
          email: dto.email,
          password: dto.password,
          name: dto.name,
          role: "technician",
          data: {
            phoneNumber: dto.phoneNumber ?? null,
            branchId: effectiveBranchId ?? null,
            status: dto.status ?? "active",
            skillCategory: dto.skillCategory ?? "general_repair",
          },
        },
      });
    } catch (error: any) {
      throw new BadRequestException(
        error?.message || "Failed to create technician auth account"
      );
    }

    await database
      .update(users)
      .set({
        role: "technician",
        phoneNumber: dto.phoneNumber ?? null,
        branchId: effectiveBranchId ?? null,
        skillCategory: dto.skillCategory ?? "general_repair",
        status: dto.status ?? "active",
      })
      .where(eq(users.id, createdAuthUser.user.id));

    // 🔔 NOTIFICATIONS
    // 1. Notify Technician
    await this.notificationsService.createNotification({
      userId: createdAuthUser.user.id,
      title: "Account Created",
      description: `Welcome! Your technician account has been created for branch ${effectiveBranchId}.`,
      type: "System",
      sendEmail: true,
    });

    // 2. Notify Admin and Branch Manager
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: effectiveBranchId,
      title: "New Technician Joined",
      description: `A new technician ${dto.name} has joined branch ${effectiveBranchId}.`,
      type: "System",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyUserManagement",
    });

    return this.findOne(createdAuthUser.user.id, reqHeaders);
  }

  // =========================================================
  // GET ALL
  // =========================================================

  async findAll(reqHeaders: Record<string, any>, query?: { search?: string; status?: string; skillCategory?: string }) {
    const currentUser = await this.getCurrentUser(reqHeaders);
    const conditions: any[] = [eq(users.role, "technician")];

    // Branch restriction
    if (currentUser.role === "manager") {
      conditions.push(eq(users.branchId, currentUser.branchId!));
    }

    // Role/Skill Category filter
    if (query?.skillCategory && query.skillCategory !== "all") {
      conditions.push(eq(users.skillCategory, query.skillCategory as any));
    }

    // Status filter
    if (query?.status && query.status !== "all") {
      conditions.push(eq(users.status, query.status as any));
    }

    // Search filter
    if (query?.search) {
      const searchPattern = `%${query.search}%`;
      conditions.push(
        or(
          ilike(sql`coalesce(${users.name}, '')`, searchPattern),
          ilike(sql`coalesce(${users.email}, '')`, searchPattern),
          ilike(sql`coalesce(${users.skillCategory}, '')`, searchPattern)
        )
      );
    }

    const technicianRows = await database
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phoneNumber: users.phoneNumber,
        status: users.status,
        skillCategory: users.skillCategory,
        branchId: users.branchId,
        branch: {
          id: branches.id,
          name: branches.name,
        },
        createdAt: users.createdAt,
      })
      .from(users)
      .leftJoin(branches, eq(users.branchId, branches.id))
      .where(and(...conditions));

    const serviceRows = await database
      .select({
        id: services.id,
        technicianId: services.technicianId,
        status: services.status,
        createdAt: services.createdAt,
        updatedAt: services.updatedAt,
      })
      .from(services);

    const today = new Date().toISOString().split("T")[0];

    return technicianRows.map((tech) => {
      const technicianServices = serviceRows.filter(
        (service) => service.technicianId === tech.id,
      );

      const assignedJobsToday = technicianServices.filter((service) => {
        if (!service.updatedAt) return false;
        const serviceDate = new Date(service.updatedAt).toISOString().split("T")[0];
        return serviceDate === today;
      }).length;

      const openServices = technicianServices.filter(
        (service) =>
          (service.status === "pending" || service.status === "in_progress") &&
          service.createdAt,
      );

      let serviceDuration = "0 days";

      if (openServices.length > 0) {
        const oldestOpenDate = openServices.reduce((oldest, current) => {
          if (!oldest.createdAt) return current;
          if (!current.createdAt) return oldest;

          return new Date(current.createdAt) < new Date(oldest.createdAt)
            ? current
            : oldest;
        });

        if (oldestOpenDate.createdAt) {
          const diffMs =
            new Date().getTime() - new Date(oldestOpenDate.createdAt).getTime();

          const diffDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
          serviceDuration = `${diffDays} day${diffDays > 1 ? "s" : ""}`;
        }
      }

      const displayStatus =
        tech.status === "inactive"
          ? "Inactive"
          : openServices.length > 0
            ? "Working"
            : "Active";

      return {
        ...tech,
        technicianId: this.toDisplayTechnicianId(tech.id),
        assignedJobsToday,
        serviceDuration,
        displayStatus,
      };
    });
  }

  // =========================================================
  // GET ONE
  // =========================================================

  async findOne(id: string, reqHeaders: Record<string, any>) {
    const conditions = [eq(users.id, id), eq(users.role, "technician")];
    const [technician] = await database
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phoneNumber: users.phoneNumber,
        status: users.status,
        skillCategory: users.skillCategory,
        branchId: users.branchId,
        branch: {
          id: branches.id,
          name: branches.name,
        },
        createdAt: users.createdAt,
      })
      .from(users)
      .leftJoin(branches, eq(users.branchId, branches.id))
      .where(and(...conditions));

    if (!technician) {
      throw new NotFoundException(`Technician with id "${id}" not found`);
    }

    await this.ensureBranchAccess(reqHeaders, technician.branchId);

    const technicianServices = await database
      .select({
        id: services.id,
        technicianId: services.technicianId,
        status: services.status,
        createdAt: services.createdAt,
        updatedAt: services.updatedAt,
      })
      .from(services)
      .where(eq(services.technicianId, id));

    const today = new Date().toISOString().split("T")[0];

    const assignedJobsToday = technicianServices.filter((service) => {
      if (!service.updatedAt) return false;
      const serviceDate = new Date(service.updatedAt).toISOString().split("T")[0];
      return serviceDate === today;
    }).length;

    const openServices = technicianServices.filter(
      (service) =>
        (service.status === "pending" || service.status === "in_progress") &&
        service.createdAt,
    );

    let serviceDuration = "0 days";

    if (openServices.length > 0) {
      const oldestOpenDate = openServices.reduce((oldest, current) => {
        if (!oldest.createdAt) return current;
        if (!current.createdAt) return oldest;

        return new Date(current.createdAt) < new Date(oldest.createdAt)
          ? current
          : oldest;
      });

      if (oldestOpenDate.createdAt) {
        const diffMs =
          new Date().getTime() - new Date(oldestOpenDate.createdAt).getTime();

        const diffDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
        serviceDuration = `${diffDays} day${diffDays > 1 ? "s" : ""}`;
      }
    }

    const displayStatus =
      technician.status === "inactive"
        ? "Inactive"
        : openServices.length > 0
          ? "Working"
          : "Active";

    return {
      ...technician,
      technicianId: this.toDisplayTechnicianId(technician.id),
      assignedJobsToday,
      serviceDuration,
      displayStatus,
    };
  }

  // =========================================================
  // UPDATE
  // =========================================================

  async update(id: string, dto: UpdateTechnicianDto, reqHeaders: Record<string, any>) {
    const [existingTechnician] = await database
      .select({
        id: users.id,
        branchId: users.branchId,
        email: users.email,
      })
      .from(users)
      .where(and(eq(users.id, id), eq(users.role, "technician")));

    if (!existingTechnician) {
      throw new NotFoundException(`Technician with id "${id}" not found`);
    }

    const currentUser = await this.ensureBranchAccess(reqHeaders, existingTechnician.branchId);

    if (
      currentUser.role === "manager" &&
      dto.branchId &&
      dto.branchId !== currentUser.branchId
    ) {
      throw new ForbiddenException("Manager cannot move technician to another branch");
    }

    const updateData: Record<string, any> = {};

    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.email !== undefined) updateData.email = dto.email;
    if (dto.phoneNumber !== undefined) updateData.phoneNumber = dto.phoneNumber;
    if (dto.branchId !== undefined) {
      updateData.branchId =
        currentUser.role === "manager" ? currentUser.branchId! : dto.branchId;
    }
    if (dto.skillCategory !== undefined) updateData.skillCategory = dto.skillCategory;
    if (dto.status !== undefined) updateData.status = dto.status;

    if (dto.email) {
      const [duplicateUser] = await database
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, dto.email));

      if (duplicateUser && duplicateUser.id !== id) {
        throw new BadRequestException("Email already exists");
      }
    }

    const [updated] = await database
      .update(users)
      .set(updateData)
      .where(and(eq(users.id, id), eq(users.role, "technician")))
      .returning();

    if (dto.password) {
      await auth.api.setUserPassword({
        headers: this.getWebHeaders(reqHeaders),
        body: {
          userId: id,
          newPassword: dto.password,
        },
      });
    }

    // 🔔 NOTIFICATIONS
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: updated.branchId,
      title: "Technician Profiles Updated",
      description: `${currentUser.role} ${currentUser.name} updated technician ${updated.name} (${this.toDisplayTechnicianId(updated.id)})`,
      type: "System",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyUserManagement",
    });

    return {
      ...updated,
      technicianId: this.toDisplayTechnicianId(updated.id),
    };
  }

  // =========================================================
  // DELETE
  // =========================================================

  async remove(id: string, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);
    const [existingTechnician] = await database
      .select({
        id: users.id,
        branchId: users.branchId,
      })
      .from(users)
      .where(and(eq(users.id, id), eq(users.role, "technician")));

    if (!existingTechnician) {
      throw new NotFoundException(`Technician with id "${id}" not found`);
    }

    await this.ensureBranchAccess(reqHeaders, existingTechnician.branchId);

    try {
      await database
        .update(services)
        .set({ technicianId: null })
        .where(eq(services.technicianId, id));

      await database
        .update(branches)
        .set({ technicianId: null })
        .where(eq(branches.technicianId, id));

      const [deleted] = await database
        .delete(users)
        .where(and(eq(users.id, id), eq(users.role, "technician")))
        .returning({ id: users.id });

      if (!deleted) {
        throw new NotFoundException(`Technician with id "${id}" not found`);
      }

      // 🔔 NOTIFICATIONS
      await this.notificationsService.notifyRoles({
        roles: ["admin", "manager"],
        branchId: existingTechnician.branchId,
        title: "Technician Account Deleted",
        description: `${currentUser.role} ${currentUser.name} deleted technician ${id} (${this.toDisplayTechnicianId(id)})`,
        type: "System",
        excludeUserId: currentUser.id,
        preferenceKey: "notifyUserManagement",
      });

      return {
        message: `Technician "${deleted.id}" deleted successfully`,
      };
    } catch (error) {
      console.error("DELETE TECHNICIAN ERROR:", error);
      throw error;
    }
  }
}