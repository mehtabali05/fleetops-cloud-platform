import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { AuthGuard } from "@/guards/auth.guard";
import { TimeTrackingService } from "./time-tracking.service";
import { ClockInDto } from "./dto/clock-in.dto";
import { ClockOutDto } from "./dto/clock-out.dto";

import { RolesGuard } from "@/common/guards/roles.guard";
import { Roles } from "@/common/decorators/roles.decorator";

@UseGuards(AuthGuard, RolesGuard)
@Controller("api/time-tracking")
export class TimeTrackingController {
  constructor(private readonly timeTrackingService: TimeTrackingService) { }

  @Get("current-shift")
  @Roles("technician", "admin", "manager")
  async getCurrentShift(@Req() req: Request) {
    return this.timeTrackingService.getCurrentShift(req.headers);
  }

  @Get("history")
  @Roles("technician", "admin", "manager")
  async getHistory(@Req() req: Request) {
    return this.timeTrackingService.getShiftHistory(req.headers);
  }

  @Post("clock-in")
  @Roles("technician", "admin", "manager")
  async clockIn(@Req() req: Request, @Body() dto: ClockInDto) {
    return this.timeTrackingService.clockIn(req.headers, dto.notes);
  }

  @Post("start-break")
  @Roles("technician", "admin", "manager")
  async startBreak(@Req() req: Request) {
    return this.timeTrackingService.startBreak(req.headers);
  }

  @Patch("end-break")
  @Roles("technician", "admin", "manager")
  async endBreak(@Req() req: Request) {
    return this.timeTrackingService.endBreak(req.headers);
  }

  @Patch("clock-out")
  @Roles("technician", "admin", "manager")
  async clockOut(@Req() req: Request, @Body() dto: ClockOutDto) {
    return this.timeTrackingService.clockOut(req.headers, dto.notes);
  }
}