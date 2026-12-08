import { IsNotEmpty, IsString, IsUUID } from "class-validator";

export class CreateReplacementRequestDto {
  @IsUUID()
  @IsNotEmpty()
  partInventoryId: string;

  @IsString()
  @IsNotEmpty()
  partName: string;

  @IsString()
  @IsNotEmpty()
  reason: string;
}
