import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from "@nestjs/common";
import { Request } from "express";
import { PartRequestsService } from "./partrequests.service";
import { CreatePartRequestDto } from "./dto/create-part-request.dto";
import { UpdatePartRequestDto } from "./dto/update-part-request.dto";
import { ReviewPartRequestDto } from "./dto/review-part-request.dto";

import { RolesGuard } from "@/common/guards/roles.guard";
import { Roles } from "@/common/decorators/roles.decorator";
import { UseGuards } from "@nestjs/common";

@UseGuards(RolesGuard)
@Controller("api/part-requests")
export class PartRequestsController {
  constructor(private readonly partRequestsService: PartRequestsService) { }

  @Post()
  @Roles("technician", "admin", "manager")
  async create(@Req() req: Request, @Body() dto: CreatePartRequestDto) {
    return this.partRequestsService.create(req.headers, dto);
  }

  @Get("my")
  @Roles("technician", "admin", "manager")
  async findMy(@Req() req: Request) {
    return this.partRequestsService.findMy(req.headers);
  }

  @Get("my/:id")
  @Roles("technician", "admin", "manager")
  async findMyOne(@Req() req: Request, @Param("id") id: string) {
    return this.partRequestsService.findMyOne(req.headers, id);
  }

  @Patch("my/:id")
  @Roles("technician", "admin", "manager")
  async updateMy(
    @Req() req: Request,
    @Param("id") id: string,
    @Body() dto: UpdatePartRequestDto,
  ) {
    return this.partRequestsService.updateMy(req.headers, id, dto);
  }

  @Delete("my/:id")
  @Roles("technician", "admin", "manager")
  async deleteMy(@Req() req: Request, @Param("id") id: string) {
    return this.partRequestsService.deleteMy(req.headers, id);
  }

  @Get("manager")
  @Roles("manager", "admin")
  async findManager(@Req() req: Request) {
    return this.partRequestsService.findManager(req.headers);
  }

  @Patch("manager/:id/review")
  @Roles("manager", "admin")
  async review(
    @Req() req: Request,
    @Param("id") id: string,
    @Body() dto: ReviewPartRequestDto,
  ) {
    return this.partRequestsService.review(req.headers, id, dto);
  }

  @Post("replacement")
  @Roles("technician", "admin", "manager", "customer")
  async createReplacement(@Req() req: Request, @Body() dto: any) {
    return this.partRequestsService.createReplacement(req.headers, dto);
  }
}