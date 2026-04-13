import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsInt,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateBatteryDto {
  @ApiProperty({ description: 'Battery capacity (Wh or mAh)', example: 90 })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  capacity: number;

  @ApiPropertyOptional({ description: 'Battery type', example: 'Li-Ion' })
  @IsString()
  @IsOptional()
  type?: string;

  @ApiPropertyOptional({ description: 'Number of cells', example: 6 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  cells?: number;

  @ApiPropertyOptional({ description: 'Voltage in V', example: 11.4 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  voltage?: number;

  @ApiPropertyOptional({ description: 'Is removable', default: false })
  @IsBoolean()
  @IsOptional()
  removable?: boolean;

  @ApiPropertyOptional({ description: 'Supports fast charging', default: false })
  @IsBoolean()
  @IsOptional()
  fastCharging?: boolean;

  @ApiPropertyOptional({ description: 'Max charging wattage', example: 100 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  chargingWatts?: number;
}
