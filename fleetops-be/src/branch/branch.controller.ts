import { Controller, Get, Post, Body, Param, Patch, Delete, Req, UseGuards, Query } from "@nestjs/common";
import { BranchService } from "./branch.service";
import { CreateBranchDto } from "./dto/create-branch.dto";
import { UpdateBranchDto } from "./dto/update-branch.dto";
import { AuthGuard } from "@/guards/auth.guard";

@UseGuards(AuthGuard)
@Controller("api/branches")
export class BranchController {
  constructor(private readonly branchService: BranchService) { }

  @Post()
  async create(@Body() dto: CreateBranchDto) {
    return await this.branchService.create(dto);
  }

  @Get()
  async findAll(
    @Req() req: any,
    @Query("search") search?: string,
    @Query("status") status?: string
  ) {
    return await this.branchService.findAll(req.user, { search, status });
  }

  @Get(":id")
  async findOne(@Param("id") id: string, @Req() req: any) {
    return await this.branchService.findOne(id, req.user);
  }

  @Patch(":id")
  async update(@Param("id") id: string, @Body() dto: UpdateBranchDto) {
    return await this.branchService.update(id, dto);
  }

  @Delete(":id")
  async remove(@Param("id") id: string) {
    return await this.branchService.remove(id);
  }
}