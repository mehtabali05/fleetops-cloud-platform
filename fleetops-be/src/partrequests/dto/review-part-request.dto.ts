import { IsEnum, IsOptional, IsString } from "class-validator";

export enum PartRequestStatus {
  REQUESTED = "requested",
  APPROVED = "approved",
  REJECTED = "rejected",
  READY_FOR_PICKUP = "ready_for_pickup",
}

export class ReviewPartRequestDto {
  @IsEnum(PartRequestStatus)
  status: PartRequestStatus;

  @IsOptional()
  @IsString()
  managerNote?: string;

  @IsOptional()
  @IsString()
  partInventoryId?: string;
}