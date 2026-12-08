import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  UnauthorizedException,
} from "@nestjs/common";
import { eq, and, desc, or, ilike } from "drizzle-orm";
import { database } from "@/configs/connection.config";
import { CreateRentalDto } from "./dto/create-rental.dto";
import { UpdateRentalDto } from "./dto/update-rental.dto";
import {
  rentals,
  branches,
  rvListings,
  customers,
  users,
} from "@/schemas/schema";
import { auth } from "@/lib/auth";
import { InvoicesService } from "@/invoices/invoices.service";
import { NotificationsService } from "@/notifications/notifications.service";

@Injectable()
export class RentalService {
  constructor(
    private readonly invoiceService: InvoicesService,
    private readonly notificationsService: NotificationsService,
  ) { }

  // =========================
  // AUTH / BRANCH HELPERS
  // =========================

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

  private async ensureManagerBranchAccess(
    reqHeaders: Record<string, any>,
    resourceBranchId: string | null | undefined,
  ) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    // admin can access everything
    if (currentUser.role === "admin") {
      return currentUser;
    }

    // manager can only access own branch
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

  // CUSTOMER DASHBOARD
  async getCustomerDashboard(reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    if (currentUser.role !== "customer") {
      throw new ForbiddenException("Only customers can access customer dashboard");
    }

    // find customer profile linked with logged-in user
    const [customer] = await database
      .select({
        id: customers.id,
        fullName: customers.fullName,
        email: customers.email,
        phoneNumber: customers.phoneNumber,
      })
      .from(customers)
      .where(eq(customers.userId, currentUser.id));

    if (!customer) {
      // New self-registered customer with no profile yet — return empty dashboard
      const notifCount = await this.notificationsService.getUnreadCount(currentUser.id);
      return {
        customer: {
          name: currentUser.name,
          email: null,
          phone: null,
          status: "Logged In",
        },
        stats: {
          totalCompletedRentals: 0,
          activeBranches: 0,
          ongoingServices: 0,
          notifications: notifCount,
          totalSpent: "0.00",
        },
        recentCompletedRentals: [],
        recentNotifications: await this.notificationsService
          .getNotifications(currentUser.id)
          .then(ns => ns.slice(0, 3)),
      };
    }

    // only completed rentals for dashboard
    const completedRentals = await database
      .select({
        id: rentals.id,
        customerId: rentals.customerId,
        branchId: rentals.branchId,
        branchName: branches.name,
        rvType: rvListings.name,
        status: rentals.status,
        startDate: rentals.startDate,
        returnDate: rentals.returnDate,
        amount: rentals.totalAmount,
      })
      .from(rentals)
      .leftJoin(branches, eq(rentals.branchId, branches.id))
      .leftJoin(rvListings, eq(rentals.rvListingId, rvListings.id))
      .where(
        and(
          eq(rentals.customerId, customer.id),
          eq(rentals.status, "completed")
        )
      )
      .orderBy(desc(rentals.startDate));

    const formattedRentals = completedRentals.map((r) => ({
      ...r,
      rentalId: this.toDisplayRentalId(r.id),
    }));

    const totalSpent = formattedRentals.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );

    const uniqueBranches = new Set(
      formattedRentals.map((item) => item.branchId).filter(Boolean)
    ).size;

    return {
      customer: {
        name: customer.fullName,
        email: customer.email,
        phone: customer.phoneNumber,
        status: "Logged In",
      },
      stats: {
        totalCompletedRentals: formattedRentals.length,
        activeBranches: uniqueBranches,
        ongoingServices: 0, // until customer-service relation is implemented
        notifications: await this.notificationsService.getUnreadCount(currentUser.id),
        totalSpent: totalSpent.toFixed(2),
      },
      recentCompletedRentals: formattedRentals,
      recentNotifications: await this.notificationsService.getNotifications(currentUser.id).then(ns => ns.slice(0, 3)),
    };
  }

  async getCustomerRentalHistory(reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    if (currentUser.role !== "customer") {
      throw new ForbiddenException("Only customers can access rental history");
    }

    // ✅ FIX: do NOT trust separate customer lookup only
    // fetch rentals directly against logged-in user's linked customer record
    const [customer] = await database
      .select({
        id: customers.id,
        userId: customers.userId,
        email: customers.email,
      })
      .from(customers)
      .where(eq(customers.userId, currentUser.id));

    if (!customer) {
      throw new NotFoundException("Customer profile not found");
    }

    const rows = await database
      .select({
        id: rentals.id,
        customerId: rentals.customerId,
        branchId: rentals.branchId,
        rvListingId: rentals.rvListingId,
        bookingId: rentals.id,
        model: rvListings.name,
        type: rvListings.category,
        image: rvListings.imageUrl,
        branchName: branches.name,
        status: rentals.status,
        startDate: rentals.startDate,
        returnDate: rentals.returnDate,
        price: rentals.totalAmount,
        location: branches.city,
      })
      .from(rentals)
      .leftJoin(rvListings, eq(rentals.rvListingId, rvListings.id))
      .leftJoin(branches, eq(rentals.branchId, branches.id))
      .where(eq(rentals.customerId, customer.id)) // ✅ single exact customer profile only
      .orderBy(desc(rentals.startDate));

    return rows.map((item) => ({
      id: item.id,
      rentalId: this.toDisplayRentalId(item.id),
      bookingId: this.toDisplayRentalId(item.id),
      model: item.model || "RV Rental",
      type: item.type || "RV",
      image: item.image || "",
      branchName: item.branchName || "",
      location: item.location || "N/A",
      status: this.mapRentalStatusForCustomer(item.status),
      rawStatus: item.status,
      startDate: item.startDate,
      returnDate: item.returnDate,
      price: String(item.price ?? "0"),
    }));
  }

  async create(dto: CreateRentalDto, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    // Admin can create for any branch
    // Manager can only create for their own branch
    const effectiveBranchId =
      currentUser.role === "manager" ? currentUser.branchId : dto.branchId;

    if (!effectiveBranchId) {
      throw new ForbiddenException("Branch is required");
    }

    if (currentUser.role === "manager" && dto.branchId && dto.branchId !== currentUser.branchId) {
      throw new ForbiddenException("Manager cannot create rental for another branch");
    }

    const [customer] = await database
      .select({
        id: customers.id,
        fullName: customers.fullName,
        branchId: customers.branchId,
      })
      .from(customers)
      .where(eq(customers.id, dto.customerId));

    if (!customer) {
      throw new NotFoundException("Customer not found");
    }

    if (customer.branchId !== effectiveBranchId) {
      throw new ForbiddenException("Selected customer does not belong to your branch");
    }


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

    const [rental] = await database
      .insert(rentals)
      .values({
        ...dto,
        branchId: effectiveBranchId, // IMPORTANT: force manager branch
        customerName: customer.fullName,
      })
      .returning();

    // ✅ AUTO CREATE INVOICE
    await this.invoiceService.createRentalInvoice(rental);

    // 🔔 NOTIFICATIONS
    // 1. Notify Internal Staff (Admin & Manager)
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: effectiveBranchId,
      title: "New Rental Created",
      description: `${currentUser.role} ${currentUser.name} booked ${this.toDisplayRentalId(rental.id)} for ${customer.fullName}`,
      type: "Rental",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyNewBooking",
    });

    // 2. Notify Customer
    await this.notificationsService.notifyCustomer(rental.customerId!, {
      title: "Rental Confirmed",
      description: `Your rental ${this.toDisplayRentalId(rental.id)} has been booked from ${rental.startDate} to ${rental.returnDate}.`,
      type: "Rental",
      preferenceKey: "notifyRentals",
    });

    return {
      message: "Rental created successfully",
      rental,
    };
  }


  async findAll(reqHeaders: Record<string, any>, query?: { search?: string; status?: string; branchId?: string }) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    const conditions = [];

    if (currentUser.role === "manager") {
      conditions.push(eq(rentals.branchId, currentUser.branchId!));
    } else if (query?.branchId && query.branchId !== "all") {
      conditions.push(eq(rentals.branchId, query.branchId));
    }

    if (query?.status && query.status !== "all") {
      conditions.push(eq(rentals.status, query.status.toLowerCase() as any));
    }

    if (query?.search) {
      const searchPattern = `%${query.search}%`;
      conditions.push(
        or(
          ilike(customers.fullName, searchPattern),
          ilike(rvListings.name, searchPattern),
          ilike(branches.name, searchPattern),
          ilike(rentals.id, searchPattern)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const rows = await database
      .select({
        id: rentals.id,
        customerId: rentals.customerId,
        branchId: rentals.branchId,
        rvListingId: rentals.rvListingId,
        customerName: customers.fullName,
        branchName: branches.name,
        rvType: rvListings.name,
        status: rentals.status,
        startDate: rentals.startDate,
        returnDate: rentals.returnDate,
        amount: rentals.totalAmount,
      })
      .from(rentals)
      .leftJoin(customers, eq(rentals.customerId, customers.id))
      .leftJoin(branches, eq(rentals.branchId, branches.id))
      .leftJoin(rvListings, eq(rentals.rvListingId, rvListings.id))
      .where(whereClause)
      .orderBy(desc(rentals.createdAt));

    return rows.map((r) => ({
      ...r,
      rentalId: this.toDisplayRentalId(r.id),
    }));
  }

  async findOne(id: string, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    const [rental] = await database
      .select({
        id: rentals.id,
        customerId: rentals.customerId,
        customerName: rentals.customerName,
        branchId: rentals.branchId,
        rvListingId: rentals.rvListingId,
        branchName: branches.name,
        rvType: rvListings.name,
        rvImage: rvListings.imageUrl,
        status: rentals.status,
        startDate: rentals.startDate,
        returnDate: rentals.returnDate,
        amount: rentals.totalAmount,
      })
      .from(rentals)
      .leftJoin(branches, eq(rentals.branchId, branches.id))
      .leftJoin(rvListings, eq(rentals.rvListingId, rvListings.id))
      .where(eq(rentals.id, id));

    if (!rental) {
      throw new NotFoundException(`Rental with id ${id} not found`);
    }

    // admin / manager existing behavior
    if (currentUser.role === "admin" || currentUser.role === "manager") {
      await this.ensureManagerBranchAccess(reqHeaders, rental.branchId);
    }

    // customer can only see own rental
    if (currentUser.role === "customer") {
      const [customer] = await database
        .select({
          id: customers.id,
          userId: customers.userId,
        })
        .from(customers)
        .where(eq(customers.userId, currentUser.id));

      if (
        !customer ||
        rental.customerId !== customer.id ||
        customer.userId !== currentUser.id
      ) {
        throw new ForbiddenException("You can only access your own rentals");
      }
    }

    return {
      ...rental,
      rentalId: this.toDisplayRentalId(rental.id),
    };
  }

  async update(id: string, dto: UpdateRentalDto, reqHeaders: Record<string, any>) {
    const [existingRental] = await database
      .select({
        id: rentals.id,
        branchId: rentals.branchId,
        customerId: rentals.customerId,
      })
      .from(rentals)
      .where(eq(rentals.id, id));

    if (!existingRental) {
      throw new NotFoundException("Rental not found");
    }

    const currentUser = await this.ensureManagerBranchAccess(
      reqHeaders,
      existingRental.branchId,
    );

    // manager cannot move rental to another branch
    if (
      currentUser.role === "manager" &&
      dto.branchId &&
      dto.branchId !== currentUser.branchId
    ) {
      throw new ForbiddenException("Manager cannot move rental to another branch");
    }

    const safeDto =
      currentUser.role === "manager"
        ? { ...dto, branchId: currentUser.branchId! }
        : dto;

    const [updated] = await database
      .update(rentals)
      .set(safeDto)
      .where(eq(rentals.id, id))
      .returning();

    if (!updated) {
      throw new NotFoundException("Rental not found");
    }

    // 🔔 NOTIFICATIONS
    // 1. Notify Internal Staff
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: updated.branchId,
      title: "Rental Updated",
      description: `${currentUser.role} ${currentUser.name} updated rental ${this.toDisplayRentalId(updated.id)}`,
      type: "Rental",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyRentalStatusChanged",
    });

    // 2. Notify Customer
    await this.notificationsService.notifyCustomer(updated.customerId!, {
      title: "Rental Updated",
      description: `Your rental ${this.toDisplayRentalId(updated.id)} status is now ${updated.status}`,
      type: "Rental",
      preferenceKey: "notifyRentals",
    });

    return {
      message: "Rental updated successfully",
      updated,
    };
  }

  async remove(id: string, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);
    const [existingRental] = await database
      .select({
        id: rentals.id,
        branchId: rentals.branchId,
        customerId: rentals.customerId,
      })
      .from(rentals)
      .where(eq(rentals.id, id));

    if (!existingRental) {
      throw new NotFoundException(`Rental with id ${id} not found`);
    }

    await this.ensureManagerBranchAccess(reqHeaders, existingRental.branchId);

    const [deleted] = await database
      .delete(rentals)
      .where(eq(rentals.id, id))
      .returning();

    // 🔔 NOTIFICATIONS
    // 1. Notify Internal Staff
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: existingRental.branchId,
      title: "Rental Deleted",
      description: `${currentUser.role} ${currentUser.name} deleted rental ${this.toDisplayRentalId(id)}`,
      type: "Rental",
      excludeUserId: currentUser.id,
      preferenceKey: "notifyRentalStatusChanged",
    });

    // 2. Notify Customer
    await this.notificationsService.notifyCustomer(existingRental.customerId!, {
      title: "Rental Cancelled",
      description: `Your rental ${this.toDisplayRentalId(id)} has been cancelled.`,
      type: "Rental",
      preferenceKey: "notifyRentals",
    });

    return { message: "Rental deleted successfully", deleted };
  }

  private toDisplayRentalId(id: string) {
    return `RNT-${id.slice(-6).toUpperCase()}`;
  }

  private mapRentalStatusForCustomer(
    status: string | null | undefined,
  ): "Active" | "Upcoming" | "Completed" {
    if (status === "completed") return "Completed";
    if (status === "pending" || status === "confirmed") return "Upcoming";
    return "Active";
  }
}

