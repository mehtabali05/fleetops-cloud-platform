import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { and, desc, eq, sql } from "drizzle-orm";
import { database } from "@/configs/connection.config";
import { auth } from "@/lib/auth";
import {
  branches,
  partsInventory,
  partsRequests,
  services,
  users
} from "@/schemas/schema";
import { CreatePartRequestDto } from "./dto/create-part-request.dto";
import { UpdatePartRequestDto } from "./dto/update-part-request.dto";
import { PartRequestStatus, ReviewPartRequestDto } from "./dto/review-part-request.dto";
import { PartsInventoryService } from "@/partsinventory/partsinventory.service";
import { NotificationsService } from "@/notifications/notifications.service";

@Injectable()
export class PartRequestsService {
  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly partsInventoryService: PartsInventoryService,
  ) { }
  private getWebHeaders(reqHeaders: Record<string, any>): Headers {
    const headers = new Headers();
    Object.entries(reqHeaders || {}).forEach(([key, value]) => {
      if (value) headers.set(key, String(value));
    });
    return headers;
  }

  private async getCurrentUser(headers: Record<string, any>) {
    const session = await auth.api.getSession({
      headers: this.getWebHeaders(headers),
    });

    if (!session?.user?.id) {
      throw new UnauthorizedException("User session not found");
    }

    const [user] = await database
      .select({
        id: users.id,
        name: users.name,
        role: users.role,
        branchId: users.branchId,
      })
      .from(users)
      .where(eq(users.id, session.user.id));

    if (!user) throw new UnauthorizedException("User not found");

    return user;
  }

  private baseSelect() {
    return {
      id: partsRequests.id,
      requestedPartName: partsRequests.requestedPartName,
      quantity: partsRequests.quantity,
      notes: partsRequests.notes,
      status: partsRequests.status,
      managerNote: partsRequests.managerNote,
      createdAt: partsRequests.createdAt,
      updatedAt: partsRequests.updatedAt,

      service: {
        id: services.id,
        serviceId: sql<string>`concat('SRV-', upper(right(${services.id}, 6)))`,
      },

      partInventory: {
        id: partsInventory.id,
        name: partsInventory.name,
        partId: partsInventory.partId,
      },
    };
  }


  async create(headers: Record<string, any>, dto: CreatePartRequestDto) {
    const user = await this.getCurrentUser(headers);

    if (user.role !== "technician") {
      throw new ForbiddenException("Only technicians can create part requests");
    }

    const [service] = await database
      .select({
        id: services.id,
        technicianId: services.technicianId,
        branchId: services.branchId,
      })
      .from(services)
      .where(eq(services.id, dto.serviceId));

    if (!service) throw new NotFoundException("Service job not found");

    if (service.technicianId !== user.id) {
      throw new ForbiddenException("You can only request parts for your own jobs");
    }

    // CHANGED:
    // if technician selected part from dropdown, fetch inventory part
    let finalRequestedPartName = dto.requestedPartName?.trim() || null;
    let finalPartInventoryId: string | null = null;

    if (dto.partInventoryId) {
      const [inventoryPart] = await database
        .select({
          id: partsInventory.id,
          name: partsInventory.name,
          branchId: partsInventory.branchId,
        })
        .from(partsInventory)
        .where(eq(partsInventory.id, dto.partInventoryId));

      if (!inventoryPart) {
        throw new NotFoundException("Selected inventory part not found");
      }

      // safety: technician can only request from same service branch
      if (inventoryPart.branchId !== service.branchId) {
        throw new ForbiddenException("You can only request parts from your own branch inventory");
      }

      finalPartInventoryId = inventoryPart.id;
      finalRequestedPartName = inventoryPart.name;
    }

    if (!finalRequestedPartName) {
      throw new BadRequestException("Part name is required");
    }

    const [created] = await database
      .insert(partsRequests)
      .values({
        serviceId: dto.serviceId,
        technicianId: user.id,
        branchId: service.branchId,
        requestedPartName: finalRequestedPartName,
        quantity: dto.quantity,
        notes: dto.notes || null,

        // CHANGED:
        // save selected inventory part too so manager + job overview stay aligned
        partInventoryId: finalPartInventoryId,

        status: "requested",
      })
      .returning();

    await database
      .update(services)
      .set({
        status: "waiting_parts",
        updatedAt: new Date(),
      })
      .where(eq(services.id, dto.serviceId));

    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: service.branchId,
      title: "New Parts Request",
      description: `Technician ${user.name} requested part: ${finalRequestedPartName} for job ${this.toDisplayServiceId(dto.serviceId)}`,
      type: "Service",
      excludeUserId: user.id,
      preferenceKey: "notifyPartsUpdates",
    });

    return created;
  }

  async findMy(headers: Record<string, any>) {
    const user = await this.getCurrentUser(headers);

    return database
      .select(this.baseSelect())
      .from(partsRequests)
      .leftJoin(services, eq(partsRequests.serviceId, services.id))
      .leftJoin(partsInventory, eq(partsRequests.partInventoryId, partsInventory.id))
      .where(eq(partsRequests.technicianId, user.id))
      .orderBy(desc(partsRequests.createdAt));
  }

  async findMyOne(headers: Record<string, any>, id: string) {
    const user = await this.getCurrentUser(headers);

    const [request] = await database
      .select(this.baseSelect())
      .from(partsRequests)
      .leftJoin(services, eq(partsRequests.serviceId, services.id))
      .leftJoin(partsInventory, eq(partsRequests.partInventoryId, partsInventory.id))
      .where(and(eq(partsRequests.id, id), eq(partsRequests.technicianId, user.id)));

    if (!request) throw new NotFoundException("Part request not found");

    return request;
  }

  async updateMy(headers: Record<string, any>, id: string, dto: UpdatePartRequestDto) {
    const user = await this.getCurrentUser(headers);

    const [existing] = await database
      .select()
      .from(partsRequests)
      .where(and(eq(partsRequests.id, id), eq(partsRequests.technicianId, user.id)));

    if (!existing) throw new NotFoundException("Part request not found");

    if (existing.status !== "requested") {
      throw new BadRequestException("Only requested items can be edited");
    }

    // CHANGED:
    // if technician re-selects from dropdown, sync both partInventoryId + requestedPartName
    let nextRequestedPartName = dto.requestedPartName ?? existing.requestedPartName;
    let nextPartInventoryId = dto.partInventoryId ?? existing.partInventoryId;

    if (dto.partInventoryId) {
      const [inventoryPart] = await database
        .select({
          id: partsInventory.id,
          name: partsInventory.name,
          branchId: partsInventory.branchId,
        })
        .from(partsInventory)
        .where(eq(partsInventory.id, dto.partInventoryId));

      if (!inventoryPart) {
        throw new NotFoundException("Selected inventory part not found");
      }

      if (inventoryPart.branchId !== existing.branchId) {
        throw new ForbiddenException("You can only request parts from your own branch inventory");
      }

      nextRequestedPartName = inventoryPart.name;
      nextPartInventoryId = inventoryPart.id;
    }

    const [updated] = await database
      .update(partsRequests)
      .set({
        requestedPartName: nextRequestedPartName,
        partInventoryId: nextPartInventoryId,
        quantity: dto.quantity ?? existing.quantity,
        notes: dto.notes ?? existing.notes,
        updatedAt: new Date(),
      })
      .where(eq(partsRequests.id, id))
      .returning();

    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: existing.branchId,
      title: "Parts Request Updated",
      description: `Technician ${user.name} updated part request for ${updated.requestedPartName}`,
      type: "Service",
      excludeUserId: user.id,
      preferenceKey: "notifyPartsUpdates",
    });

    return updated;
  }

  async deleteMy(headers: Record<string, any>, id: string) {
    const user = await this.getCurrentUser(headers);

    const [existing] = await database
      .select()
      .from(partsRequests)
      .where(and(eq(partsRequests.id, id), eq(partsRequests.technicianId, user.id)));

    if (!existing) throw new NotFoundException("Part request not found");

    // if (existing.status !== "requested") {
    //   throw new BadRequestException("Only requested items can be deleted");
    // }

    await database.delete(partsRequests).where(eq(partsRequests.id, id));

    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: existing.branchId,
      title: "Parts Request Deleted",
      description: `Technician ${user.name} deleted part request for ${existing.requestedPartName}`,
      type: "Service",
      excludeUserId: user.id,
      preferenceKey: "notifyPartsUpdates",
    });

    return { message: "Part request deleted successfully" };
  }

  async findManager(headers: Record<string, any>) {
    const user = await this.getCurrentUser(headers);

    // Only manager can access
    if (user.role !== "manager") {
      throw new ForbiddenException("Only managers can view part requests");
    }

    // Manager must belong to a branch
    if (!user.branchId) {
      throw new ForbiddenException("Manager is not assigned to any branch");
    }

    return database
      .select({
        ...this.baseSelect(),
        technician: {
          id: users.id,
          name: users.name,
        },
        branch: {
          id: branches.id,
          name: branches.name,
        },
      })
      .from(partsRequests)
      .leftJoin(services, eq(partsRequests.serviceId, services.id))
      .leftJoin(partsInventory, eq(partsRequests.partInventoryId, partsInventory.id))
      .leftJoin(users, eq(partsRequests.technicianId, users.id))
      .leftJoin(branches, eq(partsRequests.branchId, branches.id))
      .where(eq(partsRequests.branchId, user.branchId)) // only same branch requests
      .orderBy(desc(partsRequests.createdAt));
  }

  async review(headers: Record<string, any>, id: string, dto: ReviewPartRequestDto) {
    const user = await this.getCurrentUser(headers);

    if (user.role !== "manager" && user.role !== "admin") {
      throw new ForbiddenException("Only managers or admins can review part requests");
    }

    if (user.role === "manager" && !user.branchId) {
      throw new ForbiddenException("Manager is not assigned to any branch");
    }

    const [existing] = await database
      .select()
      .from(partsRequests)
      .where(eq(partsRequests.id, id));

    if (!existing) {
      throw new NotFoundException("Part request not found");
    }

    if (user.role === "manager" && existing.branchId !== user.branchId) {
      throw new ForbiddenException("You can only review requests from your own branch");
    }

    const targetPartId = dto.partInventoryId || existing.partInventoryId;

    const isEnteringApproved =
      [PartRequestStatus.APPROVED, PartRequestStatus.READY_FOR_PICKUP].includes(dto.status) &&
      ![PartRequestStatus.APPROVED, PartRequestStatus.READY_FOR_PICKUP].includes(existing.status as any);

    const isExitingApproved =
      ![PartRequestStatus.APPROVED, PartRequestStatus.READY_FOR_PICKUP].includes(dto.status) &&
      [PartRequestStatus.APPROVED, PartRequestStatus.READY_FOR_PICKUP].includes(existing.status as any);

    // 1. STOCK ADJUSTMENT
    if (isEnteringApproved) {
      if (!targetPartId) {
        throw new BadRequestException("Inventory part must be selected for approval");
      }

      // Safety: check if inventory part belongs to same branch
      const [inventoryPart] = await database
        .select({ branchId: partsInventory.branchId })
        .from(partsInventory)
        .where(eq(partsInventory.id, targetPartId));

      if (!inventoryPart) {
        throw new NotFoundException("Inventory part not found");
      }

      if (inventoryPart.branchId !== existing.branchId) {
        throw new ForbiddenException("Inventory part must belong to the same branch as the request");
      }

      await database.update(partsInventory)
        .set({
          quantity: sql`CASE WHEN ${partsInventory.quantity} - ${existing.quantity} < 0 THEN 0 ELSE ${partsInventory.quantity} - ${existing.quantity} END`,
          updatedAt: new Date(),
        })
        .where(eq(partsInventory.id, targetPartId));

      // Trigger low/out of stock check
      await this.partsInventoryService.checkLowStockAndNotify(targetPartId);
    } else if (isExitingApproved) {
      const revertPartId = existing.partInventoryId;
      if (revertPartId) {
        await database.update(partsInventory)
          .set({
            quantity: sql`${partsInventory.quantity} + ${existing.quantity}`,
            updatedAt: new Date(),
          })
          .where(eq(partsInventory.id, revertPartId));
      }
    }

    const [updated] = await database
      .update(partsRequests)
      .set({
        status: dto.status,
        managerNote: dto.managerNote || null,
        partInventoryId: targetPartId || null,
        updatedAt: new Date(),
      })
      .where(eq(partsRequests.id, id))
      .returning();

    // 🔔 NOTIFICATIONS
    // 1. Notify Technician
    await this.notificationsService.createNotification({
      userId: updated.technicianId!,
      title: "Parts Request Updated",
      description: `Your request for ${updated.requestedPartName} has been ${updated.status} by the manager.`,
      type: "Service",
      sendEmail: true,
      preferenceKey: "notifyPartsUpdates",
    });

    // 2. Notify Admin
    await this.notificationsService.notifyRoles({
      roles: ["admin"],
      title: "Parts Request Reviewed",
      description: `Manager ${user.name} marked part request for ${updated.requestedPartName} as ${updated.status}`,
      type: "Service",
      excludeUserId: user.id,
      preferenceKey: "notifyPartsUpdates",
    });

    return updated;
  }


  async createReplacement(headers: Record<string, any>, dto: any) {
    const user = await this.getCurrentUser(headers);

    // 1. Notify Internal Staff (Admin & Branch Manager)
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: user.branchId,
      title: "New Parts Replacement Request",
      description: `Customer ${user.name} requested a replacement for part: ${dto.partName}.`,
      type: "Service",
      preferenceKey: "notifyPartReplacementRequest",
    });

    return { message: "Replacement request submitted successfully" };
  }

  private toDisplayServiceId(id: string) {
    return `SRV-${id.slice(-6).toUpperCase()}`;
  }
}