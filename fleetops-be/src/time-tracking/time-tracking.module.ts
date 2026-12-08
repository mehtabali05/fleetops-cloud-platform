import { Module } from '@nestjs/common';
import { TimeTrackingService } from './time-tracking.service';
import { TimeTrackingController } from './time-tracking.controller';
import { NotificationsModule } from '@/notifications/notifications.module';

@Module({
  providers: [TimeTrackingService],
  controllers: [TimeTrackingController],
  imports: [NotificationsModule],
})
export class TimeTrackingModule {}
