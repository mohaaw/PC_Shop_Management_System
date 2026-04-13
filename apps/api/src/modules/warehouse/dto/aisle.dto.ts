import { IsOptional, IsString } from 'class-validator';

export class CreateWarehouseAisleDto {
  @IsString()
  zoneId: string;

  @IsString()
  name: string;

  @IsString()
  code: string;
}

export class UpdateWarehouseAisleDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  code?: string;
}
