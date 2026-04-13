import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsInt,
  Min,
  Max,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateRamSlotDto {
  @ApiProperty({ description: 'Slot number (1, 2, 3, etc.)', example: 1 })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  slotNumber: number;

  @ApiProperty({ description: 'RAM capacity in GB', example: 16 })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  capacity: number;

  @ApiProperty({ description: 'RAM type', example: 'DDR5' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiPropertyOptional({ description: 'RAM speed in MHz', example: 4800 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  speed?: number;

  @ApiPropertyOptional({ description: 'RAM brand', example: 'Corsair' })
  @IsString()
  @IsOptional()
  brand?: string;

  @ApiPropertyOptional({ description: 'RAM model', example: 'Vengeance RGB' })
  @IsString()
  @IsOptional()
  model?: string;

  @ApiPropertyOptional({ description: 'Is RAM installed', default: true })
  @IsBoolean()
  @IsOptional()
  isInstalled?: boolean;
}
