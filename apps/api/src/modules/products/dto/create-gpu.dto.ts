import {
  IsString,
  IsOptional,
  IsNumber,
  IsInt,
  Min,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateGpuDto {
  @ApiProperty({ description: 'GPU brand', example: 'NVIDIA' })
  @IsString()
  @IsNotEmpty()
  brand: string;

  @ApiProperty({ description: 'GPU model', example: 'RTX 4070' })
  @IsString()
  @IsNotEmpty()
  model: string;

  @ApiPropertyOptional({ description: 'VRAM in GB', example: 12 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  vram?: number;

  @ApiPropertyOptional({ description: 'VRAM type', example: 'GDDR6X' })
  @IsString()
  @IsOptional()
  vramType?: string;

  @ApiPropertyOptional({ description: 'Memory bus width in bits', example: 192 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  busWidth?: number;

  @ApiPropertyOptional({ description: 'Base clock in MHz', example: 1920 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  baseClock?: number;

  @ApiPropertyOptional({ description: 'Boost clock in MHz', example: 2475 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  boostClock?: number;

  @ApiPropertyOptional({ description: 'CUDA cores (NVIDIA)', example: 5888 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  cudaCores?: number;

  @ApiPropertyOptional({ description: 'Stream processors (AMD)', example: 3840 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  streamProc?: number;

  @ApiPropertyOptional({ description: 'Thermal Design Power in Watts', example: 200 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  tdp?: number;

  @ApiPropertyOptional({ description: 'Video outputs', example: 'HDMI 2.1, DisplayPort 1.4' })
  @IsString()
  @IsOptional()
  outputs?: string;
}
