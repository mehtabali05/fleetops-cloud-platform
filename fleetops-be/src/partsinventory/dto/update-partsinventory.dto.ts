import { PartialType } from '@nestjs/mapped-types';
import { CreatePartsInventoryDto } from './create-partsinventory.dto';

export class UpdatePartsInventoryDto extends PartialType(CreatePartsInventoryDto) { }