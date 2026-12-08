import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { database } from '@/configs/connection.config';
import { branches, rentals, services, users, partsRequests, partsInventory, rvListings } from '@/schemas/schema';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import { alias } from 'drizzle-orm/pg-core';
import { eq, sql, and, or, ilike, desc } from 'drizzle-orm';

@Injectable()
export class BranchService {


  // CREATE BRANCH
  async create(data: CreateBranchDto) {
    // 1. Convert empty strings to null for optional relationships
    if (data.branchManagerId === "") data.branchManagerId = null;
    if (data.technicianId === "") data.technicianId = null;

    const [branch] = await database
      .insert(branches)
      .values(data)
      .returning();

    // 2. Sync branchId to the assigned manager/technician in users table
    if (branch.branchManagerId) {
      await database
        .update(users)
        .set({ branchId: branch.id })
        .where(eq(users.id, branch.branchManagerId));
    }

    if (branch.technicianId) {
      await database
        .update(users)
        .set({ branchId: branch.id })
        .where(eq(users.id, branch.technicianId));
    }

    return branch;
  }


  private async resolveManagerBranchId(currentUser: any): Promise<string | null> {
    if (currentUser.branchId) return currentUser.branchId;
    if (!currentUser.id) return null;
    const [u] = await database
      .select({ branchId: users.branchId })
      .from(users)
      .where(eq(users.id, currentUser.id));
    return u?.branchId ?? null;
  }

  async findAll(currentUser: any, query?: { search?: string; status?: string }) {

    const conditions = [];

    if (currentUser.role === "manager") {
      const branchId = await this.resolveManagerBranchId(currentUser);
      if (branchId) conditions.push(eq(branches.id, branchId));
    }

    if (query?.status && query.status !== "all") {
      conditions.push(eq(branches.status, query.status.toLowerCase() as any));
    }

    if (query?.search) {
      const searchPattern = `%${query.search}%`;
      conditions.push(
        or(
          ilike(sql`coalesce(${branches.name}, '')`, searchPattern),
          ilike(sql`coalesce(${branches.code}, '')`, searchPattern),
          ilike(sql`coalesce(${branches.city}, '')`, searchPattern)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    return await database
      .select({
        id: branches.id,
        name: branches.name,
        code: branches.code,
        status: branches.status,
        city: branches.city,
        state: branches.state,
        accessRentals: branches.accessRentals,
        accessSales: branches.accessSales,
        accessServiceAndMaintenance: branches.accessServiceAndMaintenance,
        accessPartInventory: branches.accessPartInventory,
        totalRentals: sql<number>`CAST(count(distinct ${rentals.id}) AS INTEGER)`.as("total_rentals"),
        activeServices: sql<number>`CAST(count(distinct ${services.id}) filter (where ${services.status} = 'in_progress') AS INTEGER)`.as("active_services"),
        revenue: sql<string>`
          COALESCE((SELECT SUM(${rentals.totalAmount}) FROM ${rentals} WHERE ${rentals.branchId} = ${branches.id}), 0) +
          COALESCE((SELECT SUM(${services.cost}) FROM ${services} WHERE ${services.branchId} = ${branches.id}), 0) +
          COALESCE((SELECT SUM(${rvListings.price}) FROM ${rvListings} WHERE ${rvListings.branchId} = ${branches.id} AND ${rvListings.status} = 'sold'), 0) +
          COALESCE((
            SELECT SUM(${partsInventory.salePrice} * ${partsRequests.quantity})
            FROM ${partsRequests}
            JOIN ${partsInventory} ON ${partsRequests.partInventoryId} = ${partsInventory.id}
            WHERE ${partsRequests.branchId} = ${branches.id} AND ${partsRequests.status} = 'approved'
          ), 0)
        `.as("revenue"),
        partsSales: sql<string>`
          COALESCE((
            SELECT SUM(${partsInventory.salePrice} * ${partsRequests.quantity})
            FROM ${partsRequests}
            JOIN ${partsInventory} ON ${partsRequests.partInventoryId} = ${partsInventory.id}
            WHERE ${partsRequests.branchId} = ${branches.id} AND ${partsRequests.status} = 'approved'
          ), 0)
        `.as("parts_sales"),
      })
      .from(branches)
      .leftJoin(rentals, eq(rentals.branchId, branches.id))
      .leftJoin(services, eq(services.branchId, branches.id))
      .where(whereClause)
      .groupBy(branches.id)
      .orderBy(desc(branches.createdAt));
  }

  async findOne(id: string, currentUser: any) {

    if (currentUser.role === "manager") {
      const branchId = await this.resolveManagerBranchId(currentUser);
      if (branchId !== id) throw new ForbiddenException("You can only view your own branch");
    }

    const manager = alias(users, "manager");
    const technician = alias(users, "technician");

    const [branch] = await database
      .select({
        id: branches.id,
        name: branches.name,
        code: branches.code,
        status: branches.status,
        streetAddress: branches.streetAddress,
        city: branches.city,
        state: branches.state,
        zipCode: branches.zipCode,
        phoneNumber: branches.phoneNumber,
        emailAddress: branches.emailAddress,
        branchManager: {
          id: manager.id,
          name: manager.name,
        },
        technician: {
          id: technician.id,
          name: technician.name,
        },
        accessRentals: branches.accessRentals,
        accessSales: branches.accessSales,
        accessServiceAndMaintenance: branches.accessServiceAndMaintenance,
        accessPartInventory: branches.accessPartInventory,
      })
      .from(branches)
      .leftJoin(manager, eq(branches.branchManagerId, manager.id))
      .leftJoin(technician, eq(branches.technicianId, technician.id))
      .where(eq(branches.id, id));

    if (!branch) throw new NotFoundException("Branch not found");

    return branch;
  }

  // UPDATE BRANCH
  async update(id: string, data: UpdateBranchDto) {
    // 1. Convert empty strings to null for optional relationships
    if (data.branchManagerId === "") data.branchManagerId = null;
    if (data.technicianId === "") data.technicianId = null;

    const [branch] = await database
      .update(branches)
      .set(data)
      .where(eq(branches.id, id))
      .returning();

    if (!branch) {
      throw new NotFoundException("Branch not found");
    }

    // 2. Sync branchId to the assigned manager/technician in users table
    if (data.branchManagerId) {
      await database
        .update(users)
        .set({ branchId: branch.id })
        .where(eq(users.id, data.branchManagerId));
    }

    if (data.technicianId) {
      await database
        .update(users)
        .set({ branchId: branch.id })
        .where(eq(users.id, data.technicianId));
    }

    return branch;
  }

  // DELETE BRANCH
  async remove(id: string) {
    const [branch] = await database
      .delete(branches)
      .where(eq(branches.id, id))
      .returning();

    if (!branch) {
      throw new NotFoundException("Branch not found");
    }
    return branch;
  }
}