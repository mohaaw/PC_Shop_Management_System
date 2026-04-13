import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

/**
 * Setting value types supported by the system
 */
export enum SettingType {
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  JSON = 'json',
}

/**
 * Setting categories for organization
 */
export enum SettingCategory {
  GENERAL = 'general',
  POS = 'pos',
  INVENTORY = 'inventory',
  SALES = 'sales',
  ACCOUNTING = 'accounting',
  NOTIFICATIONS = 'notifications',
  SYSTEM = 'system',
}

/**
 * DTO for updating a single setting
 * SIMPLIFIED FOR PERSONAL USE - All fields optional
 */
export class UpdateSettingDto {
  @ApiPropertyOptional({
    description: 'The value to update (optional for personal use)',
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
 * DTO for creating/updating a setting with key
 * SIMPLIFIED FOR PERSONAL USE - Key is only required field
 */
export class UpsertSettingDto extends UpdateSettingDto {
  @ApiPropertyOptional({
    description: 'The unique key for the setting (optional if updating existing)',
    example: 'general.storeName',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255, { message: 'Key cannot exceed 255 characters' })
  key?: string;
}
