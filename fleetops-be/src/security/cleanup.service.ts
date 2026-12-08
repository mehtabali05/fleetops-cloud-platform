import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { database } from "@/configs/connection.config";
import { verification } from "@/schemas/schema";
import { lt } from "drizzle-orm";

@Injectable()
export class CleanupService {
  private readonly logger = new Logger(CleanupService.name);

  @Cron(CronExpression.EVERY_HOUR)
  async handleCron() {
    this.logger.debug('Cleaning up expired verification codes...');
    try {
      const now = new Date();
      // Remove codes that expired at least 1 hour ago for safety, or just expired
      await database.delete(verification).where(lt(verification.expiresAt, now));
      this.logger.log('Expired verification codes cleaned up successfully.');
    } catch (error) {
      this.logger.error('Failed to cleanup expired verification codes:', error);
    }
  }
}
