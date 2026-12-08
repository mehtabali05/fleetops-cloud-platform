import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  UnauthorizedException,
} from "@nestjs/common";
import { and, count, desc, eq, gte, inArray, sql, or, ilike } from "drizzle-orm";
import { database } from "@/configs/connection.config";
import {
  services,
  rvListings,
  branches,
  users,
  partsRequests,
  technicianShifts,
  technicianShiftEvents,
  rentals,
  customers,
  invoices,
  // userSettings,
} from "@/schemas/schema";
import { CreateServiceDto, ServiceStatus } from "./dto/create-service.dto";
import { UpdateServiceDto } from "./dto/update-service.dto";
import { auth } from "@/lib/auth";
import { InvoicesService } from "@/invoices/invoices.service";
import { NotificationsService } from "@/notifications/notifications.service";

@Injectable()
export class ServicesService {

  constructor(
    private readonly invoiceService: InvoicesService,
    private readonly notificationsService: NotificationsService,
  ) { }
  // HELPER FUNCTIONS
  private toDisplayServiceId(id: string) {
    return `SRV-${id.slice(-6).toUpperCase()}`;
  }

  private formatEstimatedHours(value: string | number | null) {
    if (!value) return "N/A";
    return `${value} hrs`;
  }

  // ✅ NEW: calculate estimated completion date
  private calculateEstimatedCompletion(
    createdAt: Date | string | null | undefined,
    estimatedHours: string | number | null | undefined,
  ) {
    if (!createdAt || !estimatedHours) return createdAt;

    const hours = Number(estimatedHours);

    if (isNaN(hours)) return createdAt;

    const date = new Date(createdAt);

    // ✅ CORE FIX: add hours
    date.setHours(date.getHours() + hours);

    return date;
  }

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

  private async getUserIdFromHeaders(reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);
    return currentUser.id;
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

  private baseSelect() {
    return {
      id: services.id,
      branchId: services.branchId, // added for security checks + modal mapping
      serviceId: sql<string>`concat('SRV-', upper(right(${services.id}, 6)))`,
      jobDescription: services.jobDescription,
      status: services.status,
      priority: services.priority,
      estimatedHours: services.estimatedHours,
      cost: services.cost,
      createdAt: services.createdAt,
      updatedAt: services.updatedAt,

      technician: {
        id: users.id,
        name: users.name,
      },

      branch: {
        id: branches.id,
        name: branches.name,
      },

      rvListing: {
        id: rvListings.id,
        name: rvListings.name,
        year: rvListings.year,
        category: rvListings.category,
        status: rvListings.status,
      },
    };
  }

  private getCustomerServiceProgress(status: ServiceStatus | string | null | undefined) {
    switch (status) {
      case "pending":
        return 10;
      case "assigned":
        return 30;
      case "in_progress":
        return 65;
      case "waiting_parts":
        return 80;
      case "completed":
        return 100;
      case "cancelled":
        return 0;
      default:
        return 0;
    }
  }

  private formatServiceStatusForCustomer(status: ServiceStatus | string | null | undefined) {
    switch (status) {
      case "pending":
        return "Pending";
      case "assigned":
        return "Assigned";
      case "in_progress":
        return "In Progress";
      case "waiting_parts":
        return "Waiting Parts";
      case "completed":
        return "Completed";
      case "cancelled":
        return "Cancelled";
      default:
        return "Pending";
    }
  }



  // CREATE
  async create(dto: CreateServiceDto, reqHeaders: Record<string, any>) {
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
      throw new ForbiddenException("Manager cannot create service for another branch");
    }

    // If RV is selected, ensure it belongs to same branch
    if (dto.rvListingId) {
      const [rv] = await database
        .select({
          id: rvListings.id,
          branchId: rvListings.branchId,
        })
        .from(rvListings)
        .where(eq(rvListings.id, dto.rvListingId));

      if (!rv) {
        throw new NotFoundException("RV listing not found");
      }

      if (rv.branchId !== effectiveBranchId) {
        throw new ForbiddenException("Selected RV does not belong to your branch");
      }
    }

    // If technician is selected, ensure technician belongs to same branch
    if (dto.technicianId) {
      const [technician] = await database
        .select({
          id: users.id,
          role: users.role,
          branchId: users.branchId,
        })
        .from(users)
        .where(eq(users.id, dto.technicianId));

      if (!technician || technician.role !== "technician") {
        throw new NotFoundException("Technician not found");
      }

      if (technician.branchId !== effectiveBranchId) {
        throw new ForbiddenException("Selected technician does not belong to your branch");
      }
    }

    // validate rental if provided
    if (dto.rentalId) {
      const [rental] = await database
        .select({
          id: rentals.id,
          branchId: rentals.branchId,
          rvListingId: rentals.rvListingId,
          customerId: rentals.customerId,
        })
        .from(rentals)
        .where(eq(rentals.id, dto.rentalId));

      if (!rental) {
        throw new NotFoundException("Rental not found");
      }

      if (rental.branchId !== effectiveBranchId) {
        throw new ForbiddenException("Selected rental does not belong to this branch");
      }

      if (dto.rvListingId && rental.rvListingId !== dto.rvListingId) {
        throw new ForbiddenException("Selected RV does not match the rental RV");
      }
    }

    const [service] = await database
      .insert(services)
      .values({
        ...dto,
        cost: dto.cost ?? "0",
        branchId: effectiveBranchId, // force manager own branch
        status: dto.status ?? ServiceStatus.PENDING,
      })
      .returning();

    // ✅ CREATE INVOICE FOR SERVICE
    let customerId: string | null = null;

    if (service.rentalId) {
      const [rental] = await database
        .select({ customerId: rentals.customerId })
        .from(rentals)
        .where(eq(rentals.id, service.rentalId));

      customerId = rental?.customerId ?? null;
    }

    // attach it
    (service as any).customerId = customerId;

    await this.invoiceService.createServiceInvoice({
      ...service,
      customerId,
    });

    // 🔔 NOTIFICATIONS
    // 1. Notify Internal Staff (Admin & Manager)
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: effectiveBranchId,
      title: "New Service Created",
      description: `${currentUser.role} ${currentUser.name} created service ${this.toDisplayServiceId(service.id)} for branch ${effectiveBranchId}`,
      type: "Service",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyGeneralUpdates",
    });

    // 2. Notify Technician if assigned
    if (dto.technicianId) {
      await this.notificationsService.createNotification({
        userId: dto.technicianId,
        title: "New Job Assigned",
        description: `A new service job ${this.toDisplayServiceId(service.id)} has been assigned to you.`,
        type: "Service",
        sendEmail: true,
        preferenceKey: "notifyJobAssigned",
      });
    }

    // 3. Notify Customer
    if (customerId) {
      await this.notificationsService.notifyCustomer(customerId, {
        title: "Service Request Received",
        description: `Your service request ${this.toDisplayServiceId(service.id)} has been created and is being processed.`,
        type: "Service",
        preferenceKey: "notifyServices",
      });
    }

    return {
      message: "Service job created successfully",
      ...service,
      serviceId: this.toDisplayServiceId(service.id),
    };
  }

  // FIND ALL
  async findAll(reqHeaders: Record<string, any>, query?: { search?: string; status?: string; branchId?: string }) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    const conditions: any[] = [];

    // Role-based access
    if (currentUser.role === "manager") {
      conditions.push(eq(services.branchId, currentUser.branchId!));
    } else if (query?.branchId && query.branchId !== "all") {
      conditions.push(eq(services.branchId, query.branchId));
    }

    // Status filter
    if (query?.status && query.status !== "all") {
      conditions.push(eq(services.status, query.status as ServiceStatus));
    }

    // Search functionality (Case-Insensitive)
    if (query?.search) {
      const searchPattern = `%${query.search}%`;
      conditions.push(
        or(
          ilike(sql`coalesce(${rvListings.name}, '')`, searchPattern),
          ilike(sql`coalesce(${users.name}, '')`, searchPattern), // technician name
          ilike(sql`coalesce(${branches.name}, '')`, searchPattern),
          ilike(sql`concat('SRV-', upper(right(${services.id}, 6)))`, searchPattern)
        )
      );
    }

    const rows = await database
      .select(this.baseSelect())
      .from(services)
      .leftJoin(branches, eq(services.branchId, branches.id))
      .leftJoin(rvListings, eq(services.rvListingId, rvListings.id))
      .leftJoin(users, eq(services.technicianId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(services.createdAt));

    return this.attachPartsRequests(rows);
  }

  // FIND ONE
  async findOne(id: string, reqHeaders: Record<string, any>) {
    const [service] = await database
      .select(this.baseSelect())
      .from(services)
      .leftJoin(branches, eq(services.branchId, branches.id))
      .leftJoin(rvListings, eq(services.rvListingId, rvListings.id))
      .leftJoin(users, eq(services.technicianId, users.id))
      .where(eq(services.id, id));

    if (!service) {
      throw new NotFoundException(`Service not found`);
    }

    await this.ensureBranchAccess(reqHeaders, service.branchId);

    const [serviceWithParts] = await this.attachPartsRequests([service]);
    return serviceWithParts;
  }

  // UPDATE / DELETE
  async update(id: string, dto: UpdateServiceDto, reqHeaders: Record<string, any>) {
    const [existing] = await database
      .select({
        id: services.id,
        branchId: services.branchId,
      })
      .from(services)
      .where(eq(services.id, id));

    if (!existing) throw new NotFoundException("Service not found");

    const currentUser = await this.ensureBranchAccess(reqHeaders, existing.branchId);

    if (
      currentUser.role === "manager" &&
      dto.branchId &&
      dto.branchId !== currentUser.branchId
    ) {
      throw new ForbiddenException("Manager cannot move service to another branch");
    }

    // If technician is being changed, ensure it belongs to same branch
    if (dto.technicianId) {
      const [technician] = await database
        .select({
          id: users.id,
          role: users.role,
          branchId: users.branchId,
        })
        .from(users)
        .where(eq(users.id, dto.technicianId));

      if (!technician || technician.role !== "technician") {
        throw new NotFoundException("Technician not found");
      }

      const effectiveBranchId =
        currentUser.role === "manager" ? currentUser.branchId : dto.branchId ?? existing.branchId;

      if (technician.branchId !== effectiveBranchId) {
        throw new ForbiddenException("Selected technician does not belong to this branch");
      }
    }

    const [updated] = await database
      .update(services)
      .set({
        ...dto,
        ...(currentUser.role === "manager" ? { branchId: currentUser.branchId! } : {}),
      })
      .where(eq(services.id, id))
      .returning();

    if (!updated) throw new NotFoundException("Service not found");

    await database
      .update(invoices)
      .set({
        amount: updated.cost?.toString() ?? "0"
      })
      .where(eq(invoices.serviceId, updated.id));

    // 🔔 NOTIFICATIONS
    // 1. Notify Internal Staff
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: updated.branchId,
      title: "Service Updated",
      description: `${currentUser.role} ${currentUser.name} updated service ${this.toDisplayServiceId(updated.id)}`,
      type: "Service",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyGeneralUpdates",
    });

    // 2. Notify Technician if assignment changed
    if (dto.technicianId && dto.technicianId !== existing.id) {
      await this.notificationsService.createNotification({
        userId: dto.technicianId,
        title: "Job Assigned",
        description: `Service job ${this.toDisplayServiceId(updated.id)} has been assigned to you.`,
        type: "Service",
        sendEmail: true,
        preferenceKey: "notifyJobAssigned",
      });
    }

    // 3. Notify Customer of status change
    if (dto.status) {
      // Find customer ID
      let customerId: string | null = null;
      if (updated.rentalId) {
        const [rental] = await database.select({ customerId: rentals.customerId }).from(rentals).where(eq(rentals.id, updated.rentalId));
        customerId = rental?.customerId ?? null;
      }

      if (customerId) {
        await this.notificationsService.notifyCustomer(customerId, {
          title: "Service Status Updated",
          description: `Your service ${this.toDisplayServiceId(updated.id)} is now ${this.formatServiceStatusForCustomer(updated.status)}.`,
          type: "Service",
          preferenceKey: "notifyServices",
        });
      }
    }

    return {
      ...updated,
      serviceId: this.toDisplayServiceId(updated.id),
    };
  }

  async remove(id: string, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);
    const [existing] = await database
      .select({
        id: services.id,
        branchId: services.branchId,
      })
      .from(services)
      .where(eq(services.id, id));

    if (!existing) throw new NotFoundException("Service not found");

    await this.ensureBranchAccess(reqHeaders, existing.branchId);

    const [deleted] = await database
      .delete(services)
      .where(eq(services.id, id))
      .returning();

    if (!deleted) throw new NotFoundException("Service not found");

    // 🔔 NOTIFICATIONS
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: existing.branchId,
      title: "Service Deleted",
      description: `Service job ${this.toDisplayServiceId(id)} has been deleted.`,
      type: "Service",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyGeneralUpdates",
    });

    return { message: "Service job deleted successfully" };
  }



  // CUSTOMER TRACKING SERVICE
  async getCustomerServiceTracking(reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    if (currentUser.role !== "customer") {
      throw new ForbiddenException("Only customers can access service tracking");
    }

    const [customer] = await database
      .select({
        id: customers.id,
        userId: customers.userId,
      })
      .from(customers)
      .where(eq(customers.userId, currentUser.id));

    if (!customer) {
      throw new NotFoundException("Customer profile not found");
    }

    // ✅ Only services linked to rentals owned by this customer
    const rows = await database
      .select({
        id: services.id,
        rentalId: services.rentalId,
        branchId: services.branchId,
        rvListingId: services.rvListingId,
        serviceId: sql<string>`concat('SRV-', upper(right(${services.id}, 6)))`,
        rentalDisplayId: sql<string>`concat('RNT-', upper(right(${rentals.id}, 6)))`,
        jobDescription: services.jobDescription,
        status: services.status,
        priority: services.priority,
        estimatedHours: services.estimatedHours,
        cost: services.cost,
        createdAt: services.createdAt,
        updatedAt: services.updatedAt,

        technicianId: users.id,
        technicianName: users.name,

        branchName: branches.name,
        location: branches.city,

        rvName: rvListings.name,
        rvCategory: rvListings.category,
        rvImage: rvListings.imageUrl,

        startDate: rentals.startDate,
        returnDate: rentals.returnDate,
      })
      .from(services)
      .innerJoin(rentals, eq(services.rentalId, rentals.id))
      .leftJoin(rvListings, eq(services.rvListingId, rvListings.id))
      .leftJoin(branches, eq(services.branchId, branches.id))
      .leftJoin(users, eq(services.technicianId, users.id))
      .where(eq(rentals.customerId, customer.id))
      .orderBy(desc(services.createdAt));

    const rowsWithParts = await this.attachPartsRequests(rows);

    return rowsWithParts.map((item) => ({
      id: item.id,
      serviceId: item.serviceId,
      rentalId: item.rentalId,
      rentalDisplayId: item.rentalDisplayId,
      jobDescription: item.jobDescription || "Service request",
      status: this.formatServiceStatusForCustomer(item.status),
      rawStatus: item.status,
      priority: item.priority,
      progress: this.getCustomerServiceProgress(item.status),
      estimatedHours: item.estimatedHours ? String(item.estimatedHours) : null,
      cost: item.cost ? String(item.cost) : null,
      createdAt: item.createdAt,
      updatedAt: this.calculateEstimatedCompletion(
        item.createdAt,
        item.estimatedHours
      ),

      branchName: item.branchName || "",
      location: item.location || "N/A",

      rv: {
        id: item.rvListingId,
        name: item.rvName || "RV",
        category: item.rvCategory || "",
        image: item.rvImage || "",
      },

      rental: {
        id: item.rentalId,
        rentalId: item.rentalDisplayId,
        startDate: item.startDate,
        returnDate: item.returnDate,
      },

      technician: {
        id: item.technicianId,
        name: item.technicianName || "Not assigned yet",
      },

      partsRequests: item.partsRequests ?? [],
    }));
  }

  // CUSTOMER TRACKING SERVICE BY ID
  async getCustomerServiceTrackingById(id: string, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    if (currentUser.role !== "customer") {
      throw new ForbiddenException("Only customers can access service details");
    }

    const [customer] = await database
      .select({
        id: customers.id,
        userId: customers.userId,
      })
      .from(customers)
      .where(eq(customers.userId, currentUser.id));

    if (!customer) {
      throw new NotFoundException("Customer profile not found");
    }

    const [item] = await database
      .select({
        id: services.id,
        rentalId: services.rentalId,
        branchId: services.branchId,
        rvListingId: services.rvListingId,
        serviceId: sql<string>`concat('SRV-', upper(right(${services.id}, 6)))`,
        rentalDisplayId: sql<string>`concat('RNT-', upper(right(${rentals.id}, 6)))`,
        jobDescription: services.jobDescription,
        status: services.status,
        priority: services.priority,
        estimatedHours: services.estimatedHours,
        cost: services.cost,
        createdAt: services.createdAt,
        updatedAt: services.updatedAt,

        technicianId: users.id,
        technicianName: users.name,

        branchName: branches.name,
        location: branches.city,

        rvName: rvListings.name,
        rvCategory: rvListings.category,
        rvImage: rvListings.imageUrl,

        startDate: rentals.startDate,
        returnDate: rentals.returnDate,
      })
      .from(services)
      .innerJoin(rentals, eq(services.rentalId, rentals.id))
      .leftJoin(rvListings, eq(services.rvListingId, rvListings.id))
      .leftJoin(branches, eq(services.branchId, branches.id))
      .leftJoin(users, eq(services.technicianId, users.id))
      .where(and(eq(services.id, id), eq(rentals.customerId, customer.id)));

    if (!item) {
      throw new NotFoundException("Service not found");
    }

    const [serviceWithParts] = await this.attachPartsRequests([item]);

    const timeline = await database
      .select({
        id: technicianShiftEvents.id,
        type: technicianShiftEvents.type,
        label: technicianShiftEvents.label,
        eventAt: technicianShiftEvents.eventAt,
        createdAt: technicianShiftEvents.createdAt,
      })
      .from(technicianShiftEvents)
      .where(eq(technicianShiftEvents.serviceId, id))
      .orderBy(desc(technicianShiftEvents.eventAt));

    return {
      id: serviceWithParts.id,
      serviceId: serviceWithParts.serviceId,
      rentalId: serviceWithParts.rentalId,
      rentalDisplayId: serviceWithParts.rentalDisplayId,
      jobDescription: serviceWithParts.jobDescription || "Service request",
      status: this.formatServiceStatusForCustomer(serviceWithParts.status),
      rawStatus: serviceWithParts.status,
      priority: serviceWithParts.priority,
      progress: this.getCustomerServiceProgress(serviceWithParts.status),
      estimatedHours: serviceWithParts.estimatedHours ? String(serviceWithParts.estimatedHours) : null,
      cost: serviceWithParts.cost ? String(serviceWithParts.cost) : null,
      createdAt: serviceWithParts.createdAt,
      updatedAt: this.calculateEstimatedCompletion(
        serviceWithParts.createdAt,
        serviceWithParts.estimatedHours
      ),

      branchName: serviceWithParts.branchName || "",
      location: serviceWithParts.location || "N/A",

      rv: {
        id: serviceWithParts.rvListingId,
        name: serviceWithParts.rvName || "RV",
        category: serviceWithParts.rvCategory || "",
        image: serviceWithParts.rvImage || "",
      },

      rental: {
        id: serviceWithParts.rentalId,
        rentalId: serviceWithParts.rentalDisplayId,
        startDate: serviceWithParts.startDate,
        returnDate: serviceWithParts.returnDate,
      },

      technician: {
        id: serviceWithParts.technicianId,
        name: serviceWithParts.technicianName || "Not assigned yet",
      },

      partsRequests: serviceWithParts.partsRequests ?? [],
      timeline,
    };
  }



  // TECHNICIAN SERVICE JOB TIMELINE

  // attach related part requests to services so technician job overview can display them
  private async attachPartsRequests<T extends { id: string }>(rows: T[]) {
    if (!rows.length) return rows.map((row) => ({ ...row, partsRequests: [] }));

    const serviceIds = rows.map((row) => row.id);

    const partRows = await database
      .select({
        id: partsRequests.id,
        serviceId: partsRequests.serviceId,
        requestedPartName: partsRequests.requestedPartName,
        quantity: partsRequests.quantity,
        status: partsRequests.status,
        notes: partsRequests.notes,
        managerNote: partsRequests.managerNote,
        partInventoryId: partsRequests.partInventoryId,
        createdAt: partsRequests.createdAt,
        updatedAt: partsRequests.updatedAt,
      })
      .from(partsRequests)
      .where(inArray(partsRequests.serviceId, serviceIds))
      .orderBy(desc(partsRequests.createdAt));

    const grouped = new Map<string, typeof partRows>();

    for (const item of partRows) {
      const existing = grouped.get(item.serviceId) ?? [];
      existing.push(item);
      grouped.set(item.serviceId, existing);
    }

    return rows.map((row) => ({
      ...row,
      partsRequests: grouped.get(row.id) ?? [],
    }));
  }

  // Finds technician's current active shift so job events can be linked to that shift
  private async getCurrentActiveShiftForTechnician(technicianId: string) {
    const [shift] = await database
      .select({
        id: technicianShifts.id,
        status: technicianShifts.status,
      })
      .from(technicianShifts)
      .where(
        and(
          eq(technicianShifts.technicianId, technicianId),
          inArray(technicianShifts.status, ["active", "on_break"]),
        ),
      )
      .orderBy(desc(technicianShifts.createdAt));

    return shift ?? null;
  }

  // Creates technician shift event for job timeline
  private async createJobShiftEvent(params: {
    technicianId: string;
    serviceId: string;
    type: "job_started" | "job_resumed" | "job_completed";
  }) {
    const currentShift = await this.getCurrentActiveShiftForTechnician(params.technicianId);

    // If technician has not clocked in, do not create job timeline event
    if (!currentShift) return;

    const now = new Date();
    const displayServiceId = this.toDisplayServiceId(params.serviceId);

    const labelMap = {
      job_started: `Started Job ${displayServiceId}`,
      job_resumed: `Resumed Job ${displayServiceId}`,
      job_completed: `Completed Job ${displayServiceId}`,
    };

    await database.insert(technicianShiftEvents).values({
      shiftId: currentShift.id,
      technicianId: params.technicianId,
      serviceId: params.serviceId,
      type: params.type,
      label: labelMap[params.type],
      eventAt: now,
    });
  }

  // MY JOBS
  async findMyJobs(headers: Record<string, any>) {
    const currentUser = await this.getCurrentUser(headers);

    if (currentUser.role !== "technician") {
      throw new ForbiddenException("Only technicians can view their jobs");
    }

    if (!currentUser.branchId) {
      throw new ForbiddenException("Technician is not assigned to any branch");
    }

    const rows = await database
      .select(this.baseSelect())
      .from(services)
      .leftJoin(branches, eq(services.branchId, branches.id))
      .leftJoin(rvListings, eq(services.rvListingId, rvListings.id))
      .leftJoin(users, eq(services.technicianId, users.id))
      .where(
        and(
          eq(services.technicianId, currentUser.id),
          eq(services.branchId, currentUser.branchId),
        ),
      )
      .orderBy(desc(services.createdAt));

    const rowsWithParts = await this.attachPartsRequests(rows);

    return rowsWithParts.map((r) => ({
      ...r,
      timeEstimate: this.formatEstimatedHours(r.estimatedHours),
    }));
  }

  // JOB BY ID
  async findMyJobById(headers: Record<string, any>, jobId: string) {
    const currentUser = await this.getCurrentUser(headers);

    if (currentUser.role !== "technician") {
      throw new ForbiddenException("Only technicians can view their job");
    }

    if (!currentUser.branchId) {
      throw new ForbiddenException("Technician is not assigned to any branch");
    }

    const [job] = await database
      .select(this.baseSelect())
      .from(services)
      .leftJoin(branches, eq(services.branchId, branches.id))
      .leftJoin(rvListings, eq(services.rvListingId, rvListings.id))
      .leftJoin(users, eq(services.technicianId, users.id))
      .where(
        and(
          eq(services.id, jobId),
          eq(services.technicianId, currentUser.id),
          eq(services.branchId, currentUser.branchId),
        ),
      );

    if (!job) {
      throw new NotFoundException("Job not found");
    }

    const [jobWithParts] = await this.attachPartsRequests([job]);

    return {
      ...jobWithParts,
      timeEstimate: this.formatEstimatedHours(job.estimatedHours),
    };
  }

  async getMyJobsStats(headers: Record<string, any>) {
    // stats must also be branch-restricted
    const currentUser = await this.getCurrentUser(headers);

    if (currentUser.role !== "technician") {
      throw new ForbiddenException("Only technicians can view job stats");
    }

    if (!currentUser.branchId) {
      throw new ForbiddenException("Technician is not assigned to any branch");
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [todayJobs] = await database
      .select({ total: count() })
      .from(services)
      .where(
        and(
          eq(services.technicianId, currentUser.id),
          eq(services.branchId, currentUser.branchId), // own branch only
          gte(services.createdAt, today),
        ),
      );

    const [inProgress] = await database
      .select({ total: count() })
      .from(services)
      .where(
        and(
          eq(services.technicianId, currentUser.id),
          eq(services.branchId, currentUser.branchId), // own branch only
          eq(services.status, "in_progress"),
        ),
      );

    const [completed] = await database
      .select({ total: count() })
      .from(services)
      .where(
        and(
          eq(services.technicianId, currentUser.id),
          eq(services.branchId, currentUser.branchId), // own branch only
          eq(services.status, "completed"),
          gte(services.updatedAt, today),
        ),
      );

    const [waitingParts] = await database
      .select({ total: count() })
      .from(services)
      .where(
        and(
          eq(services.technicianId, currentUser.id),
          eq(services.branchId, currentUser.branchId), // own branch only
          eq(services.status, "waiting_parts"),
        ),
      );

    return {
      todayJobs: Number(todayJobs?.total ?? 0),
      jobsInProgress: Number(inProgress?.total ?? 0),
      jobsCompletedToday: Number(completed?.total ?? 0),
      waitingParts: Number(waitingParts?.total ?? 0),
    };
  }

  async updateMyJobStatus(
    headers: Record<string, any>,
    jobId: string,
    status: ServiceStatus,
  ) {
    const technicianId = await this.getUserIdFromHeaders(headers);

    const [existing] = await database
      .select()
      .from(services)
      .where(eq(services.id, jobId));

    if (!existing) {
      throw new NotFoundException("Job not found");
    }

    if (existing.technicianId !== technicianId) {
      throw new ForbiddenException("Not allowed");
    }

    // If same status is sent again, do not update or create duplicate timeline events
    if (existing.status === status) {
      return {
        ...existing,
        serviceId: this.toDisplayServiceId(existing.id),
      };
    }

    const [updated] = await database
      .update(services)
      .set({ status, updatedAt: new Date() })
      .where(eq(services.id, jobId))
      .returning();

    // ------------------------------------------------------------
    // JOB TIMELINE EVENT LOGIC
    // ------------------------------------------------------------
    // 1. First time going to in_progress => Started Job
    // 2. Later going again to in_progress => Resumed Job
    // 3. Going to completed => Completed Job
    // ------------------------------------------------------------
    if (status === ServiceStatus.IN_PROGRESS) {
      // Check if this job already had a start/resume event in the current system history
      const previousStartEvents = await database
        .select({
          id: technicianShiftEvents.id,
          type: technicianShiftEvents.type,
        })
        .from(technicianShiftEvents)
        .where(
          and(
            eq(technicianShiftEvents.technicianId, technicianId),
            eq(technicianShiftEvents.serviceId, jobId),
            inArray(technicianShiftEvents.type, ["job_started", "job_resumed"]),
          ),
        );

      const hasStartedBefore = previousStartEvents.length > 0;

      await this.createJobShiftEvent({
        technicianId,
        serviceId: jobId,
        type: hasStartedBefore ? "job_resumed" : "job_started",
      });
    }

    if (status === ServiceStatus.COMPLETED) {
      await this.createJobShiftEvent({
        technicianId,
        serviceId: jobId,
        type: "job_completed",
      });
    }

    // 🔔 NOTIFICATIONS (Technician Action)
    // 1. Notify Admin and Manager
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: updated.branchId,
      title: `Job ${status === ServiceStatus.COMPLETED ? 'Completed' : 'Updated'}`,
      description: `Technician ${technicianId} updated job ${this.toDisplayServiceId(updated.id)} to ${status}`,
      type: "Service",
      preferenceKey: status === ServiceStatus.COMPLETED ? "notifyJobCompleted" : "notifyServiceStatusChanged",
    });

    // 2. Notify Customer
    let customerId: string | null = null;
    if (updated.rentalId) {
      const [rental] = await database.select({ customerId: rentals.customerId }).from(rentals).where(eq(rentals.id, updated.rentalId));
      customerId = rental?.customerId ?? null;
    }
    if (customerId) {
      await this.notificationsService.notifyCustomer(customerId, {
        title: "Service Status Updated",
        description: `Your service ${this.toDisplayServiceId(updated.id)} has been marked as ${this.formatServiceStatusForCustomer(updated.status)} by our technician.`,
        type: "Service",
      });
    }

    return {
      ...updated,
      serviceId: this.toDisplayServiceId(updated.id),
    };
  }
}