import { Module } from '@nestjs/common';
import { PartsInventoryService } from './partsinventory.service';
import { PartsInventoryController } from './partsinventory.controller';
import { UploadModule } from '../upload/upload.module';
import { NotificationsModule } from '@/notifications/notifications.module';

@Module({
  imports: [UploadModule, NotificationsModule],
  controllers: [PartsInventoryController],
  providers: [PartsInventoryService],
  exports: [PartsInventoryService],
})
export class PartsInventoryModule {}
