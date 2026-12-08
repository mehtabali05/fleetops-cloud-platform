import { Controller, Get, Patch, Delete, Param, UseGuards, Req } from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { AuthGuard } from "@/guards/auth.guard";

@Controller("api/notifications")
@UseGuards(AuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) { }

  @Get()
  async getNotifications(@Req() req: any) {
    const userId = req.user?.id;
    if (!userId) return [];
    return this.notificationsService.getNotifications(userId);
  }

  @Patch(":id/read")
  async markAsRead(@Param("id") id: string) {
    return this.notificationsService.markAsRead(id);
  }

  @Delete(":id")
  async deleteNotification(@Param("id") id: string) {
    return this.notificationsService.deleteNotification(id);
  }
}
