import { Injectable } from '@nestjs/common';
import { database } from '@/configs/connection.config';
import { rentals, services, partsInventory, partsRequests, rvListings, branches, users, notifications, customers, technicianShifts } from '@/schemas/schema';
import { eq, and, sql, desc, gte, lte } from 'drizzle-orm';
import { NotificationsService } from '@/notifications/notifications.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly notificationsService: NotificationsService) { }

  private buildFilters(tableDateCol: any, tableBranchCol: any, branchId?: string, startDate?: string, endDate?: string, isDateColumn: boolean = false) {
    const conditions: any[] = [];

    if (branchId && branchId !== "all" && branchId !== "") {
      conditions.push(eq(tableBranchCol, branchId));
    }

    if (startDate) {
      const sd = new Date(startDate);
      if (isDateColumn) {
        // For 'date' columns, use YYYY-MM-DD string
        conditions.push(sql`${tableDateCol} >= ${sd.toISOString().split('T')[0]}`);
      } else {
        conditions.push(gte(tableDateCol, sd));
      }
    }

    if (endDate) {
      const ed = new Date(endDate);
      if (isDateColumn) {
        conditions.push(sql`${tableDateCol} <= ${ed.toISOString().split('T')[0]}`);
      } else {
        ed.setHours(23, 59, 59, 999);
        conditions.push(lte(tableDateCol, ed));
      }
    }

    return conditions;
  }

  async getDashboardData(currentUser: any, year?: string) {
    const targetBranchId = currentUser.role === 'manager' ? currentUser.branchId : undefined;

    let endDateForTrend: string | undefined = undefined;
    if (year) {
      endDateForTrend = `${year}-12-31T23:59:59.999Z`;
    }

    const statsData = await this.calculateStats({ branchId: targetBranchId });

    // Calculate Monthly Revenue specifically (Current Month)
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const currentMonthStats = await this.calculateStats({ branchId: targetBranchId, startDate: startOfMonth });

    // Count Active Branches
    const activeBranchesList = await database.select().from(branches).where(eq(branches.status, 'active'));

    const trendData = await this.calculate12MonthTrend({ branchId: targetBranchId, endDate: endDateForTrend });

    // Fetch active/overdue rentals
    const activeRentalsData = await database
      .select({
        rentalId: rentals.id,
        customer: customers.fullName,
        branch: branches.name,
        rvType: rvListings.category,
        status: rentals.status,
        returnDate: rentals.returnDate,
      })
      .from(rentals)
      .innerJoin(customers, eq(rentals.customerId, customers.id))
      .innerJoin(branches, eq(rentals.branchId, branches.id))
      .innerJoin(rvListings, eq(rentals.rvListingId, rvListings.id))
      .where(
        and(
          sql`${rentals.status} IN ('active', 'pending', 'confirmed')`,
          targetBranchId ? eq(rentals.branchId, targetBranchId) : undefined
        )
      )
      .orderBy(desc(rentals.createdAt))
      .limit(10);

    const today = new Date();
    const formattedRentals = activeRentalsData.map(r => {
      const isOverdue = r.status === 'active' && r.returnDate && new Date(r.returnDate) < today;
      return {
        rentalId: r.rentalId,
        customer: r.customer,
        branch: r.branch,
        rvType: r.rvType,
        status: isOverdue ? 'Overdue' : (r.status ? (r.status.charAt(0).toUpperCase() + r.status.slice(1)) : 'N/A'),
        returnDate: r.returnDate ? new Date(r.returnDate).toLocaleDateString() : 'N/A',
      };
    });

    // Alerts targeted to user (Only Low Inventory and Overdue)
    const alerts = await database
      .select({
        id: notifications.id,
        title: notifications.title,
        description: notifications.description,
        type: notifications.type,
        createdAt: notifications.createdAt,
      })
      .from(notifications)
      .where(eq(notifications.userId, currentUser.id))
      .orderBy(desc(notifications.createdAt))
      .limit(15);

    const formattedAlerts = alerts
      .filter(a =>
        a.title.toLowerCase().includes('low') ||
        a.title.toLowerCase().includes('stock') ||
        a.title.toLowerCase().includes('overdue')
      )
      .slice(0, 8)
      .map(a => {
        let uiType: 'error' | 'warning' | 'info' = 'info';
        if (a.title.toLowerCase().includes('low') || a.title.toLowerCase().includes('stock')) uiType = 'error';
        else if (a.title.toLowerCase().includes('overdue')) uiType = 'warning';

        return {
          id: a.id,
          type: uiType,
          title: a.title,
          description: a.description,
          timestamp: a.createdAt ? new Date(a.createdAt).toLocaleString() : new Date().toLocaleString(),
        };
      });

    return {
      stats: [
        {
          label: "Total Rentals",
          value: statsData.rentalCount.toLocaleString(),
          change: "+12.5%",
          isPositive: true,
          icon: "TrendingUp",
          iconBg: "bg-[#44c6ee]",
          changeLabel: "vs last month",
        },
        {
          label: "Active Branches",
          value: activeBranchesList.length.toString(),
          change: "+2 new",
          isPositive: true,
          icon: "Activity",
          iconBg: "bg-[#F89B33]",
          changeLabel: "vs last month",
        },
        {
          label: "Service Requests",
          value: statsData.serviceCount.toLocaleString(),
          change: "-8.2%",
          isPositive: false,
          icon: "Wrench",
          iconBg: "bg-[#44C6EE]",
          changeLabel: "vs last month",
        },
        {
          label: "Monthly Revenue",
          value: `$${(currentMonthStats.totalRevenue / 1000).toFixed(1)}K`,
          change: "+18.7%",
          isPositive: true,
          icon: "DollarSign",
          iconBg: "bg-[#F89B33]",
          changeLabel: "vs last month",
        },
      ],
      revenueTrend: trendData,
      recentAlerts: formattedAlerts,
      activeRentals: formattedRentals,
    };
  }

  async getBranchDashboardData(currentUser: any) {
    const targetBranchId = currentUser.role === 'manager' ? currentUser.branchId : undefined;

    // 1. Statistics
    const statsData = await this.calculateStats({ branchId: targetBranchId });
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const currentMonthStats = await this.calculateStats({ branchId: targetBranchId, startDate: startOfMonth });

    const totalParts = await database.select().from(partsInventory).where(
      targetBranchId ? eq(partsInventory.branchId, targetBranchId) : undefined
    );
    const lowStockPartsCount = totalParts.filter(p => p.quantity <= (p.reorder || 0)).length;

    // 2. Rentals Overview
    const rentalsList = await database
      .select({
        id: rentals.id,
        category: rvListings.category,
        user: customers.fullName,
        status: rentals.status,
        startDate: rentals.startDate,
        endDate: rentals.returnDate,
      })
      .from(rentals)
      .innerJoin(customers, eq(rentals.customerId, customers.id))
      .innerJoin(rvListings, eq(rentals.rvListingId, rvListings.id))
      .where(targetBranchId ? eq(rentals.branchId, targetBranchId) : undefined)
      .orderBy(desc(rentals.createdAt))
      .limit(10);

    const rentalStats = [
      { label: "Total Rentals", value: statsData.rentalCount, icon: "Bus", color: "cyan" },
      { label: "Active Rentals", value: statsData.activeRentalsCount, icon: "Box", color: "orange" },
      { label: "Pending", value: rentalsList.filter(r => r.status === 'pending').length, icon: "Clock", color: "blue" },
      { label: "Upcoming", value: rentalsList.filter(r => r.status === 'confirmed').length, icon: "Calendar", color: "yellow" },
    ];

    // 3. Service Jobs Overview (Only non-completed)
    const servicesList = await database
      .select({
        id: services.id,
        vehicle: rvListings.name,
        issue: services.jobDescription,
        technician: users.name,
        status: services.status,
        priority: services.priority,
      })
      .from(services)
      .innerJoin(rvListings, eq(services.rvListingId, rvListings.id))
      .leftJoin(users, eq(services.technicianId, users.id))
      .where(
        and(
          targetBranchId ? eq(services.branchId, targetBranchId) : undefined,
          sql`${services.status} != 'completed'`
        )
      )
      .orderBy(desc(services.createdAt))
      .limit(10);

    const serviceStats = [
      { label: "Total services", value: statsData.serviceCount, icon: "CheckCircle", color: "cyan" },
      { label: "Waiting Parts", value: servicesList.filter(s => s.status === 'waiting_parts').length, icon: "Hexagon", color: "orange" },
      { label: "In Progress", value: servicesList.filter(s => s.status === 'in_progress').length, icon: "Clock", color: "blue" },
      { label: "Assigned Techs", value: new Set(servicesList.map(s => s.technician).filter(Boolean)).size, icon: "Wrench", color: "yellow" },
    ];

    // 4. Technician Activity (Robust)
    const branchTechs = await database.select().from(users).where(
      and(
        eq(users.role, 'technician'),
        targetBranchId ? eq(users.branchId, targetBranchId) : undefined
      )
    );

    const todayDate = new Date().toISOString().split('T')[0];
    const techShifts = await database.select().from(technicianShifts).where(
      eq(technicianShifts.shiftDate, todayDate)
    ).orderBy(desc(technicianShifts.clockInAt));

    const techActivity = branchTechs.map(tech => {
      const shift = techShifts.find(s => s.technicianId === tech.id);
      const techJobs = servicesList.filter(s => s.technician === tech.name && s.status === 'in_progress');

      let status = 'Clocked Out';
      let task = 'N/A';
      let clockTime = 'N/A';

      if (shift && !shift.clockOutAt) {
        if (shift.status === 'on_break') {
          status = 'On Break';
          task = 'On Break';
        } else if (techJobs.length > 0) {
          status = 'Working';
          task = `${techJobs[0].id.slice(-4).toUpperCase()} - ${techJobs[0].issue}`;
        } else {
          status = 'Available';
          task = 'Waiting for task';
        }
        clockTime = shift.clockInAt ? new Date(shift.clockInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A';
      } else if (shift && shift.clockOutAt) {
        status = 'Clocked Out';
        clockTime = `Out: ${new Date(shift.clockOutAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      }

      return {
        id: tech.id,
        name: tech.name,
        task: task,
        clockedIn: clockTime,
        status: status,
      };
    });

    // 5. Recent Alerts
    const alerts = await database
      .select({
        id: notifications.id,
        title: notifications.title,
        description: notifications.description,
        type: notifications.type,
        createdAt: notifications.createdAt,
      })
      .from(notifications)
      .where(eq(notifications.userId, currentUser.id))
      .orderBy(desc(notifications.createdAt))
      .limit(10);

    return {
      stats: [
        {
          label: "Active Rentals",
          value: statsData.activeRentalsCount.toLocaleString(),
          change: "+12.5%",
          isPositive: true,
          icon: "TrendingUp",
          iconBg: "bg-[#44c6ee]",
          changeLabel: "vs last month",
        },
        {
          label: "Service Jobs in Progress",
          value: servicesList.filter(s => s.status === 'in_progress').length.toString(),
          change: "+2 new",
          isPositive: true,
          icon: "TbActivityHeartbeat",
          iconBg: "bg-[#F89B33]",
          changeLabel: "vs last month",
        },
        {
          label: "Parts Low in Stock",
          value: lowStockPartsCount.toString(),
          change: "-8.2%",
          isPositive: false,
          icon: "serviceIcon",
          iconBg: "bg-[#44C6EE]",
        },
        {
          label: "Monthly Branch Revenue",
          value: `$${(currentMonthStats.totalRevenue / 1000).toFixed(1)}K`,
          change: "+18.7%",
          isPositive: true,
          icon: "BiDollar",
          iconBg: "bg-[#F89B33]",
        },
      ],
      rentals: {
        stats: rentalStats,
        items: rentalsList.map(r => ({
          ...r,
          id: `RNT-${r.id.slice(-4).toUpperCase()}`,
          status: r.status ? (r.status.charAt(0).toUpperCase() + r.status.slice(1)) : 'Active',
          startDate: r.startDate ? new Date(r.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A',
          endDate: r.endDate ? new Date(r.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A',
        })),
      },
      services: {
        stats: serviceStats,
        items: servicesList.map(s => ({
          ...s,
          id: `SVC-${s.id.slice(-4).toUpperCase()}`,
          status: s.status ? (s.status.charAt(0).toUpperCase() + s.status.slice(1).replace('_', ' ')) : 'Pending',
        })),
      },
      technicians: techActivity,
      alerts: alerts.map(a => ({
        id: a.id,
        type: a.title.toLowerCase().includes('low') ? 'error' : 'info',
        title: a.title,
        description: a.description,
        timestamp: a.createdAt ? new Date(a.createdAt).toLocaleString() : 'Just now',
      })),
    };
  }

  async markAlertAsRead(id: string) {
    await this.notificationsService.markAsRead(id);
    return { success: true };
  }

  async getReportsData(currentUser: any, filters: { branchId?: string, startDate?: string, endDate?: string }) {
    try {

      // Determine effective branchId
      let branchId: string | undefined = undefined;
      if (currentUser.role === 'manager') {
        branchId = currentUser.branchId || undefined;
      } else if (filters.branchId && filters.branchId !== 'all') {
        branchId = filters.branchId;
      }

      const { startDate, endDate } = filters;

      const statsData = await this.calculateStats({ branchId, startDate, endDate });

      // Trend data should be independent of date filters as requested.
      // Anchor trend data at current Date or endDate? 
      // User: "Revenue Trend (Last 12 Months) data always display 12 month data and not linked with filter"
      // So we ignore endDate here as well for trend to keep it consistent as 'Latest 12 Months'.
      const trendData = await this.calculate12MonthTrend({
        branchId: branchId === 'all' ? undefined : branchId,
        endDate: undefined // Always latest 12 months
      });

      // Financial Summary and Branch Performance respect filters
      const [financialSummary, branchPerformance] = await Promise.all([
        this.calculateFinancialSummary({ branchId, startDate, endDate }),
        this.calculateBranchPerformance({ startDate, endDate, selectedBranchId: branchId })
      ]);

      const pieData = [
        { name: "Rentals", value: statsData.rentalRevenue, color: "#ef4444" },
        { name: "Services", value: statsData.serviceRevenue, color: "#10b981" },
        { name: "Parts", value: statsData.partsRevenue, color: "#fb923c" },
        { name: "RV Sales", value: statsData.rvSalesRevenue, color: "#a855f7" },
      ];

      return {
        stats: [
          {
            label: "Rentals Revenue",
            value: `$${statsData.rentalRevenue.toLocaleString()}`,
            change: "+12.5%",
            isPositive: true,
            icon: "DollarSign",
            iconBg: "bg-cyan-400",
            changeLabel: "vs last period",
          },
          {
            label: "RV Sales Revenue",
            value: `$${statsData.rvSalesRevenue.toLocaleString()}`,
            change: "+12.5%",
            isPositive: true,
            icon: "DollarSign",
            iconBg: "bg-orange-400",
            changeLabel: "vs last period",
          },
          {
            label: "Service Revenue",
            value: `$${statsData.serviceRevenue.toLocaleString()}`,
            change: "+12.5%",
            isPositive: true,
            icon: "DollarSign",
            iconBg: "bg-cyan-400",
            changeLabel: "vs last period",
          },
          {
            label: "Parts Revenue",
            value: `$${statsData.partsRevenue.toLocaleString()}`,
            change: "+12.5%",
            isPositive: true,
            icon: "DollarSign",
            iconBg: "bg-orange-400",
            changeLabel: "vs last period",
          },
        ],
        revenueTrend: trendData,
        revenueBreakdown: pieData,
        branchPerformance: branchPerformance,
        financialSummary: financialSummary,
      }
    } catch (error) {
      console.error("Error fetching reports data:", error);
      throw error;
    }
  }

  private async calculateStats({ branchId, startDate, endDate }: { branchId?: string, startDate?: string, endDate?: string }) {
    const commonFilters = this.buildFilters(rentals.createdAt, rentals.branchId, branchId, startDate, endDate, false);

    // 1. Rentals
    const [rRes] = await database.select({
      revenue: sql<string>`SUM(CAST(${rentals.totalAmount} AS NUMERIC))`,
      count: sql<number>`COUNT(*)`
    }).from(rentals).where(
      and(
        sql`${rentals.status} != 'canceled'`,
        ...commonFilters
      )
    );
    const rentalRevenue = Number(rRes?.revenue) || 0;
    const rentalCount = Number(rRes?.count) || 0;

    // Active rentals count
    const [activeRRes] = await database.select({ count: sql<number>`COUNT(*)` }).from(rentals).where(
      and(
        eq(rentals.status, 'active'),
        ...(branchId ? [eq(rentals.branchId, branchId)] : [])
      )
    );

    // 2. Services
    const [sRes] = await database.select({
      revenue: sql<string>`SUM(CAST(${services.cost} AS NUMERIC))`,
      count: sql<number>`COUNT(*)`
    }).from(services).where(
      and(
        sql`${services.status} != 'cancelled'`,
        ...this.buildFilters(services.createdAt, services.branchId, branchId, startDate, endDate, false)
      )
    );
    const serviceRevenue = Number(sRes?.revenue) || 0;
    const serviceCount = Number(sRes?.count) || 0;

    // 3. RV Sales
    const [rvRes] = await database.select({
      revenue: sql<string>`SUM(CAST(${rvListings.price} AS NUMERIC))`
    }).from(rvListings).where(
      and(
        eq(rvListings.status, 'sold'),
        ...this.buildFilters(rvListings.saleDate, rvListings.branchId, branchId, startDate, endDate, true)
      )
    );
    const rvSalesRevenue = Number(rvRes?.revenue) || 0;

    // 4. Parts
    const [pRes] = await database.select({
      revenue: sql<string>`SUM(CAST(${partsInventory.salePrice} AS NUMERIC) * ${partsRequests.quantity})`
    }).from(partsRequests)
      .innerJoin(partsInventory, eq(partsRequests.partInventoryId, partsInventory.id))
      .where(
        and(
          eq(partsRequests.status, 'approved'),
          ...this.buildFilters(partsRequests.createdAt, partsRequests.branchId, branchId, startDate, endDate, false)
        )
      );
    const partsRevenue = Number(pRes?.revenue) || 0;

    // New Customers count
    let cQuery = database.select({ count: sql<number>`COUNT(*)` }).from(customers).where(
      and(
        ...this.buildFilters(customers.createdAt, customers.branchId, branchId, startDate, endDate)
      )
    );
    const [cRes] = await cQuery;

    const [bRes] = await database.select({ count: sql<number>`COUNT(*)` }).from(branches).where(eq(branches.status, 'active'));

    return {
      rentalRevenue: Number(rentalRevenue),
      serviceRevenue: Number(serviceRevenue),
      rvSalesRevenue: Number(rvSalesRevenue),
      partsRevenue: Number(partsRevenue),
      totalRevenue: Number(rentalRevenue) + Number(serviceRevenue) + Number(rvSalesRevenue) + Number(partsRevenue),
      rentalCount: Number(rentalCount),
      activeRentalsCount: Number(activeRRes?.count || 0),
      serviceCount: Number(serviceCount),
      newCustomersCount: Number(cRes?.count || 0),
      branchCount: Number(bRes?.count || 0),
    };
  }

  private async calculate12MonthTrend({ branchId, endDate }: { branchId?: string, endDate?: string }) {
    const now = endDate ? new Date(endDate) : new Date();
    const months = [];

    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        d,
        start: new Date(d.getFullYear(), d.getMonth(), 1).toISOString(),
        end: new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999).toISOString()
      });
    }

    const results = await Promise.all(months.map(m => this.calculateStats({ branchId, startDate: m.start, endDate: m.end })));

    return months.map((m, i) => ({
      month: m.d.toLocaleString('default', { month: 'short' }) + ` '${m.d.getFullYear().toString().slice(2)}`,
      rentals: results[i].rentalRevenue,
      services: results[i].serviceRevenue,
      parts: results[i].partsRevenue,
      rvSales: results[i].rvSalesRevenue,
      totalRevenue: results[i].totalRevenue,
    }));
  }

  private async calculateBranchPerformance({ startDate, endDate, selectedBranchId }: { startDate?: string, endDate?: string, selectedBranchId?: string }) {
    const conditions: any[] = [];
    if (selectedBranchId && selectedBranchId !== "all" && selectedBranchId !== undefined) {
      conditions.push(eq(branches.id, selectedBranchId));
    }
    const allBranches = await database.select().from(branches).where(conditions.length > 0 ? and(...conditions) : undefined);
    const results = [];

    // Process in parallel to speed up 
    const statsPromises = allBranches.map(b => this.calculateStats({ branchId: b.id, startDate, endDate }));
    const stats = await Promise.all(statsPromises);

    for (let i = 0; i < allBranches.length; i++) {
      const b = allBranches[i];
      const bStats = stats[i];
      results.push({
        id: b.id,
        branch: b.name,
        rentals: bStats.rentalRevenue,
        services: bStats.serviceRevenue,
        parts: bStats.partsRevenue,
        rvSales: bStats.rvSalesRevenue,
        total: bStats.totalRevenue,
      });
    }
    return results.sort((a, b) => b.total - a.total).slice(0, 10);
  }

  private async calculateFinancialSummary({ branchId, startDate, endDate }: { branchId?: string, startDate?: string, endDate?: string }) {
    const start = startDate ? new Date(startDate) : new Date();
    if (!startDate) start.setFullYear(start.getFullYear() - 1); // Default to 1 year back
    const end = endDate ? new Date(endDate) : new Date();

    const months = [];
    let current = new Date(start.getFullYear(), start.getMonth(), 1);
    const stopMatch = new Date(end.getFullYear(), end.getMonth(), 1);

    while (current <= stopMatch) {
      const d = new Date(current);
      months.push({
        d,
        start: new Date(d.getFullYear(), d.getMonth(), 1).toISOString(),
        end: new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999).toISOString()
      });
      current.setMonth(current.getMonth() + 1);
      if (months.length > 24) break; // Safety limit
    }

    const results = await Promise.all(months.map(m => this.calculateStats({ branchId, startDate: m.start, endDate: m.end })));

    return months.map((m, i) => ({
      id: i.toString(),
      month: m.d.toLocaleString('default', { month: 'long', year: 'numeric' }),
      rentals: results[i].rentalRevenue,
      services: results[i].serviceRevenue,
      parts: results[i].partsRevenue,
      rvSales: results[i].rvSalesRevenue,
      total: results[i].totalRevenue,
    })).reverse();
  }

  async getTopPerformingBranches(currentUser: any, period?: string) {
    const targetBranchId = currentUser.role === 'manager' ? currentUser.branchId : undefined;

    const end = new Date();
    const start = new Date();

    switch (period) {
      case 'last-month':
        // Last full month
        start.setMonth(start.getMonth() - 1, 1);
        end.setMonth(end.getMonth(), 0); // Last day of previous month
        break;
      case 'this-year':
        start.setMonth(0, 1); // Jan 1st
        break;
      case 'this-month':
      default:
        start.setMonth(start.getMonth(), 1); // 1st of current month
        break;
    }

    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    const performance = await this.calculateBranchPerformance({
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      selectedBranchId: targetBranchId
    });

    return performance.slice(0, 5).map(b => ({
      city: b.branch.split(" ")[0],
      rentals: b.rentals,
      total: b.total
    }));
  }

  async deleteAlert(id: string) {
    await this.notificationsService.deleteNotification(id);
    return { success: true };
  }
}
