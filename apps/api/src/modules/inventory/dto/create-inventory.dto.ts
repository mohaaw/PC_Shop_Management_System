import { IsInt, IsOptional, IsString, Min } from 'class-validator';

/**
 * Create inventory DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional with defaults
 */
export class CreateInventoryDto {
  @IsString()
  @IsOptional()
  productId?: string;

  @IsString()
  @IsOptional()
  locationId?: string;

  @IsString()
  @IsOptional()
  binId?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  quantity?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  reservedQuantity?: number;
}
