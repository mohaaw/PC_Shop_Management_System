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

export class CreateDisplayDto {
  @ApiProperty({ description: 'Screen size in inches', example: 15.6 })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  size: number;

  @ApiProperty({ description: 'Display resolution', example: '1920x1080' })
  @IsString()
  @IsNotEmpty()
  resolution: string;

  @ApiPropertyOptional({ description: 'Display type', example: 'IPS' })
  @IsString()
  @IsOptional()
  type?: string;

  @ApiPropertyOptional({ description: 'Refresh rate in Hz', example: 144 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  refreshRate?: number;

  @ApiPropertyOptional({ description: 'Brightness in nits', example: 400 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  brightness?: number;

  @ApiPropertyOptional({ description: 'Color gamut', example: '100% sRGB' })
  @IsString()
  @IsOptional()
  colorGamut?: string;

  @ApiPropertyOptional({ description: 'Is touchscreen', default: false })
  @IsBoolean()
  @IsOptional()
  touchScreen?: boolean;
}
