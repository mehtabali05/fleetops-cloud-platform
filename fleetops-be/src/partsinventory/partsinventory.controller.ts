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
  UseInterceptors,
  UploadedFile,
} from "@nestjs/common";
import { Request } from "express";
import { PartsInventoryService } from "./partsinventory.service";
import { CreatePartsInventoryDto } from "./dto/create-partsinventory.dto";
import { UpdatePartsInventoryDto } from "./dto/update-partsinventory.dto";
import { UploadService } from "../upload/upload.service";
import { RolesGuard } from "@/common/guards/roles.guard";
import { Roles } from "@/common/decorators/roles.decorator";
import { FileInterceptor } from "@nestjs/platform-express";

@UseGuards(RolesGuard)
@Controller("api/parts-inventory")
export class PartsInventoryController {
  constructor(
    private readonly partsInventoryService: PartsInventoryService,
    private readonly uploadService: UploadService,
  ) { }

  @Post()
  @Roles("admin", "manager")
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @Body() dto: CreatePartsInventoryDto,
    @Req() req: Request,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    if (image) {
      const uploadResult = await this.uploadService.uploadFile(image, "rv-rental");
      dto.imageUrl = uploadResult.secure_url;
    }
    return await this.partsInventoryService.create(dto, req.headers);
  }

  @Get()
  async findAll(@Req() req: Request) {
    return await this.partsInventoryService.findAll(req.headers, req.query as any);
  }

  @Get("stats")
  async getStats(@Req() req: Request) {
    return await this.partsInventoryService.getOverviewStats(req.headers);
  }

  @Get(":id")
  async findOne(@Param("id") id: string, @Req() req: Request) {
    return await this.partsInventoryService.findOne(id, req.headers);
  }

  @Patch(":id")
  @Roles("admin", "manager")
  @UseInterceptors(FileInterceptor('image'))
  async update(
    @Param("id") id: string,
    @Body() dto: UpdatePartsInventoryDto,
    @Req() req: Request,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    if (image) {
      const uploadResult = await this.uploadService.uploadFile(image, "rv-rental");
      dto.imageUrl = uploadResult.secure_url;
    }
    return await this.partsInventoryService.update(id, dto, req.headers);
  }

  @Delete(":id")
  @Roles("admin", "manager")
  async remove(@Param("id") id: string, @Req() req: Request) {
    return await this.partsInventoryService.remove(id, req.headers);
  }
}