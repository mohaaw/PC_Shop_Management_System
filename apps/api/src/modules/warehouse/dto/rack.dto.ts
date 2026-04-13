import { IsOptional, IsString } from 'class-validator';

export class CreateWarehouseRackDto {
  @IsString()
  aisleId: string;

  @IsString()
  name: string;

  @IsString()
  code: string;
}

export class UpdateWarehouseRackDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  code?: string;
}
