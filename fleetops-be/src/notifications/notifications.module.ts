import { Module } from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { NotificationsController } from "./notifications.controller";
import { TasksService } from "./tasks.service";
import { NotificationsGateway } from "./notifications.gateway";

@Module({
  providers: [NotificationsService, TasksService, NotificationsGateway],
  controllers: [NotificationsController],
  exports: [NotificationsService, NotificationsGateway],
})
export class NotificationsModule {}
