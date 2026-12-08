import { Module } from '@nestjs/common';
import { PartRequestsService } from './partrequests.service';
import { PartRequestsController } from './partrequests.controller';
import { NotificationsModule } from '@/notifications/notifications.module';
import { PartsInventoryModule } from '../partsinventory/partsinventory.module';

@Module({
  providers: [PartRequestsService],
  controllers: [PartRequestsController],
  imports: [NotificationsModule, PartsInventoryModule],
})
export class PartrequestsModule { }
