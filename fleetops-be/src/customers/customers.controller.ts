import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { CustomersService } from "./customers.service";
import { CreateCustomerDto } from "./dto/create-customer.dto";
import { UpdateCustomerDto } from "./dto/update-customer.dto";
import { RolesGuard } from "@/common/guards/roles.guard";
import { Roles } from "@/common/decorators/roles.decorator";

@UseGuards(RolesGuard)
@Controller("api/customers")
export class CustomersController {
  constructor(private readonly customersService: CustomersService) { }

  @Post()
  @Roles("admin", "manager")
  async create(@Body() dto: CreateCustomerDto, @Req() req: Request) {
    return await this.customersService.create(dto, req.headers);
  }

  @Get()
  @Roles("admin", "manager")
  async findAll(
    @Req() req: Request,
    @Query("status") status?: string,
    @Query("customerType") customerType?: string,
    @Query("search") search?: string,
  ) {
    return await this.customersService.findAll(req.headers, { status, customerType, search });
  }

  @Get("me/profile")
  @Roles("customer")
  async getMyProfile(@Req() req: Request) {
    return await this.customersService.getMyProfile(req.headers);
  }

  @Patch("me/profile")
  @Roles("customer")
  async updateMyProfile(@Body() dto: UpdateCustomerDto, @Req() req: Request) {
    return await this.customersService.updateMyProfile(dto, req.headers);
  }

  @Get(":id")
  @Roles("admin", "manager")
  async findOne(@Param("id") id: string, @Req() req: Request) {
    return await this.customersService.findOne(id, req.headers);
  }

  @Patch(":id")
  @Roles("admin", "manager")
  async update(@Param("id") id: string, @Body() dto: UpdateCustomerDto, @Req() req: Request) {
    return await this.customersService.update(id, dto, req.headers);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  async remove(@Param("id") id: string, @Req() req: Request) {
    return await this.customersService.remove(id, req.headers);
  }
}