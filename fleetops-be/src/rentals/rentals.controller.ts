import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  UseGuards,
  Query,
} from "@nestjs/common";
import { Request } from "express";
import { RentalService } from "./rentals.service";
import { CreateRentalDto } from "./dto/create-rental.dto";
import { UpdateRentalDto } from "./dto/update-rental.dto";
import { RolesGuard } from "@/common/guards/roles.guard";
import { Roles } from "@/common/decorators/roles.decorator";

@UseGuards(RolesGuard)
@Controller("api/rentals")
export class RentalController {
  constructor(private readonly rentalService: RentalService) { }

  @Post()
  @Roles("admin", "manager")
  async create(@Body() dto: CreateRentalDto, @Req() req: Request) {
    return await this.rentalService.create(dto, req.headers);
  }

  @Get()
  @Roles("admin", "manager")
  async findAll(
    @Req() req: Request,
    @Query("search") search?: string,
    @Query("status") status?: string,
    @Query("branchId") branchId?: string
  ) {
    return await this.rentalService.findAll(req.headers, { search, status, branchId });
  }

  @Get("customer/dashboard")
  @Roles("customer", "admin", "manager")
  async getCustomerDashboard(@Req() req: Request) {
    return await this.rentalService.getCustomerDashboard(req.headers);
  }

  @Get("customer/history")
  @Roles("customer", "admin", "manager")
  async getCustomerRentalHistory(@Req() req: Request) {
    return await this.rentalService.getCustomerRentalHistory(req.headers);
  }

  @Get(":id")
  @Roles("admin", "manager", "customer")
  async findOne(@Param("id") id: string, @Req() req: Request) {
    return await this.rentalService.findOne(id, req.headers);
  }

  @Patch(":id")
  @Roles("admin", "manager")
  async update(@Param("id") id: string, @Body() dto: UpdateRentalDto, @Req() req: Request) {
    return await this.rentalService.update(id, dto, req.headers);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  async remove(@Param("id") id: string, @Req() req: Request) {
    return await this.rentalService.remove(id, req.headers);
  }
}
