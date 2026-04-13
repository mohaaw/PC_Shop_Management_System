import { IsString, IsOptional, IsInt, Min, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateConnectivityDto {
  @ApiPropertyOptional({ description: 'Wi-Fi standard', example: 'Wi-Fi 6E' })
  @IsString()
  @IsOptional()
  wifi?: string;

  @ApiPropertyOptional({ description: 'Bluetooth version', example: 'Bluetooth 5.3' })
  @IsString()
  @IsOptional()
  bluetooth?: string;

  @ApiPropertyOptional({ description: 'Ethernet type', example: 'Gigabit Ethernet' })
  @IsString()
  @IsOptional()
  ethernet?: string;

  @ApiPropertyOptional({ description: 'USB ports description', example: '2x USB-A 3.2, 2x USB-C' })
  @IsString()
  @IsOptional()
  usbPorts?: string;

  @ApiPropertyOptional({ description: 'Number of HDMI ports', example: 2 })
  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  hdmiPorts?: number;

  @ApiPropertyOptional({ description: 'Number of DisplayPort outputs', example: 2 })
  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  displayPorts?: number;

  @ApiPropertyOptional({ description: 'Has audio jack', default: true })
  @IsBoolean()
  @IsOptional()
  audioJack?: boolean;

  @ApiPropertyOptional({ description: 'Has SD card slot', default: false })
  @IsBoolean()
  @IsOptional()
  sdCardSlot?: boolean;

  @ApiPropertyOptional({ description: 'Number of Thunderbolt ports', example: 2 })
  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  thunderbolt?: number;
}
