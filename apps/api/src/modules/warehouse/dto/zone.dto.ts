import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateWarehouseZoneDto {
  @IsString()
  warehouseId: string;

  @IsString()
  name: string;

  @IsString()
  code: string;
}

export class UpdateWarehouseZoneDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  code?: string;
}
