import { Controller, Get, Post, Body, UseGuards, Query } from "@nestjs/common";
import { SecurityPolicyService } from "./security-policy.service";
import { SystemLogsService } from "./system-logs.service";
import { RolesGuard } from "@/common/guards/roles.guard";
import { Roles } from "@/common/decorators/roles.decorator";

@Controller("api/security")
@UseGuards(RolesGuard)
export class SecurityController {
  constructor(
    private readonly securityPolicyService: SecurityPolicyService,
    private readonly systemLogsService: SystemLogsService
  ) {}

  @Get("settings")
  async getSettings() {
    return await this.securityPolicyService.getSettings();
  }

  @Post("settings")
  @Roles("admin")
  async updateSettings(@Body() dto: any) {
    await this.securityPolicyService.updateSettings(dto);
    return { message: "Security settings updated successfully" };
  }

  @Get("logs")
  @Roles("admin")
  async getLogs(@Query("search") search?: string) {
    return await this.systemLogsService.findAll({ search });
  }
}
