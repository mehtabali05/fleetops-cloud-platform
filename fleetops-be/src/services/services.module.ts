import { Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServiceController } from './services.controller';
import { InvoicesModule } from '@/invoices/invoices.module';
import { NotificationsModule } from '@/notifications/notifications.module';

@Module({
  controllers: [ServiceController],
  providers: [ServicesService],
  imports: [InvoicesModule, NotificationsModule],
})
export class ServicesModule { }
