import {
  IsString,
  IsOptional,
  IsNumber,
  IsInt,
  Min,
  Max,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateCpuDto {
  @ApiProperty({ description: 'CPU brand', example: 'Intel' })
  @IsString()
  @IsNotEmpty()
  brand: string;

  @ApiProperty({ description: 'CPU model', example: 'Core i7-13700K' })
  @IsString()
  @IsNotEmpty()
  model: string;

  @ApiPropertyOptional({ description: 'CPU generation', example: '13th Gen' })
  @IsString()
  @IsOptional()
  generation?: string;

  @ApiPropertyOptional({ description: 'Number of cores', example: 16 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  cores?: number;

  @ApiPropertyOptional({ description: 'Number of threads', example: 24 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  threads?: number;

  @ApiPropertyOptional({ description: 'Base clock speed in GHz', example: 3.4 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  baseClock?: number;

  @ApiPropertyOptional({ description: 'Boost clock speed in GHz', example: 5.4 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  boostClock?: number;

  @ApiPropertyOptional({ description: 'Cache size in MB', example: 30 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  cache?: number;

  @ApiPropertyOptional({ description: 'Thermal Design Power in Watts', example: 125 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  tdp?: number;

  @ApiPropertyOptional({ description: 'CPU socket type', example: 'LGA1700' })
  @IsString()
  @IsOptional()
  socket?: string;
}
