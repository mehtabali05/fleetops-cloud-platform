import {
  Body,
  Controller,
  Get,
  Patch,
  UseGuards,
  ForbiddenException,
  Req,
} from "@nestjs/common";
import { CompanySettingsService } from "./company-settings.service";
import { UpdateCompanySettingsDto } from "./dto/update-company-settings.dto";
import { AuthGuard } from "@/guards/auth.guard";
import { auth } from "@/lib/auth";
import { Request } from "express";

@Controller("api/company-settings")
export class CompanySettingsController {
  constructor(private readonly settingsService: CompanySettingsService) {}

  @Get()
  async getSettings() {
    return this.settingsService.getSettings();
  }

  @UseGuards(AuthGuard)
  @Patch()
  async updateSettings(
    @Body() dto: UpdateCompanySettingsDto,
    @Req() req: Request,
  ) {
    const session = await auth.api.getSession({
      headers: req.headers as any,
    });

    if (session?.user?.role !== "admin") {
      throw new ForbiddenException("Only administrators can update company settings");
    }

    const { id, createdAt, updatedAt, ...updateData } = dto;
    return this.settingsService.updateSettings(updateData);
  }
}
