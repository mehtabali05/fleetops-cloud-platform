import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumberString,
  IsNotEmpty,
} from "class-validator";
import { Transform } from "class-transformer";

export enum ServiceStatus {
  PENDING = "pending",
  ASSIGNED = "assigned",
  IN_PROGRESS = "in_progress",
  WAITING_PARTS = "waiting_parts",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
}

export enum ServicePriority {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
}

export class CreateServiceDto {
  @IsString()
  @IsNotEmpty()
  branchId: string;

  @IsOptional()
  @IsString()
  rentalId?: string;

  @IsOptional()
  @IsString()
  rvListingId?: string;

  @IsOptional()
  @IsString()
  technicianId?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  jobDescription?: string;

  @IsOptional()
  @IsEnum(ServiceStatus)
  status?: ServiceStatus;

  @IsOptional()
  @IsEnum(ServicePriority)
  priority?: ServicePriority;

  @IsOptional()
  @IsNumberString()
  estimatedHours?: string;

  @IsOptional()
  @IsNumberString()
  cost?: string;
}