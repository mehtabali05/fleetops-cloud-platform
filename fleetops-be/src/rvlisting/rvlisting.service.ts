import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  UnauthorizedException,
} from "@nestjs/common";
import { eq, and, or, ilike, sql } from "drizzle-orm";
import { database } from "@/configs/connection.config";
import { rvListings, branches, users } from "@/schemas/schema";
import { CreateRvListingDto, RVStatus } from "./dto/create-rvlisting.dto";
import { UpdateRvListingDto } from "./dto/update-rvlisting.dto";
import { auth } from "@/lib/auth";
import { NotificationsService } from "@/notifications/notifications.service";
import { UploadService } from "@/upload/upload.service";

@Injectable()
export class RvListingService {
  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly uploadService: UploadService,
  ) { }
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

    // Admin can access everything
    if (currentUser.role === "admin") return currentUser;

    // Manager can only access own branch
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

  private toDisplayRvListingId(id: string) {
    return `RV-${id.slice(-6).toUpperCase()}`;
  }

  private extractPublicId(url: string) {
    try {
      const parts = url.split("/");
      const filename = parts[parts.length - 1];
      const publicIdWithoutExtension = filename.split(".")[0];
      // The folder name should match what's used in the controller (rv-rental)
      return `rv-rental/${publicIdWithoutExtension}`;
    } catch (error) {
      return null;
    }
  }

  // =========================================================
  // CREATE
  // =========================================================

  async create(dto: CreateRvListingDto, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    // Manager cannot create RV listing for another branch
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
      throw new ForbiddenException("Manager cannot create RV listing for another branch");
    }

    const [rvListing] = await database
      .insert(rvListings)
      .values({
        ...dto,
        branchId: effectiveBranchId, // force manager own branch
      })
      .returning();

    // 🔔 NOTIFICATIONS
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: effectiveBranchId,
      title: "New RV Listed",
      description: `${currentUser.role} ${currentUser.name} added a new RV: ${rvListing.name} (${this.toDisplayRvListingId(rvListing.id)})`,
      type: "System",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyGeneralUpdates",
    });

    return {
      message: "RV Listing created successfully",
      ...rvListing,
      rvListingId: this.toDisplayRvListingId(rvListing.id),
    };
  }

  // =========================================================
  // GET ALL
  // =========================================================

  async findAll(reqHeaders: Record<string, any>, query?: { search?: string; status?: string; category?: string; branchId?: string }) {
    const currentUser = await this.getCurrentUser(reqHeaders);
    const conditions: any[] = [];

    // Role-based branch restriction (Managers only see their branch)
    if (currentUser.role === "manager") {
      conditions.push(eq(rvListings.branchId, currentUser.branchId!));
    } else if (query?.branchId && query.branchId !== "all") {
      conditions.push(eq(rvListings.branchId, query.branchId));
    }

    // Status filter
    if (query?.status && query.status !== "all") {
      conditions.push(eq(rvListings.status, query.status as any));
    }

    // Category filter
    if (query?.category && query.category !== "all") {
      conditions.push(eq(rvListings.category, query.category as any));
    }

    // Search functionality (Case-Insensitive)
    if (query?.search) {
      const searchPattern = `%${query.search}%`;
      conditions.push(
        or(
          ilike(sql`coalesce(${rvListings.name}, '')`, searchPattern),
          ilike(sql`coalesce(${rvListings.category}, '')`, searchPattern),
          ilike(sql`coalesce(${rvListings.status}, '')`, searchPattern)
        )
      );
    }

    const rows = await database
      .select({
        id: rvListings.id,
        branchId: rvListings.branchId,
        name: rvListings.name,
        branch: branches.name,
        rvModel: rvListings.name,
        category: rvListings.category,
        status: rvListings.status,
        year: rvListings.year,
        length: rvListings.length,
        sleeps: rvListings.sleeps,
        listedDate: rvListings.listedDate,
        saleDate: rvListings.saleDate,
        price: rvListings.price,
        imageUrl: rvListings.imageUrl,
      })
      .from(rvListings)
      .leftJoin(branches, eq(rvListings.branchId, branches.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    return rows.map((r) => ({
      ...r,
      rvListingId: this.toDisplayRvListingId(r.id),
    }));
  }

  // =========================================================
  // GET ONE
  // =========================================================

  async findOne(id: string, reqHeaders: Record<string, any>) {
    const [rvListing] = await database
      .select({
        id: rvListings.id,
        branchId: rvListings.branchId,
        name: rvListings.name,
        category: rvListings.category,
        status: rvListings.status,
        price: rvListings.price,
        year: rvListings.year,
        length: rvListings.length,
        sleeps: rvListings.sleeps,
        transmission: rvListings.transmission,
        fuelType: rvListings.fuelType,
        imageUrl: rvListings.imageUrl,
        listedDate: rvListings.listedDate,
        saleDate: rvListings.saleDate,
      })
      .from(rvListings)
      .where(eq(rvListings.id, id));

    if (!rvListing) {
      throw new NotFoundException(`RV Listing with id ${id} not found`);
    }

    await this.ensureBranchAccess(reqHeaders, rvListing.branchId);

    return {
      ...rvListing,
      rvListingId: this.toDisplayRvListingId(rvListing.id),
    };
  }

  // =========================================================
  // UPDATE
  // =========================================================

  async update(id: string, dto: UpdateRvListingDto, reqHeaders: Record<string, any>) {
    const [existing] = await database
      .select({
        id: rvListings.id,
        branchId: rvListings.branchId,
        imageUrl: rvListings.imageUrl,
      })
      .from(rvListings)
      .where(eq(rvListings.id, id));

    if (!existing) {
      throw new NotFoundException("Listing not found");
    }

    const currentUser = await this.ensureBranchAccess(reqHeaders, existing.branchId);

    // Manager cannot move RV listing to another branch
    if (
      currentUser.role === "manager" &&
      dto.branchId &&
      dto.branchId !== currentUser.branchId
    ) {
      throw new ForbiddenException("Manager cannot move RV listing to another branch");
    }

    const updateData: UpdateRvListingDto = {
      ...dto,
      ...(currentUser.role === "manager" ? { branchId: currentUser.branchId! } : {}),
    };

    if (dto.status === RVStatus.SOLD && !dto.saleDate) {
      updateData.saleDate = new Date().toISOString().split("T")[0];
    }

    // 🗑️ DELETE OLD IMAGE IF REPLACED
    if (dto.imageUrl && existing.imageUrl && dto.imageUrl !== existing.imageUrl) {
      const oldPublicId = this.extractPublicId(existing.imageUrl);
      if (oldPublicId) {
        await this.uploadService.deleteFile(oldPublicId).catch((err) =>
          console.error("Cloudinary Cleanup Failed:", err)
        );
      }
    }

    const [updated] = await database
      .update(rvListings)
      .set(updateData)
      .where(eq(rvListings.id, id))
      .returning();

    if (!updated) throw new NotFoundException("Listing not found");

    // 🔔 NOTIFICATIONS
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: updated.branchId,
      title: "RV Listing Updated",
      description: `${currentUser.role} ${currentUser.name} updated RV: ${updated.name} (${this.toDisplayRvListingId(updated.id)})`,
      type: "System",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyGeneralUpdates",
    });

    return {
      message: "RV Listing updated successfully",
      ...updated,
      rvListingId: this.toDisplayRvListingId(updated.id),
    };
  }

  // =========================================================
  // DELETE
  // =========================================================

  async remove(id: string, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);
    const [existing] = await database
      .select({
        id: rvListings.id,
        branchId: rvListings.branchId,
        name: rvListings.name,
        imageUrl: rvListings.imageUrl,
      })
      .from(rvListings)
      .where(eq(rvListings.id, id));

    if (!existing) {
      throw new NotFoundException(`RV Listing with id ${id} not found`);
    }

    await this.ensureBranchAccess(reqHeaders, existing.branchId);

    // 🗑️ DELETE FROM CLOUDINARY IF EXISTS
    if (existing.imageUrl) {
      const publicId = this.extractPublicId(existing.imageUrl);
      if (publicId) {
        await this.uploadService.deleteFile(publicId).catch((err) =>
          console.error("Cloudinary Cleanup Failed:", err)
        );
      }
    }

    const [deleted] = await database
      .delete(rvListings)
      .where(eq(rvListings.id, id))
      .returning();

    // 🔔 NOTIFICATIONS
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: existing.branchId,
      title: "RV Listing Deleted",
      description: `${currentUser.role} ${currentUser.name} deleted RV: ${deleted.name} (${this.toDisplayRvListingId(id)})`,
      type: "System",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyGeneralUpdates",
    });

    return { message: "RV Listing deleted successfully", deleted };
  }
} 