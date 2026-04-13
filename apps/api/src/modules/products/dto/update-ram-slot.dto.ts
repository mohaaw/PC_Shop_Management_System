import { PartialType } from '@nestjs/swagger';
import { CreateRamSlotDto } from './create-ram-slot.dto';

export class UpdateRamSlotDto extends PartialType(CreateRamSlotDto) {}
