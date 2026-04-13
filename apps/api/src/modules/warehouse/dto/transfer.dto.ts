import { IsArray, IsEnum, IsInt, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export enum StockTransferStatus {
  PENDING = 'pending',
  IN_TRANSIT = 'in_transit',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export class StockTransferItemDto {
  @IsString()
  productId: string;

  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateStockTransferDto {
  @IsString()
  fromLocationId: string;

  @IsString()
  toLocationId: string;

  @IsString()
  @IsOptional()
  fromWarehouseId?: string;

  @IsString()
  @IsOptional()
  toWarehouseId?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StockTransferItemDto)
  items: StockTransferItemDto[];
}

export class UpdateStockTransferDto {
  @IsEnum(StockTransferStatus)
  @IsOptional()
  status?: StockTransferStatus;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsOptional()
  shippedAt?: Date;

  @IsOptional()
  receivedAt?: Date;
}

export class ReceiveTransferItemDto {
  @IsString()
  itemId: string;

  @IsInt()
  @Min(0)
  receivedQty: number;
}

export class ReceiveStockTransferDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReceiveTransferItemDto)
  items: ReceiveTransferItemDto[];

  @IsString()
  @IsOptional()
  notes?: string;
}
