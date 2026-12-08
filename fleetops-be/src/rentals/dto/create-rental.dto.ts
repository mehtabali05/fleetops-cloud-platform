import {
  IsString,
  IsOptional,
  IsEnum,
  IsNotEmpty,
  IsDateString,
  IsNumberString,
} from "class-validator";

export enum RentalStatus {
  ACTIVE = "active",
  PENDING = "pending",
  COMPLETED = "completed",
  CONFIRMED = "confirmed",
  CANCELED = "canceled",
}

export class CreateRentalDto {
  @IsString()
  @IsNotEmpty()
  customerId: string;

  @IsString()
  @IsNotEmpty()
  branchId: string;

  @IsString()
  @IsNotEmpty()
  rvListingId: string;

  @IsOptional()
  @IsEnum(RentalStatus)
  status?: RentalStatus;

  @IsDateString()
  @IsNotEmpty()
  startDate: string;

  @IsDateString()
  @IsNotEmpty()
  returnDate: string;

  @IsNumberString()
  @IsNotEmpty()
  totalAmount: string;
}