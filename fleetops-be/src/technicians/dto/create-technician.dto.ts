import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from "class-validator";

export enum TechnicianSkillCategory {
  GENERAL_REPAIR = "general_repair",
  ELECTRICAL = "electrical",
  PLUMBING = "plumbing",
  INSPECTION = "inspection",
}

export enum TechnicianStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
}

export class CreateTechnicianDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  branchId?: string;

  @IsOptional()
  @IsEnum(TechnicianSkillCategory)
  skillCategory?: TechnicianSkillCategory;

  @IsOptional()
  @IsEnum(TechnicianStatus)
  status?: TechnicianStatus;

  @IsString()
  @MinLength(8)
  password: string;
}