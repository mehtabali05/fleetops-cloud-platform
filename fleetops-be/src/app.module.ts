import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { ServeStaticModule } from "@nestjs/serve-static";
import { join } from "path";
import { AppController } from "./app.controller";
import { UserProfileController } from "@/controllers/user-profile.controller";
import { UserService } from "./services/user.service";
import { BranchModule } from "./branch/branch.module";
import { ServicesModule } from "./services/services.module";
import { PartsInventoryModule } from "./partsinventory/partsinventory.module";
import { RentalsModule } from "./rentals/rentals.module";
import { RvListingModule } from "./rvlisting/rvlisting.module";
import { UploadModule } from "./upload/upload.module";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from './users/users.module';
import { TechniciansModule } from './technicians/technicians.module';
import { CustomersModule } from './customers/customers.module';
import { BranchSettingsModule } from './branchsettings/branchsettings.module';
import { PartrequestsModule } from './partrequests/partrequests.module';
import { TimeTrackingModule } from './time-tracking/time-tracking.module';
import { InvoicesModule } from './invoices/invoices.module';
import { NotificationsModule } from './notifications/notifications.module';
import { CompanySettingsModule } from './company-settings/company-settings.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { SecurityModule } from './security/security.module';
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { APP_GUARD } from "@nestjs/core";
import { ObservabilityModule } from "./observability/observability.module";

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, "..", "public"),
      exclude: ["/api/(.*)"],
    }),
    ThrottlerModule.forRoot([{
      ttl: 60000, // 1 minute
      limit: 100, // 100 requests per minute
    }]),
    AuthModule,
    BranchModule,
    ServicesModule,
    PartsInventoryModule,
    RentalsModule,
    RvListingModule,
    UploadModule,
    UsersModule,
    TechniciansModule,
    CustomersModule,
    BranchSettingsModule,
    PartrequestsModule,
    TimeTrackingModule,
    InvoicesModule,
    NotificationsModule,
    CompanySettingsModule,
    AnalyticsModule,
    SecurityModule,
    ObservabilityModule
  ],
  controllers: [AppController, UserProfileController],
  providers: [
    UserService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule { }
