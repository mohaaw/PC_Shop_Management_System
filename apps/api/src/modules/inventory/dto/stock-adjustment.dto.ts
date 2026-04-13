import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';

/**
 * Stock movement types
 */
export enum StockMovementType {
  PURCHASE = 'purchase',
  SALE = 'sale',
  RETURN = 'return',
  TRANSFER = 'transfer',
  ADJUSTMENT = 'adjustment',
  DAMAGE = 'damage',
}

/**
 * Stock adjustment DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional
 */
export class StockAdjustmentDto {
  @IsInt()
  @Min(0)
  @IsOptional()
  quantity?: number;

  @IsEnum(StockMovementType)
  @IsOptional()
  type?: StockMovementType;

  @IsString()
  @IsOptional()
  referenceType?: string;

  @IsString()
  @IsOptional()
  referenceId?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
