import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from "@nestjs/common";
import { Request } from "express";
import { RvListingService } from "./rvlisting.service";
import { CreateRvListingDto } from "./dto/create-rvlisting.dto";
import { UpdateRvListingDto } from "./dto/update-rvlisting.dto";
import { UploadService } from "../upload/upload.service";
import { RolesGuard } from "@/common/guards/roles.guard";
import { Roles } from "@/common/decorators/roles.decorator";
import { FileInterceptor } from "@nestjs/platform-express";

@UseGuards(RolesGuard)
@Controller("api/rv-listings")
export class RvListingController {
  constructor(
    private readonly rvListingService: RvListingService,
    private readonly uploadService: UploadService,
  ) { }

  @Post()
  @Roles("admin", "manager")
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @Body() dto: CreateRvListingDto,
    @Req() req: Request,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    if (image) {
      const uploadResult = await this.uploadService.uploadFile(image, "rv-rental");
      dto.imageUrl = uploadResult.secure_url;
    }
    return await this.rvListingService.create(dto, req.headers);
  }

  @Get()
  async findAll(@Req() req: Request, @Query() query: { search?: string; status?: string; category?: string; branchId?: string }) {
    return await this.rvListingService.findAll(req.headers, query);
  }

  @Get(":id")
  async findOne(@Param("id") id: string, @Req() req: Request) {
    return await this.rvListingService.findOne(id, req.headers);
  }

  @Patch(":id")
  @Roles("admin", "manager")
  @UseInterceptors(FileInterceptor('image'))
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateRvListingDto,
    @Req() req: Request,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    if (image) {
      const uploadResult = await this.uploadService.uploadFile(image, "rv-rental");
      dto.imageUrl = uploadResult.secure_url;
    }
    return await this.rvListingService.update(id, dto, req.headers);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  async remove(@Param("id") id: string, @Req() req: Request) {
    return await this.rvListingService.remove(id, req.headers);
  }
}
