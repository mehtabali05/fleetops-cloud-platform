import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { and, desc, eq, inArray, isNull } from "drizzle-orm";
import { database } from "@/configs/connection.config";
import {
  technicianShifts,
  technicianBreaks,
  technicianShiftEvents,
  users,
  // userSettings,
} from "@/schemas/schema";
import { auth } from "@/lib/auth";
import { NotificationsService } from "@/notifications/notifications.service";

@Injectable()
export class TimeTrackingService {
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
        status: users.status,
      })
      .from(users)
      .where(eq(users.id, session.user.id));

    if (!currentUser) {
      throw new UnauthorizedException("User not found");
    }

    if (currentUser.role !== "technician") {
      throw new ForbiddenException("Only technicians can access time tracking");
    }

    return currentUser;
  }

  private calculateMinutes(start: Date, end: Date) {
    return Math.max(0, Math.floor((end.getTime() - start.getTime()) / 60000));
  }

  async getCurrentShift(headers: Record<string, any>) {
    const currentUser = await this.getCurrentUser(headers);

    const [shift] = await database
      .select()
      .from(technicianShifts)
      .where(
        and(
          eq(technicianShifts.technicianId, currentUser.id),
          inArray(technicianShifts.status, ["active", "on_break"]),
        ),
      )
      .orderBy(desc(technicianShifts.createdAt));

    if (!shift) return null;

    const breaks = await database
      .select()
      .from(technicianBreaks)
      .where(eq(technicianBreaks.shiftId, shift.id))
      .orderBy(desc(technicianBreaks.createdAt));

    const events = await database
      .select()
      .from(technicianShiftEvents)
      .where(eq(technicianShiftEvents.shiftId, shift.id))
      .orderBy(desc(technicianShiftEvents.eventAt));

    const now = new Date();

    const totalBreakMinutes = breaks.reduce((sum, item) => {
      if (item.endedAt) {
        return sum + (item.durationMinutes || 0);
      }

      // live running break
      return sum + this.calculateMinutes(new Date(item.startedAt), now);
    }, 0);

    const totalShiftMinutes = this.calculateMinutes(new Date(shift.clockInAt), now);
    const totalWorkedMinutes = Math.max(0, totalShiftMinutes - totalBreakMinutes);

    const activeBreak = breaks.find((item) => !item.endedAt);

    return {
      ...shift,
      status: activeBreak ? "on_break" : "active",
      totalBreakMinutes,
      totalWorkedMinutes,
      breaks,
      events,
    };
  }

  async clockIn(headers: Record<string, any>, notes?: string) {
    const currentUser = await this.getCurrentUser(headers);

    const [existingActiveShift] = await database
      .select()
      .from(technicianShifts)
      .where(
        and(
          eq(technicianShifts.technicianId, currentUser.id),
          inArray(technicianShifts.status, ["active", "on_break"]),
        ),
      );

    if (existingActiveShift) {
      throw new BadRequestException("You are already clocked in");
    }

    const now = new Date();
    const shiftDate = now.toISOString().split("T")[0];

    const [shift] = await database
      .insert(technicianShifts)
      .values({
        technicianId: currentUser.id,
        branchId: currentUser.branchId,
        shiftDate,
        clockInAt: now,
        status: "active",
        notes,
      })
      .returning();

    await database.insert(technicianShiftEvents).values({
      shiftId: shift.id,
      technicianId: currentUser.id,
      type: "clock_in",
      label: "Clocked In",
      eventAt: now,
    });

    // 🔔 NOTIFICATIONS
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: currentUser.branchId,
      title: "Technician Clocked In",
      description: `Technician ${currentUser.name} has clocked in at ${currentUser.branchId ? 'their branch' : 'N/A'}.`,
      type: "System",
      preferenceKey: "notifyStaffClockInOut",
    });

    return shift;
  }

  async startBreak(headers: Record<string, any>) {
    const currentUser = await this.getCurrentUser(headers);

    const [shift] = await database
      .select()
      .from(technicianShifts)
      .where(
        and(
          eq(technicianShifts.technicianId, currentUser.id),
          eq(technicianShifts.status, "active"),
        ),
      )
      .orderBy(desc(technicianShifts.createdAt));

    if (!shift) {
      throw new BadRequestException("No active shift found");
    }

    const [activeBreak] = await database
      .select()
      .from(technicianBreaks)
      .where(
        and(
          eq(technicianBreaks.shiftId, shift.id),
          isNull(technicianBreaks.endedAt),
        ),
      );

    if (activeBreak) {
      throw new BadRequestException("Break already started");
    }

    const now = new Date();

    const [createdBreak] = await database
      .insert(technicianBreaks)
      .values({
        shiftId: shift.id,
        technicianId: currentUser.id,
        startedAt: now,
      })
      .returning();

    await database
      .update(technicianShifts)
      .set({
        status: "on_break",
        updatedAt: now,
      })
      .where(eq(technicianShifts.id, shift.id));

    await database.insert(technicianShiftEvents).values({
      shiftId: shift.id,
      technicianId: currentUser.id,
      type: "break_start",
      label: "Break Started",
      eventAt: now,
    });

    return createdBreak;
  }

  async endBreak(headers: Record<string, any>) {
    const currentUser = await this.getCurrentUser(headers);

    const [shift] = await database
      .select()
      .from(technicianShifts)
      .where(
        and(
          eq(technicianShifts.technicianId, currentUser.id),
          eq(technicianShifts.status, "on_break"),
        ),
      )
      .orderBy(desc(technicianShifts.createdAt));

    if (!shift) {
      throw new BadRequestException("No break is currently active");
    }

    const [activeBreak] = await database
      .select()
      .from(technicianBreaks)
      .where(
        and(
          eq(technicianBreaks.shiftId, shift.id),
          isNull(technicianBreaks.endedAt),
        ),
      );

    if (!activeBreak) {
      throw new BadRequestException("No active break found");
    }

    const now = new Date();
    const durationMinutes = this.calculateMinutes(
      new Date(activeBreak.startedAt),
      now,
    );

    const [updatedBreak] = await database
      .update(technicianBreaks)
      .set({
        endedAt: now,
        durationMinutes,
        updatedAt: now,
      })
      .where(eq(technicianBreaks.id, activeBreak.id))
      .returning();

    const breaks = await database
      .select()
      .from(technicianBreaks)
      .where(eq(technicianBreaks.shiftId, shift.id));

    const totalBreakMinutes = breaks.reduce(
      (sum, item) => sum + (item.durationMinutes || 0),
      0,
    );

    await database
      .update(technicianShifts)
      .set({
        status: "active",
        totalBreakMinutes,
        updatedAt: now,
      })
      .where(eq(technicianShifts.id, shift.id));

    await database.insert(technicianShiftEvents).values({
      shiftId: shift.id,
      technicianId: currentUser.id,
      type: "break_end",
      label: "Break Ended",
      eventAt: now,
    });

    return updatedBreak;
  }

  async clockOut(headers: Record<string, any>, notes?: string) {
    const currentUser = await this.getCurrentUser(headers);

    const [shift] = await database
      .select()
      .from(technicianShifts)
      .where(
        and(
          eq(technicianShifts.technicianId, currentUser.id),
          inArray(technicianShifts.status, ["active", "on_break"]),
        ),
      )
      .orderBy(desc(technicianShifts.createdAt));

    if (!shift) {
      throw new BadRequestException("No active shift found");
    }

    const now = new Date();

    const [activeBreak] = await database
      .select()
      .from(technicianBreaks)
      .where(
        and(
          eq(technicianBreaks.shiftId, shift.id),
          isNull(technicianBreaks.endedAt),
        ),
      );

    if (activeBreak) {
      const durationMinutes = this.calculateMinutes(
        new Date(activeBreak.startedAt),
        now,
      );

      await database
        .update(technicianBreaks)
        .set({
          endedAt: now,
          durationMinutes,
          updatedAt: now,
        })
        .where(eq(technicianBreaks.id, activeBreak.id));

      await database.insert(technicianShiftEvents).values({
        shiftId: shift.id,
        technicianId: currentUser.id,
        type: "break_end",
        label: "Break Ended",
        eventAt: now,
      });
    }

    const breaks = await database
      .select()
      .from(technicianBreaks)
      .where(eq(technicianBreaks.shiftId, shift.id));

    const totalBreakMinutes = breaks.reduce(
      (sum, item) => sum + (item.durationMinutes || 0),
      0,
    );

    const totalShiftMinutes = this.calculateMinutes(
      new Date(shift.clockInAt),
      now,
    );

    const totalWorkedMinutes = Math.max(0, totalShiftMinutes - totalBreakMinutes);

    const [updatedShift] = await database
      .update(technicianShifts)
      .set({
        clockOutAt: now,
        status: "completed",
        totalBreakMinutes,
        totalWorkedMinutes,
        notes: notes ?? shift.notes,
        updatedAt: now,
      })
      .where(eq(technicianShifts.id, shift.id))
      .returning();

    await database.insert(technicianShiftEvents).values({
      shiftId: updatedShift.id,
      technicianId: currentUser.id,
      type: "clock_out",
      label: "Clocked Out",
      eventAt: now,
    });

    // 🔔 NOTIFICATIONS
    await this.notificationsService.notifyRoles({
      roles: ["admin", "manager"],
      branchId: currentUser.branchId,
      title: "Technician Clocked Out",
      description: `Technician ${currentUser.name} has clocked out. Total worked: ${updatedShift.totalWorkedMinutes} mins.`,
      type: "System",
      preferenceKey: "notifyStaffClockInOut",
    });

    return updatedShift;
  }

  async getShiftHistory(headers: Record<string, any>) {
    const currentUser = await this.getCurrentUser(headers);

    return database
      .select()
      .from(technicianShifts)
      .where(eq(technicianShifts.technicianId, currentUser.id))
      .orderBy(desc(technicianShifts.createdAt));
  }
}