import { database } from "@/configs/connection.config";
import { CreateCustomerDto } from "./dto/create-customer.dto";
import { UpdateCustomerDto } from "./dto/update-customer.dto";

import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ForbiddenException,
  UnauthorizedException,
} from "@nestjs/common";
import { and, count, desc, eq, isNull, sql, type InferInsertModel, or, ilike } from "drizzle-orm";
import { auth } from "@/lib/auth";
import * as schema from "@/schemas/schema";
import { branches, customers, rentals, users } from "@/schemas/schema";
import { NotificationsService } from "@/notifications/notifications.service";

@Injectable()
export class CustomersService {
  constructor(private readonly notificationsService: NotificationsService) { }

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

  async create(dto: CreateCustomerDto, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    if (!["admin", "manager"].includes(currentUser.role || "")) {
      throw new ForbiddenException("Only admin or manager can create customers");
    }

    const effectiveBranchId =
      currentUser.role === "manager"
        ? currentUser.branchId
        : dto.branchId ?? null;

    if (
      currentUser.role === "manager" &&
      dto.branchId &&
      dto.branchId !== currentUser.branchId
    ) {
      throw new ForbiddenException(
        "Manager cannot create customer for another branch"
      );
    }

    const [existingCustomer] = await database
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.email, dto.email));

    if (existingCustomer) {
      throw new BadRequestException("Customer already exists");
    }

    let createdAuthUser: any;

    try {
      createdAuthUser = await (auth.api as any).createUser({
        headers: this.getWebHeaders(reqHeaders),
        body: {
          email: dto.email,
          password: dto.password,
          name: dto.fullName,
          role: "customer",
          data: {
            phoneNumber: dto.phoneNumber ?? null,
            branchId: effectiveBranchId ?? null,
            status: dto.status ?? "active",
          },
        },
      });
    } catch (error: any) {
      throw new BadRequestException(
        error?.message || "Failed to create customer auth account"
      );
    }

    const customerData: InferInsertModel<typeof customers> = {
      fullName: dto.fullName,
      email: dto.email,
      phoneNumber: dto.phoneNumber ?? null,
      streetAddress: dto.streetAddress ?? null,
      city: dto.city ?? null,
      state: dto.state ?? null,
      zipCode: dto.zipCode ?? null,
      notes: dto.notes ?? null,
      status: dto.status ?? "active",
      customerType: dto.customerType ?? "regular",
      branchId: effectiveBranchId ?? null,
      userId: createdAuthUser.user.id,
      customerCode: this.generateCustomerCode(),
      notifyPartReplacementRequest: dto.notifyPartReplacementRequest ?? true,
    };

    const [createdCustomer] = await database
      .insert(customers)
      .values(customerData)
      .returning();

    // 🔔 NOTIFICATIONS
    // 1. Notify Internal Staff
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: effectiveBranchId,
      title: "New Customer Registered",
      description: `New customer ${dto.fullName} has been registered by ${currentUser.name}.`,
      type: "System",
      excludeUserId: currentUser.id,
    });

    // 2. Notify the Customer
    await this.notificationsService.notifyCustomer(createdCustomer.id, {
      title: "Welcome to RV Rental",
      description: `Welcome ${dto.fullName}! Your account has been successfully created.`,
      type: "System",
    });

    return {
      message: "Customer created successfully",
      ...createdCustomer,
    };
  }

  async findAll(
    reqHeaders: Record<string, any>,
    filters?: { status?: string; customerType?: string; search?: string },
  ) {
    const currentUser = await this.getCurrentUser(reqHeaders);
    const conditions = [];

    if (filters?.status && filters.status !== "all") {
      conditions.push(eq(customers.status, filters.status as "active" | "inactive"));
    }

    if (filters?.customerType && filters.customerType !== "all") {
      conditions.push(
        eq(customers.customerType, filters.customerType as "regular" | "vip")
      );
    }

    if (filters?.search) {
      const searchPattern = `%${filters.search}%`;
      conditions.push(
        or(
          ilike(sql`coalesce(${customers.fullName}, '')`, searchPattern),
          ilike(sql`coalesce(${customers.email}, '')`, searchPattern)
        )
      );
    }

    if (currentUser.role === "manager") {
      conditions.push(eq(customers.branchId, currentUser.branchId!));
    }

    const rows = await database
      .select({
        id: customers.id,
        custId: customers.customerCode,
        fullName: customers.fullName,
        email: customers.email,
        phoneNumber: customers.phoneNumber,
        status: customers.status,
        customerType: customers.customerType,
        createdAt: customers.createdAt,
        streetAddress: customers.streetAddress,
        city: customers.city,
        state: customers.state,
        zipCode: customers.zipCode,
        notes: customers.notes,
        totalRentals: sql<number>`count(distinct ${rentals.id})`,
        totalServices: sql<number>`0`,
        lastVisitDate: sql<string | null>`max(${rentals.startDate})`,
        branchId: customers.branchId,
        branchName: branches.name,
      })
      .from(customers)
      .leftJoin(rentals, eq(rentals.customerId, customers.id))
      .leftJoin(branches, eq(customers.branchId, branches.id))
      .where(conditions.length ? and(...conditions) : undefined)
      .groupBy(customers.id, branches.name)
      .orderBy(desc(customers.createdAt));

    return rows;
  }

  async findOne(id: string, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    const [customer] = await database
      .select({
        id: customers.id,
        custId: customers.customerCode,
        fullName: customers.fullName,
        email: customers.email,
        phoneNumber: customers.phoneNumber,
        streetAddress: customers.streetAddress,
        city: customers.city,
        state: customers.state,
        zipCode: customers.zipCode,
        notes: customers.notes,
        status: customers.status,
        customerType: customers.customerType,
        branchId: customers.branchId,
        createdAt: customers.createdAt,
        updatedAt: customers.updatedAt,
        totalRentals: sql<number>`count(distinct ${rentals.id})`,
        totalServices: sql<number>`0`,
        lastVisitDate: sql<string | null>`max(${rentals.startDate})`,
      })
      .from(customers)
      .leftJoin(rentals, eq(rentals.customerId, customers.id))
      .where(eq(customers.id, id))
      .groupBy(customers.id);

    if (!customer) {
      throw new NotFoundException(`Customer with id ${id} not found`);
    }

    if (
      currentUser.role === "manager" &&
      customer.branchId !== currentUser.branchId
    ) {
      throw new ForbiddenException("You can only access your own branch customers");
    }

    return customer;
  }

  async getMyProfile(reqHeaders: Record<string, any>) {
    const session = await auth.api.getSession({
      headers: this.getWebHeaders(reqHeaders),
    });

    if (!session?.user?.id) {
      throw new UnauthorizedException("User session not found");
    }

    const userId = session.user.id;

    const fetchProfile = () =>
      database
        .select({
          id: customers.id,
          custId: customers.customerCode,
          fullName: customers.fullName,
          email: customers.email,
          phoneNumber: customers.phoneNumber,
          streetAddress: customers.streetAddress,
          city: customers.city,
          state: customers.state,
          zipCode: customers.zipCode,
          notes: customers.notes,
          status: customers.status,
          customerType: customers.customerType,
          branchId: customers.branchId,
          createdAt: customers.createdAt,
          updatedAt: customers.updatedAt,
          profileImage: customers.profileImage,
          notifyEmail: customers.notifyEmail,
          notifySms: customers.notifySms,
          notifyRentals: customers.notifyRentals,
          notifyServices: customers.notifyServices,
          notifyPayments: customers.notifyPayments,
          notifyMarketing: customers.notifyMarketing,
          notifyPartReplacementRequest: customers.notifyPartReplacementRequest,
          totalRentals: sql<number>`count(distinct ${rentals.id})`,
          totalServices: sql<number>`0`,
          lastVisitDate: sql<string | null>`max(${rentals.startDate})`,
        })
        .from(customers)
        .leftJoin(rentals, eq(rentals.customerId, customers.id))
        .where(eq(customers.userId, userId))
        .groupBy(customers.id)
        .then(rows => rows[0]);

    let customer = await fetchProfile();

    if (!customer) {
      // Self-registered users have no customers row yet — auto-create or link one
      const [authUser] = await database
        .select({ id: users.id, name: users.name, email: users.email })
        .from(users)
        .where(eq(users.id, userId));

      if (!authUser) throw new NotFoundException("Customer profile not found");

      // Link an existing unlinked record with the same email (if any)
      const [unlinked] = await database
        .select({ id: customers.id })
        .from(customers)
        .where(and(eq(customers.email, authUser.email), isNull(customers.userId)));

      if (unlinked) {
        await database
          .update(customers)
          .set({ userId })
          .where(eq(customers.id, unlinked.id));
      } else {
        await database.insert(customers).values({
          fullName: authUser.name || "Customer",
          email: authUser.email,
          userId,
          customerCode: this.generateCustomerCode(),
          status: "active",
          customerType: "regular",
        });
      }

      customer = await fetchProfile();
    }

    if (!customer) {
      throw new NotFoundException("Customer profile not found");
    }

    return customer;
  }

  async updateMyProfile(dto: UpdateCustomerDto, reqHeaders: Record<string, any>) {
    const session = await auth.api.getSession({
      headers: this.getWebHeaders(reqHeaders),
    });

    if (!session?.user?.id) {
      throw new UnauthorizedException("User session not found");
    }

    const [existingCustomer] = await database
      .select({
        id: customers.id,
        email: customers.email,
        userId: customers.userId,
      })
      .from(customers)
      .where(eq(customers.userId, session.user.id));

    if (!existingCustomer) {
      throw new NotFoundException(`Customer profile not found`);
    }

    if (dto.email) {
      const [duplicate] = await database
        .select({ id: customers.id })
        .from(customers)
        .where(eq(customers.email, dto.email));

      if (duplicate && duplicate.id !== existingCustomer.id) {
        throw new BadRequestException("Customer with this email already exists");
      }
    }

    const updateData: Record<string, any> = {};

    if (dto.fullName !== undefined) updateData.fullName = dto.fullName;
    if (dto.email !== undefined) updateData.email = dto.email;
    if (dto.phoneNumber !== undefined) updateData.phoneNumber = dto.phoneNumber;
    if (dto.streetAddress !== undefined) updateData.streetAddress = dto.streetAddress;
    if (dto.city !== undefined) updateData.city = dto.city;
    if (dto.state !== undefined) updateData.state = dto.state;
    if (dto.zipCode !== undefined) updateData.zipCode = dto.zipCode;
    if (dto.profileImage !== undefined) updateData.profileImage = dto.profileImage;

    if (dto.notifyEmail !== undefined) updateData.notifyEmail = dto.notifyEmail;
    if (dto.notifySms !== undefined) updateData.notifySms = dto.notifySms;
    if (dto.notifyRentals !== undefined) updateData.notifyRentals = dto.notifyRentals;
    if (dto.notifyServices !== undefined) updateData.notifyServices = dto.notifyServices;
    if (dto.notifyPayments !== undefined) updateData.notifyPayments = dto.notifyPayments;
    if (dto.notifyMarketing !== undefined) updateData.notifyMarketing = dto.notifyMarketing;
    if (dto.notifyPartReplacementRequest !== undefined) updateData.notifyPartReplacementRequest = dto.notifyPartReplacementRequest;

    const [updatedCustomer] = await database
      .update(customers)
      .set(updateData)
      .where(eq(customers.id, existingCustomer.id))
      .returning();

    if (dto.newPassword && dto.currentPassword) {
      await (auth.api as any).changePassword({
        headers: this.getWebHeaders(reqHeaders),
        body: {
          newPassword: dto.newPassword,
          currentPassword: dto.currentPassword,
          revokeOtherSessions: true,
        },
      });
    }

    return updatedCustomer;
  }

  async update(id: string, dto: UpdateCustomerDto, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    const [existingCustomer] = await database
      .select({
        id: customers.id,
        email: customers.email,
        branchId: customers.branchId,
        userId: customers.userId,
      })
      .from(customers)
      .where(eq(customers.id, id));

    if (!existingCustomer) {
      throw new NotFoundException(`Customer with id ${id} not found`);
    }

    if (
      currentUser.role === "manager" &&
      existingCustomer.branchId !== currentUser.branchId
    ) {
      throw new ForbiddenException("You can only update your own branch customers");
    }

    if (dto.email) {
      const [duplicate] = await database
        .select({ id: customers.id })
        .from(customers)
        .where(eq(customers.email, dto.email));

      if (duplicate && duplicate.id !== id) {
        throw new BadRequestException("Customer with this email already exists");
      }
    }

    const updateData: Record<string, any> = {};

    if (dto.fullName !== undefined) updateData.fullName = dto.fullName;
    if (dto.email !== undefined) updateData.email = dto.email;
    if (dto.phoneNumber !== undefined) updateData.phoneNumber = dto.phoneNumber;
    if (dto.streetAddress !== undefined) updateData.streetAddress = dto.streetAddress;
    if (dto.city !== undefined) updateData.city = dto.city;
    if (dto.state !== undefined) updateData.state = dto.state;
    if (dto.zipCode !== undefined) updateData.zipCode = dto.zipCode;
    if (dto.notes !== undefined) updateData.notes = dto.notes;
    if (dto.status !== undefined) updateData.status = dto.status;
    if (dto.customerType !== undefined) updateData.customerType = dto.customerType;
    if (dto.notifyPartReplacementRequest !== undefined) updateData.notifyPartReplacementRequest = dto.notifyPartReplacementRequest;

    if (dto.branchId !== undefined) {
      updateData.branchId =
        currentUser.role === "manager" ? currentUser.branchId! : dto.branchId;
    }

    const [updatedCustomer] = await database
      .update(customers)
      .set(updateData)
      .where(eq(customers.id, id))
      .returning();

    if (!updatedCustomer) {
      throw new NotFoundException(`Customer with id ${id} not found`);
    }

    // 🔔 NOTIFICATIONS
    if (dto.fullName || dto.email || dto.status) {
      await this.notificationsService.notifyRoles({
        roles: ["admin", "manager"],
        branchId: updatedCustomer.branchId,
        title: "Customer Profile Updated",
        description: `Customer ${updatedCustomer.fullName}'s profile was updated by ${currentUser.name}.`,
        type: "System",
        excludeUserId: currentUser.id,
      });
    }

    // sync Better Auth password if provided
    if (dto.newPassword && dto.currentPassword) {
      await (auth.api as any).changePassword({
        headers: this.getWebHeaders(reqHeaders),
        body: {
          newPassword: dto.newPassword,
          currentPassword: dto.currentPassword,
          revokeOtherSessions: true,
        },
      });
    }

    return {
      message: "Customer updated successfully",
      updatedCustomer,
    };
  }

  async remove(id: string, reqHeaders: Record<string, any>) {
    const currentUser = await this.getCurrentUser(reqHeaders);

    const [existingCustomer] = await database
      .select({
        id: customers.id,
        branchId: customers.branchId,
        userId: customers.userId,
        fullName: customers.fullName,
      })
      .from(customers)
      .where(eq(customers.id, id));

    if (!existingCustomer) {
      throw new NotFoundException(`Customer with id ${id} not found`);
    }

    if (
      currentUser.role === "manager" &&
      existingCustomer.branchId !== currentUser.branchId
    ) {
      throw new ForbiddenException("You can only delete your own branch customers");
    }

    const [rentalCount] = await database
      .select({ count: count() })
      .from(rentals)
      .where(eq(rentals.customerId, id));

    if (rentalCount.count > 0) {
      throw new BadRequestException(
        "Customer cannot be deleted because related rentals exist"
      );
    }

    const [deletedCustomer] = await database
      .delete(customers)
      .where(eq(customers.id, id))
      .returning();

    // 2. Cascade delete to Users (Better Auth)
    if (existingCustomer.userId) {
      await database
        .delete(schema.session)
        .where(eq(schema.session.userId, existingCustomer.userId));

      await database
        .delete(schema.account)
        .where(eq(schema.account.userId, existingCustomer.userId));

      await database
        .delete(users)
        .where(eq(users.id, existingCustomer.userId));
    }

    // 🔔 NOTIFICATIONS
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: existingCustomer.branchId,
      title: "Customer Account Deleted",
      description: `Customer account ${existingCustomer.fullName} has been removed by ${currentUser.name}.`,
      type: "System",
      excludeUserId: currentUser.id,
    });

    return {
      message: "Customer deleted successfully",
      deletedCustomer,
    };
  }

  private generateCustomerCode() {
    // Same pattern style as rental display ID
    return `CUST-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  }
}