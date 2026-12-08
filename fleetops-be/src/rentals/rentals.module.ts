import { Module } from "@nestjs/common";
import { RentalService } from "./rentals.service";
import { RentalController } from "./rentals.controller";
import { InvoicesModule } from "@/invoices/invoices.module";
import { NotificationsModule } from "@/notifications/notifications.module";

@Module({
  imports: [InvoicesModule, NotificationsModule],
  controllers: [RentalController],
  providers: [RentalService],
})
export class RentalsModule { }