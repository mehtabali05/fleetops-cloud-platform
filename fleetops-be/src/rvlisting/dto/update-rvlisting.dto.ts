import { PartialType } from '@nestjs/mapped-types';
import { CreateRvListingDto } from './create-rvlisting.dto';

export class UpdateRvListingDto extends PartialType(CreateRvListingDto) {}
 