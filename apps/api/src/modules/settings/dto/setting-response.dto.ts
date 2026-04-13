import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

/**
 * DTO for Setting entity response
 */
export class SettingDto {
  @ApiProperty({ description: 'Setting unique identifier', example: 'uuid' })
  @IsString()
  id: string;

  @ApiProperty({ description: 'Setting key (e.g., general.storeName)', example: 'general.storeName' })
  @IsString()
  key: string;

  @ApiProperty({ description: 'Setting value', example: 'My PC Shop' })
  @IsString()
  value: string;

  @ApiProperty({
    description: 'Setting type',
    enum: ['string', 'number', 'boolean', 'json'],
    example: 'string',
  })
  @IsString()
  type: 'string' | 'number' | 'boolean' | 'json';

  @ApiPropertyOptional({
    description: 'Setting category',
    enum: ['general', 'pos', 'inventory', 'sales', 'accounting', 'notifications', 'system'],
    example: 'general',
  })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiProperty({ description: 'Last update timestamp', example: '2024-01-01T00:00:00Z' })
  @IsString()
  updatedAt: string;
}

/**
 * DTO for grouped settings response
 */
export class GroupedSettingsDto {
  @ApiProperty({ description: 'General settings', type: [SettingDto] })
  general?: SettingDto[];

  @ApiProperty({ description: 'POS settings', type: [SettingDto] })
  pos?: SettingDto[];

  @ApiProperty({ description: 'Inventory settings', type: [SettingDto] })
  inventory?: SettingDto[];

  @ApiProperty({ description: 'Sales settings', type: [SettingDto] })
  sales?: SettingDto[];

  @ApiProperty({ description: 'Accounting settings', type: [SettingDto] })
  accounting?: SettingDto[];

  @ApiProperty({ description: 'Notifications settings', type: [SettingDto] })
  notifications?: SettingDto[];

  @ApiProperty({ description: 'System settings', type: [SettingDto] })
  system?: SettingDto[];
}
