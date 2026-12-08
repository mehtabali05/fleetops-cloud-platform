import { Module } from '@nestjs/common';
import { TechniciansController } from './technicians.controller';
import { TechniciansService } from './technicians.service';
import { NotificationsModule } from '@/notifications/notifications.module';

@Module({
  providers: [TechniciansService],
  controllers: [TechniciansController],
  imports: [NotificationsModule],
})
export class TechniciansModule {}
