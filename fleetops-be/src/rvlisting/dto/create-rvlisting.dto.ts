import {
    IsString,
    IsOptional,
    IsEnum,
    IsNotEmpty,
    IsNumberString,
    MaxLength,
    IsDateString,
} from "class-validator";
import { Transform } from "class-transformer";

export enum RVStatus {
    AVAILABLE = "available",
    SOLD = "sold",
    RESERVED = "reserved",
}

export enum RVCategory {
    MOTOR_HOME = "motor-home",
    TRAILER = "trailer",
    CAMPER = "camper",
    CLASS_A = "class-a",
    CLASS_B = "class-b",
    CLASS_C = "class-c",
    FIFTH_WHEEL = "fifth-wheel",
    TOY_HAULER = "toy-hauler",
    POP_UP = "pop-up",
    TRUCK_CAMPER = "truck-camper",
}

export enum RVTransmission {
    AUTOMATIC = "automatic",
    MANUAL = "manual",
}

export enum RVFuelType {
    GAS = "gas",
    DIESEL = "diesel",
    ELECTRIC = "electric",
}

export class CreateRvListingDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    name: string;

    @IsNotEmpty()
    @IsEnum(RVCategory)
    category: RVCategory;

    @IsNumberString()
    @IsNotEmpty()
    price: string;

    @IsOptional()
    @IsEnum(RVStatus)
    status?: RVStatus;


    @IsNotEmpty()
    @IsString()
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    branchId: string;

    // Specs from the form fields
    @IsOptional()
    @IsString()
    year?: string;

    @IsOptional()
    @IsString()
    length?: string;

    @IsOptional()
    @IsString()
    sleeps?: string;

    @IsOptional()
    @IsEnum(RVTransmission)
    transmission?: RVTransmission;

    @IsOptional()
    @IsEnum(RVFuelType)
    fuelType?: RVFuelType;

    @IsOptional()
    @IsDateString()
    listedDate?: string;

    @IsOptional()
    @IsDateString()
    saleDate?: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    imageUrl?: string;
}
