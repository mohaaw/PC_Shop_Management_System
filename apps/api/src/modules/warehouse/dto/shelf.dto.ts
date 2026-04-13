import { IsOptional, IsString } from 'class-validator';

export class CreateWarehouseShelfDto {
  @IsString()
  rackId: string;

  @IsString()
  name: string;

  @IsString()
  code: string;
}

export class UpdateWarehouseShelfDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  code?: string;
}
