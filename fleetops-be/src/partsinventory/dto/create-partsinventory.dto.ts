import {
    IsString,
    IsOptional,
    IsNumberString,
    IsInt,
    Min,
    MaxLength,
    IsEnum,
    IsNotEmpty,
} from "class-validator";
import { Type, Transform } from "class-transformer";

export enum PartsInventoryStatus {
    IN_STOCK = "in stock",
    LOW_STOCK = "low stock",
    OUT_OF_STOCK = "out of stock",
}

export enum PartInventoryCategory {
    PLUMBING = "plumbing",
    ELECTRIC = "electric",
    APPLIANCES = "appliances",
    TOWING = "towing",
    BRAKES = "brakes",
    LIGHTING = "lighting",
}

export class CreatePartsInventoryDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    name: string;

    @IsOptional()
    @IsString()
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    description?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    partId?: string;

    @IsOptional()
    @IsEnum(PartInventoryCategory)
    category?: PartInventoryCategory;

    @IsNotEmpty()
    @IsString()
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    branchId: string;

    @IsOptional()
    @IsEnum(PartsInventoryStatus)
    status?: PartsInventoryStatus;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    quantity?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    reorder?: number;

    @IsNumberString()
    @IsNotEmpty()
    costPrice?: string;

    @IsNumberString()
    @IsNotEmpty()
    salePrice?: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    imageUrl?: string;
}
