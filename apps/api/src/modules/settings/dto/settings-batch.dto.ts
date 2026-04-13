import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsNotEmpty,
  IsString,
  ValidateNested,
  IsEnum,
  MaxLength,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';
import { SettingType, SettingCategory } from './update-settings.dto';

/**
 * DTO for a single setting update in a batch operation
 * SIMPLIFIED FOR PERSONAL USE - All fields optional
 */
export class BatchSettingUpdateDto {
  @ApiPropertyOptional({
    description: 'The unique key for the setting',
    example: 'general.storeName',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255, { message: 'Key cannot exceed 255 characters' })
  key?: string;

  @ApiPropertyOptional({
    description: 'The value to update',
    example: 'My PC Shop',
  })
  @IsOptional()
  @IsString()
  @MaxLength(10000, { message: 'Value cannot exceed 10000 characters' })
  value?: string;

  @ApiPropertyOptional({
    description: 'The type of the setting value',
    enum: SettingType,
    example: SettingType.STRING,
  })
  @IsEnum(SettingType, { message: 'Type must be one of: string, number, boolean, json' })
  @IsOptional()
  type?: SettingType;

  @ApiPropertyOptional({
    description: 'The category of the setting',
    enum: SettingCategory,
    example: SettingCategory.GENERAL,
  })
  @IsEnum(SettingCategory, { message: 'Category must be a valid setting category' })
  @IsOptional()
  category?: SettingCategory;
}

/**
 * DTO for batch updating multiple settings
 * SIMPLIFIED FOR PERSONAL USE - Settings array is optional
 */
export class SettingsBatchDto {
  @ApiPropertyOptional({
    description: 'Array of setting updates to apply',
    type: [BatchSettingUpdateDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BatchSettingUpdateDto)
  settings?: BatchSettingUpdateDto[];
}

/**
 * DTO for resetting settings by category
 */
export class ResetSettingsDto {
  @ApiPropertyOptional({
    description: 'Category to reset. If not provided, resets all settings.',
    enum: SettingCategory,
    example: SettingCategory.GENERAL,
  })
  @IsEnum(SettingCategory, { message: 'Category must be a valid setting category' })
  @IsOptional()
  category?: SettingCategory;
}
