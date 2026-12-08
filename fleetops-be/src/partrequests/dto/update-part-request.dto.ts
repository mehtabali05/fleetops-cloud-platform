import {
    IsInt,
    IsOptional,
    IsString,
    Min,
} from "class-validator";

export class UpdatePartRequestDto {
    // CHANGED:
    // allow technician to re-select a part from dropdown while request is still "requested"
    @IsOptional()
    @IsString()
    partInventoryId?: string;

    // CHANGED:
    // kept optional for backward compatibility
    @IsOptional()
    @IsString()
    requestedPartName?: string;

    @IsOptional()
    @IsInt()
    @Min(1)
    quantity?: number;

    @IsOptional()
    @IsString()
    notes?: string;

    @IsOptional()
    @IsString()
    serviceId?: string;
}