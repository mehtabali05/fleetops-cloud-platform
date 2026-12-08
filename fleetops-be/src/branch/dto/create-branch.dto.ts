import {
    IsString,
    IsOptional,
    IsBoolean,
    MinLength,
    MaxLength,
    IsEnum,
} from "class-validator";

export enum BranchStatus {
    ACTIVE = "active",
    CLOSED = "closed"
}

export class CreateBranchDto {
    @IsString()
    @MinLength(3)
    @MaxLength(100)
    name: string;

    @IsString()
    @MaxLength(50)
    code: string;

    @IsOptional()
    @IsEnum(BranchStatus)
    status?: BranchStatus;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    streetAddress?: string;

    @IsOptional()
    @IsString()
    @MaxLength(30)
    city?: string;

    @IsOptional()
    @IsString()
    @MaxLength(30)
    state?: string;

    @IsOptional()
    @IsString()
    @MaxLength(20)
    zipCode?: string;

    @IsOptional()
    @IsString()
    @MaxLength(30)
    phoneNumber?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    emailAddress?: string;

    @IsOptional()
    @IsString()
    branchManagerId?: string | null;

    @IsOptional()
    @IsString()
    technicianId?: string | null;

    @IsOptional()
    @IsBoolean()
    accessRentals?: boolean;

    @IsOptional()
    @IsBoolean()
    accessSales?: boolean;

    @IsOptional()
    @IsBoolean()
    accessServiceAndMaintenance?: boolean;

    @IsOptional()
    @IsBoolean()
    accessPartInventory?: boolean;
}
