import { Module } from '@nestjs/common';
import { RvListingService } from './rvlisting.service';
import { RvListingController } from './rvlisting.controller';
import { UploadModule } from '../upload/upload.module';
import { NotificationsModule } from '@/notifications/notifications.module';

@Module({
  imports: [UploadModule, NotificationsModule],
  controllers: [RvListingController],
  providers: [RvListingService],
})
export class RvListingModule {}

