import {
  Body,
  Controller,
  Get,
  Patch,
  Req,
  UseGuards,
} from "@nestjs/common";
import { BranchSettingsService } from "./branchsettings.service";
import { UpdateMySettingsDto } from "./dto/update-my-settings.dto";
import { AuthGuard } from "@/guards/auth.guard";

import { RolesGuard } from "@/common/guards/roles.guard";

@Controller("api/branch-settings")
@UseGuards(AuthGuard, RolesGuard)
export class BranchSettingsController {
  constructor(private readonly settingsService: BranchSettingsService) {}

  /**
   * Get logged-in manager profile
   */
  @Get("me")
  async getMyProfile(@Req() req: any) {
    return this.settingsService.getMyProfile(req.user);
  }

  /**
   * Update logged-in manager profile + password
   */
  @Patch("me")
  async updateMyProfile(
    @Body() dto: UpdateMySettingsDto,
    @Req() req: any,
  ) {
    return this.settingsService.updateMyProfile(dto, req.user, req.headers);
  }
}