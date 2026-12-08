import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  UnauthorizedException,
} from "@nestjs/common";
import { eq, and, or, ilike, sql } from "drizzle-orm";
import { database } from "@/configs/connection.config";
import { partsInventory, branches, users, partsRequests } from "@/schemas/schema";
import { CreatePartsInventoryDto } from "./dto/create-partsinventory.dto";
import { UpdatePartsInventoryDto } from "./dto/update-partsinventory.dto";
import { auth } from "@/lib/auth";
import { NotificationsService } from "@/notifications/notifications.service";
import { UploadService } from "@/upload/upload.service";

@Injectable()
export class PartsInventoryService {
  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly uploadService: UploadService,
  ) { }
  // HELPERS
  private getWebHeaders(reqHeaders: Record<string, any>): Headers {
    const headers = new Headers();

    Object.entries(reqHeaders || {}).forEach(([key, value]) => {
      if (value) headers.set(key, String(value));
    });

    return headers;
  }

  private extractPublicId(url: string): string | null {
    try {
      const parts = url.split("/");
      const filename = parts[parts.length - 1];
      const publicIdWithoutExtension = filename.split(".")[0];
      return `rv-rental/${publicIdWithoutExtension}`;
    } catch (error) {
      console.error("Failed to extract publicId from URL:", url, error);
      return null;
    }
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

    if (["manager", "customer", "technician"].includes(currentUser.role!)) {
      if (!currentUser.branchId) {
        throw new ForbiddenException("Branch is not assigned");
      }

      if (resourceBranchId !== currentUser.branchId) {
        throw new ForbiddenException("You can only access your own branch data");
      }

      return currentUser;
    }

    throw new ForbiddenException("Access denied");
  }

  // CREATE
  async create(dto: CreatePartsInventoryDto, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    const effectiveBranchId =
      currentUser.role === "manager" ? currentUser.branchId : dto.branchId;

    if (!effectiveBranchId) {
      throw new ForbiddenException("Branch is required");
    }

    if (
      currentUser.role === "manager" &&
      dto.branchId &&
      dto.branchId !== currentUser.branchId
    ) {
      throw new ForbiddenException("Manager cannot create part for another branch");
    }

    let generatedSku = dto.partId;

    if (!generatedSku) {
      const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
      const categoryPrefix = dto.category?.substring(0, 3).toUpperCase() || "GEN";
      generatedSku = `SKU-${categoryPrefix}-${randomStr}`;
    }

    const [existing] = await database
      .select()
      .from(partsInventory)
      .where(eq(partsInventory.partId, generatedSku));

    if (existing) throw new ConflictException("SKU already exists");

    const [part] = await database
      .insert(partsInventory)
      .values({
        name: dto.name,
        partId: generatedSku,
        category: dto.category as any,
        branchId: effectiveBranchId, // force manager own branch
        status: (dto.status || "in stock") as any,
        quantity: dto.quantity || 0,
        reorder: dto.reorder || 0,
        costPrice: dto.costPrice!,
        salePrice: dto.salePrice!,
        imageUrl: dto.imageUrl || null,
        description: dto.description || null,
      })
      .returning();

    // 🔔 NOTIFICATIONS
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: effectiveBranchId,
      title: "New Part Added",
      description: `${currentUser.role} ${currentUser.name} added a new part: ${part.name} to branch ${effectiveBranchId}`,
      type: "System",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyPartsUpdates", // Corrected preference key
    });

    // 2. Low Stock Check immediately (if reorder > quantity)
    if (part.quantity <= (part.reorder || 0)) {
      await this.checkLowStockAndNotify(part.id);
    }

    return part;
  }

  // GET ALL
  async findAll(reqHeaders: Record<string, any>, query?: { search?: string; branchId?: string; category?: string; status?: string }) {
    const currentUser = await this.getCurrentUser(reqHeaders);
    const conditions: any[] = [];

    // Role-based branch restriction
    if (currentUser.role === "manager") {
      conditions.push(eq(partsInventory.branchId, currentUser.branchId!));
    } else if (query?.branchId && query.branchId !== "all") {
      conditions.push(eq(partsInventory.branchId, query.branchId));
    }

    // Category filter
    if (query?.category && query.category !== "all") {
      conditions.push(eq(partsInventory.category, query.category as any));
    }

    // Status filter
    if (query?.status && query.status !== "all") {
      const statusMap: Record<string, string> = {
        "in stock": "in stock",
        "low stock": "low stock",
        "out of stock": "out of stock"
      };
      const dbStatus = statusMap[query.status.toLowerCase()];
      if (dbStatus) {
        conditions.push(eq(partsInventory.status, dbStatus as any));
      }
    }

    // Search functionality (Case-Insensitive)
    if (query?.search) {
      const searchPattern = `%${query.search}%`;
      conditions.push(
        or(
          ilike(sql`coalesce(${partsInventory.name}, '')`, searchPattern),
          ilike(sql`coalesce(${partsInventory.category}, '')`, searchPattern)
        )
      );
    }

    const rows = await database
      .select({
        id: partsInventory.id,
        name: partsInventory.name,
        category: partsInventory.category,
        status: partsInventory.status,
        partId: partsInventory.partId,
        quantity: partsInventory.quantity,
        reorder: partsInventory.reorder,
        costPrice: partsInventory.costPrice,
        salePrice: partsInventory.salePrice,
        imageUrl: partsInventory.imageUrl,
        description: partsInventory.description,
        branchId: partsInventory.branchId,
        branch: branches.name,
        createdAt: partsInventory.createdAt,
        updatedAt: partsInventory.updatedAt,
        totalSold: sql<number>`COALESCE(SUM(CASE WHEN ${partsRequests.status} = 'approved' THEN ${partsRequests.quantity} ELSE 0 END), 0)`.mapWith(Number),
        revenue: sql<number>`COALESCE(SUM(CASE WHEN ${partsRequests.status} = 'approved' THEN ${partsRequests.quantity} * ${partsInventory.salePrice} ELSE 0 END), 0)`.mapWith(Number),
      })
      .from(partsInventory)
      .leftJoin(branches, eq(partsInventory.branchId, branches.id))
      .leftJoin(partsRequests, eq(partsInventory.id, partsRequests.partInventoryId))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .groupBy(partsInventory.id, branches.name);

    return rows;
  }

  // GET OVERVIEW STATS
  async getOverviewStats(reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);
    const conditions: any[] = [];

    if (currentUser.role === "manager") {
      conditions.push(eq(partsInventory.branchId, currentUser.branchId!));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const allParts = await database
      .select({
        status: partsInventory.status,
        quantity: partsInventory.quantity,
        salePrice: partsInventory.salePrice,
        reorder: partsInventory.reorder,
      })
      .from(partsInventory)
      .where(whereClause);

    const stats = {
      totalParts: allParts.length,
      lowStock: allParts.filter(p => p.status === "low stock" || p.quantity <= (p.reorder || 0) && p.quantity > 0).length,
      outOfStock: allParts.filter(p => p.status === "out of stock" || p.quantity === 0).length,
      totalRevenue: allParts.reduce((acc, p) => acc + (Number(p.salePrice) * p.quantity), 0),
    };

    return [
      {
        label: "Total Parts",
        value: stats.totalParts.toString(),
        icon: "Package",
        iconBg: "bg-cyan-400",
      },
      {
        label: "Low Stock",
        value: stats.lowStock.toString(),
        icon: "AlertTriangle",
        iconBg: "bg-orange-400",
      },
      {
        label: "Out of Stock",
        value: stats.outOfStock.toString(),
        icon: "ShoppingBag",
        iconBg: "bg-cyan-400",
      },
      {
        label: "Total Value",
        value: `$${stats.totalRevenue.toLocaleString()}`,
        icon: "DollarSign",
        iconBg: "bg-orange-400",
      },
    ];
  }

  // GET ONE
  async findOne(id: string, reqHeaders: Record<string, any>) {
    const [part] = await database
      .select({
        id: partsInventory.id,
        name: partsInventory.name,
        partId: partsInventory.partId,
        category: partsInventory.category,
        status: partsInventory.status,
        branchId: partsInventory.branchId,
        quantity: partsInventory.quantity,
        reorder: partsInventory.reorder,
        costPrice: partsInventory.costPrice,
        salePrice: partsInventory.salePrice,
        imageUrl: partsInventory.imageUrl,
        description: partsInventory.description,
        branch: branches.name,
        createdAt: partsInventory.createdAt,
        updatedAt: partsInventory.updatedAt,
        totalSold: sql<number>`COALESCE(SUM(CASE WHEN ${partsRequests.status} = 'approved' THEN ${partsRequests.quantity} ELSE 0 END), 0)`.mapWith(Number),
        revenue: sql<number>`COALESCE(SUM(CASE WHEN ${partsRequests.status} = 'approved' THEN ${partsRequests.quantity} * ${partsInventory.salePrice} ELSE 0 END), 0)`.mapWith(Number),
      })
      .from(partsInventory)
      .leftJoin(branches, eq(partsInventory.branchId, branches.id))
      .leftJoin(partsRequests, eq(partsInventory.id, partsRequests.partInventoryId))
      .where(eq(partsInventory.id, id))
      .groupBy(partsInventory.id, branches.name);

    if (!part) {
      throw new NotFoundException(`Part with id "${id}" not found`);
    }

    await this.ensureBranchAccess(reqHeaders, part.branchId);

    return part;
  }

  // UPDATE
  async update(id: string, dto: UpdatePartsInventoryDto, reqHeaders: Record<string, any>) {
    const [existing] = await database
      .select({
        id: partsInventory.id,
        branchId: partsInventory.branchId,
        imageUrl: partsInventory.imageUrl,
      })
      .from(partsInventory)
      .where(eq(partsInventory.id, id));

    if (!existing) {
      throw new NotFoundException(`Part with id "${id}" not found`);
    }

    const currentUser = await this.ensureBranchAccess(reqHeaders, existing.branchId);

    if (
      currentUser.role === "manager" &&
      dto.branchId &&
      dto.branchId !== currentUser.branchId
    ) {
      throw new ForbiddenException("Manager cannot move part to another branch");
    }

    const { name, category, status, quantity, reorder, costPrice, salePrice, imageUrl, branchId, description } = dto;

    // 🗑️ Cloudinary Cleanup - Delete old image if a new one is provided
    if (dto.imageUrl && existing.imageUrl && dto.imageUrl !== existing.imageUrl) {
      const publicId = this.extractPublicId(existing.imageUrl);
      if (publicId) {
        await this.uploadService.deleteFile(publicId).catch(err =>
          console.error("Failed to delete old image from Cloudinary:", err)
        );
      }
    }

    const [updated] = await database
      .update(partsInventory)
      .set({
        name,
        category,
        status,
        quantity,
        reorder,
        costPrice,
        salePrice,
        imageUrl,
        description,
        branchId: currentUser.role === "manager" ? currentUser.branchId! : branchId,
      })
      .where(eq(partsInventory.id, id))
      .returning();

    if (!updated) {
      throw new NotFoundException("Part not found");
    }

    // 🔔 NOTIFICATIONS
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: updated.branchId,
      title: "Part Updated",
      description: `${currentUser.role} ${currentUser.name} updated part: ${updated.name}`,
      type: "System",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyPartsUpdates",
    });

    // 2. Low stock check
    if (updated.quantity <= (updated.reorder || 0)) {
      await this.checkLowStockAndNotify(updated.id);
    }

    return {
      message: "Part updated successfully",
      ...updated,
    };
  }

  // Helper for Low Stock
  async checkLowStockAndNotify(partId: string) {
    const [part] = await database.select().from(partsInventory).where(eq(partsInventory.id, partId));
    if (!part) return;

    if (part.quantity <= (part.reorder || 0)) {
      const isOutOfStock = part.quantity <= 0;
      await this.notificationsService.notifyRoles({
        roles: ["admin", "manager"],
        branchId: part.branchId,
        title: isOutOfStock ? "Out of stock warning" : "Low stock warning",
        description: `Part ${part.name} is ${isOutOfStock ? "out of stock" : "low on stock"} (${part.quantity} left). Threshold: ${part.reorder}.`,
        type: "System",
        preferenceKey: "notifyLowStock",
      });
    }
  }

  // DELETE
  async remove(id: string, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);
    const [existing] = await database
      .select({
        id: partsInventory.id,
        branchId: partsInventory.branchId,
        name: partsInventory.name,
        imageUrl: partsInventory.imageUrl,
      })
      .from(partsInventory)
      .where(eq(partsInventory.id, id));

    if (!existing) {
      throw new NotFoundException(`Part with id "${id}" not found`);
    }

    await this.ensureBranchAccess(reqHeaders, existing.branchId);

    // 🗑️ DELETE FROM CLOUDINARY IF EXISTS
    if (existing.imageUrl) {
      const publicId = this.extractPublicId(existing.imageUrl);
      if (publicId) {
        await this.uploadService.deleteFile(publicId).catch(err =>
          console.error("Failed to delete image from Cloudinary during part removal:", err)
        );
      }
    }

    // 🔔 NOTIFICATIONS
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: existing.branchId,
      title: "Part Deleted",
      description: `Part ${existing.name} was deleted from inventory.`,
      type: "System",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyPartsUpdates",
    });

    await database.delete(partsInventory).where(eq(partsInventory.id, id));

    return { message: "Part deleted successfully" };
  }
}