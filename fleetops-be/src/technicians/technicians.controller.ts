import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { TechniciansService } from "./technicians.service";
import { CreateTechnicianDto } from "./dto/create-technician.dto";
import { UpdateTechnicianDto } from "./dto/update-technician.dto";
import { AuthGuard } from "@/guards/auth.guard";

@UseGuards(AuthGuard)
@Controller("api/technicians")
export class TechniciansController {
  constructor(private readonly techniciansService: TechniciansService) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateTechnicianDto, @Req() req: Request) {
    return await this.techniciansService.create(dto, req.headers);
  }

  @Get()
  async findAll(@Req() req: Request) {
    return await this.techniciansService.findAll(req.headers, req.query as any);
  }

  @Get(":id")
  async findOne(@Param("id") id: string, @Req() req: Request) {
    return await this.techniciansService.findOne(id, req.headers);
  }

  @Patch(":id")
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateTechnicianDto,
    @Req() req: Request,
  ) {
    return await this.techniciansService.update(id, dto, req.headers);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.OK)
  async remove(@Param("id") id: string, @Req() req: Request) {
    return await this.techniciansService.remove(id, req.headers);
  }
}