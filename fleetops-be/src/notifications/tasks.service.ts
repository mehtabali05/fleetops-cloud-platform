import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { database } from '@/configs/connection.config';
import { branches, notifications, rentals } from '@/schemas/schema';
import { eq, and, lt } from 'drizzle-orm';
import { NotificationsService } from '@/notifications/notifications.service';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(private readonly notificationsService: NotificationsService) { }

  // 1. Check for Overdue Rentals every day at midnight
  @Cron(CronExpression.EVERY_DAY_AT_10PM)
  async handleOverdueRentals() {
    this.logger.log('Checking for overdue rentals...');
    const now = new Date().toISOString().split('T')[0];

    const overdueRentals = await database.select().from(rentals).where(
      and(
        lt(rentals.returnDate, now),
        eq(rentals.status, 'active'),
        eq(rentals.isOverdueNotified, false)
      )
    );

    /*
    for (const rental of overdueRentals) {
      await database.transaction(async (tx) => {
        const displayId = this.toDisplayRentalId(rental.id);

        // 1. Double check within transaction to prevent race conditions
        const [latestRental] = await tx.select().from(rentals).where(eq(rentals.id, rental.id));
        if (!latestRental || latestRental.isOverdueNotified || latestRental.status !== 'active') return;

        // 2. Prevent duplicate notifications using relatedId
        const existing = await tx.query.notifications.findFirst({
          where: and(
            eq(notifications.relatedId, rental.id),
            eq(notifications.type, 'Rental'),
            eq(notifications.title, 'Overdue Rental Alert'),
          )
        });
        if (existing) {
          // If notification exists but isOverdueNotified was false, sync it
          await tx.update(rentals).set({ isOverdueNotified: true }).where(eq(rentals.id, rental.id));
          return;
        }

        // 3. Fetch branch info
        const [branchInfo] = await tx.select().from(branches).where(eq(branches.id, rental.branchId || ""));

        this.logger.warn(`Sending overdue alerts for Rental ${displayId}`);

        // 4. Notify Staff
        await this.notificationsService.notifyRoles({
          roles: ["admin", "manager"],
          branchId: rental.branchId,
          relatedId: rental.id,
          title: 'Overdue Rental Alert',
          description: `Rental ${displayId} is overdue and needs attention.`,
          adminDescription: `Rental ${displayId} is overdue at branch: ${branchInfo?.name || "N/A"}.`,
          type: 'Rental',
          preferenceKey: 'notifyOverdueReturn',
        });

        // 5. Notify Customer
        await this.notificationsService.notifyCustomer(rental.customerId!, {
          title: 'Overdue Rental Notice',
          description: `Your rental ${displayId} was due on ${rental.returnDate}. Please return the vehicle soon.`,
          type: 'Rental',
        });

        // 6. Mark as notified
        await tx.update(rentals).set({ isOverdueNotified: true }).where(eq(rentals.id, rental.id));
      });
    }
    */
  }

  // 2. Periodic Low Stock Check (in case it was missed during update)
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleLowStockCheck() {
    this.logger.log('Running daily low stock check...');
    // Implement if needed, but we already have it in the service
  }

  private toDisplayRentalId(id: string) {
    return `RNT-${id.slice(-6).toUpperCase()}`;
  }
}
