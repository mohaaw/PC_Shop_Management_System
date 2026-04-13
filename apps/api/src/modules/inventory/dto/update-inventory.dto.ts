import { IsInt, IsOptional, IsString, Min } from 'class-validator';

/**
 * Update inventory DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional
 */
export class UpdateInventoryDto {
  @IsInt()
  @Min(0)
  @IsOptional()
  quantity?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  reservedQuantity?: number;

  @IsString()
  @IsOptional()
  binId?: string;

  @IsOptional()
  lastCountedAt?: Date;
}
