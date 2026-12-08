import { IsOptional, IsString } from "class-validator";
import { Transform } from "class-transformer";

export class ClockOutDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  notes?: string;
}