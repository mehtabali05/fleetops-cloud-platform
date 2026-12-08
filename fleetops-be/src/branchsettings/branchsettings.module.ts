import { Module } from '@nestjs/common';
import { BranchSettingsService } from './branchsettings.service';
import { BranchSettingsController } from './branchsettings.controller';
import { NotificationsModule } from '@/notifications/notifications.module';

@Module({
  providers: [BranchSettingsService],
  controllers: [BranchSettingsController],
  imports: [NotificationsModule],
})
export class BranchSettingsModule {}
