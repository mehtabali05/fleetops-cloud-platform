import { IsOptional, IsString, IsEmail, IsUrl } from "class-validator";

export class UpdateCompanySettingsDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsUrl()
  website?: string;
  
  @IsOptional()
  id?: string;

  @IsOptional()
  createdAt?: Date | string;

  @IsOptional()
  updatedAt?: Date | string;
}
