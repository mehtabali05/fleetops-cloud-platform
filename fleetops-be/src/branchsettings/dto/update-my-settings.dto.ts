import {
  IsBoolean,
  IsOptional,
  IsString,
  MinLength,
} from "class-validator";
import { Transform } from "class-transformer";

export class UpdateMySettingsDto {
  // Manager can update only own full name from this page
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  fullName?: string;

  // For password change
  @IsOptional()
  @IsString()
  currentPassword?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  newPassword?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  confirmPassword?: string;

  // Notification Preferences
  @IsOptional()
  @IsBoolean()
  notifyNewBooking?: boolean;

  @IsOptional()
  @IsBoolean()
  notifyOverdueReturn?: boolean;

  @IsOptional()
  @IsBoolean()
  notifyLowStock?: boolean;

  @IsOptional()
  @IsBoolean()
  notifyJobAssigned?: boolean;

  @IsOptional()
  @IsBoolean()
  notifyJobCompleted?: boolean;

  @IsOptional()
  @IsBoolean()
  notifyStatusChanged?: boolean;

  @IsOptional()
  @IsBoolean()
  notifyPartsUpdates?: boolean;

  @IsOptional()
  @IsBoolean()
  notifyStaffClockInOut?: boolean;

  @IsOptional()
  @IsBoolean()
  notifyGeneralUpdates?: boolean;
}