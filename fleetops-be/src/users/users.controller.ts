import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { UsersService } from "./users.service";
import { CreateUserDto, UserRole } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { PermissionType, users } from "@/schemas/schema";
import { database } from "@/configs/connection.config";
import { eq } from "drizzle-orm";
import { RolesGuard } from "@/common/guards/roles.guard";
import { Roles } from "@/common/decorators/roles.decorator";

@UseGuards(RolesGuard)
@Controller("api/users")
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Post()
  @Roles("admin", "manager")
  async create(@Body() dto: CreateUserDto, @Req() req: Request) {
    return await this.usersService.create(dto, req.headers);
  }

  @Post("update-permissions")
  @Roles("admin")
  async updatePermissions(
    @Body() dto: { role: UserRole; permissions: PermissionType[] }
  ) {
    return await this.usersService.updateRolePermissions(dto.role, dto.permissions);
  }

  @Get("settings")
  async getSettings(@Req() req: Request) {
    return await this.usersService.getSettings(req.headers);
  }

  @Patch("settings")
  async updateSettings(@Body() dto: any, @Req() req: Request) {
    return await this.usersService.updateSettings(dto, req.headers);
  }

  @Get("technicians")
  @Roles("admin", "manager")
  async getTechnicians(@Req() req: Request) {
    return await this.usersService.getTechnicians(req.headers);
  }

  @Get("managers")
  @Roles("admin")
  async getManagers(@Req() req: Request) {
    return await this.usersService.getManagers(req.headers);
  }

  @Get()
  @Roles("admin", "manager")
  async findAll(
    @Req() req: Request,
    @Query("role") role?: string,
    @Query("branch") branch?: string,
    @Query("status") status?: string,
    @Query("search") search?: string,
  ) {
    return await this.usersService.findAll({ role, branch, status, search }, req.headers);
  }

  @Get("permissions")
  async getRolePermissions(@Query("role") role: UserRole) {
    const [user] = await database
      .select({ permissions: users.permissions })
      .from(users)
      .where(eq(users.role, role));

    const rawPermissions = user?.permissions || [];

    // ✅ convert flat array → grouped object
    const grouped: Record<string, string[]> = {};

    rawPermissions.forEach((perm: string) => {
      const [section, action] = perm.split(":");

      if (!grouped[section]) grouped[section] = [];
      grouped[section].push(action);
    });

    return { permissions: grouped };
  }


  @Get(":id")
  async findOne(@Param("id") id: string) {
    return await this.usersService.findOne(id);
  }

  @Patch(":id")
  @Roles("admin", "manager")
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateUserDto,
    @Req() req: Request,
  ) {
    return await this.usersService.update(id, dto, req.headers);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  async remove(@Param("id") id: string, @Req() req: Request) {
    return await this.usersService.remove(id, req.headers);
  }
}