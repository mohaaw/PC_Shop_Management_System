import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';

export enum StockStatus {
  ALL = 'all',
  IN_STOCK = 'in_stock',
  LOW_STOCK = 'low_stock',
  OUT_OF_STOCK = 'out_of_stock',
}

export class InventoryQueryDto {
  @IsString()
  @IsOptional()
  locationId?: string;

  @IsString()
  @IsOptional()
  productId?: string;

  @IsString()
  @IsOptional()
  search?: string;

  @IsEnum(StockStatus)
  @IsOptional()
  status?: StockStatus;

  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @IsInt()
  @Min(1)
  @IsOptional()
  limit?: number = 20;
}
