import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Req,
  UseGuards,
  Query,
} from "@nestjs/common";
import { Request } from "express";
import { ServicesService } from "./services.service";
import { CreateServiceDto } from "./dto/create-service.dto";
import { UpdateServiceDto } from "./dto/update-service.dto";
import { UpdateServiceStatusDto } from "./dto/update-service-status.dto";
import { RolesGuard } from "@/common/guards/roles.guard";
import { Roles } from "@/common/decorators/roles.decorator";

@UseGuards(RolesGuard)
@Controller("api/services")
export class ServiceController {
  constructor(private readonly servicesService: ServicesService) { }

  // CREATE SERVICE
  @Post()
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateServiceDto, @Req() req: Request) {
    return this.servicesService.create(dto, req.headers);
  }

  // GET ALL SERVICES
  @Get()
  @Roles("admin", "manager")
  async findAll(@Query() query: { search?: string; status?: string; branchId?: string }, @Req() req: Request) {
    return this.servicesService.findAll(req.headers, query);
  }

  // GET MY JOBS STATS FOR TECHNICIAN
  @Get("my-jobs/stats")
  @Roles("technician", "admin", "manager")
  async getMyJobsStats(@Req() req: Request) {
    return this.servicesService.getMyJobsStats(req.headers);
  }

  // GET MY JOBS FOR TECHNICIAN
  @Get("my-jobs")
  @Roles("technician", "admin", "manager")
  async findMyJobs(@Req() req: Request) {
    return this.servicesService.findMyJobs(req.headers);
  }

  // CUSTOMER TRACKING SERVICE
  @Get("customer/tracking")
  @Roles("customer", "admin", "manager")
  async getCustomerServiceTracking(@Req() req: Request) {
    return this.servicesService.getCustomerServiceTracking(req.headers);
  }

  // CUSTOMER TRACKING SERVICE BY ID
  @Get("customer/tracking/:id")
  @Roles("customer", "admin", "manager")
  async getCustomerServiceTrackingById(@Param("id") id: string, @Req() req: Request) {
    return this.servicesService.getCustomerServiceTrackingById(id, req.headers);
  }

  // GET MY JOB BY ID FOR TECHNICIAN
  @Get("my-jobs/:id")
  @Roles("technician", "admin", "manager")
  async findMyJobById(@Req() req: Request, @Param("id") id: string) {
    return this.servicesService.findMyJobById(req.headers, id);
  }

  // UPDATE MY JOB STATUS FOR TECHNICIAN
  @Patch("my-jobs/:id/status")
  @Roles("technician", "admin", "manager")
  async updateMyJobStatus(
    @Req() req: Request,
    @Param("id") id: string,
    @Body() dto: UpdateServiceStatusDto,
  ) {
    return this.servicesService.updateMyJobStatus(req.headers, id, dto.status);
  }

  // GET SERVICE BY ID
  @Get(":id")
  @Roles("admin", "manager")
  async findOne(@Param("id") id: string, @Req() req: Request) {
    return this.servicesService.findOne(id, req.headers);
  }

  // UPDATE SERVICE
  @Patch(":id")
  @Roles("admin", "manager")
  async update(@Param("id") id: string, @Body() dto: UpdateServiceDto, @Req() req: Request) {
    return this.servicesService.update(id, dto, req.headers);
  }

  // DELETE SERVICE
  @Delete(":id")
  @Roles("admin", "manager")
  @HttpCode(HttpStatus.OK)
  async remove(@Param("id") id: string, @Req() req: Request) {
    return this.servicesService.remove(id, req.headers);
  }
}