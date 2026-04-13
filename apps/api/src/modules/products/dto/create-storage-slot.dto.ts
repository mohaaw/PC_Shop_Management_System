import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsInt,
  Min,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateStorageSlotDto {
  @ApiProperty({ description: 'Slot number (1, 2, 3, etc.)', example: 1 })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  slotNumber: number;

  @ApiProperty({ description: 'Storage type', example: 'M.2 NVMe' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ description: 'Storage capacity in GB', example: 1000 })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  capacity: number;

  @ApiPropertyOptional({ description: 'Storage brand', example: 'Samsung' })
  @IsString()
  @IsOptional()
  brand?: string;

  @ApiPropertyOptional({ description: 'Storage model', example: '980 PRO' })
  @IsString()
  @IsOptional()
  model?: string;

  @ApiPropertyOptional({ description: 'Read speed in MB/s', example: 7000 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  speed?: number;

  @ApiPropertyOptional({ description: 'Interface type', example: 'PCIe 4.0' })
  @IsString()
  @IsOptional()
  interface?: string;

  @ApiPropertyOptional({ description: 'Is storage installed', default: true })
  @IsBoolean()
  @IsOptional()
  isInstalled?: boolean;
}
