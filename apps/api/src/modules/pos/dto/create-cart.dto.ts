import { IsString, IsInt, IsOptional, IsNumber, Min, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * Cart item DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional with defaults
 */
export class CartItemDto {
  @IsString()
  @IsOptional()
  productId?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  quantity?: number;

  @IsOptional()
  @IsString()
  serialNumberId?: string;
}

/**
 * Create cart DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional, allows empty cart creation
 */
export class CreateCartDto {
  @IsString()
  @IsOptional()
  customerId?: string;

  @IsString()
  @IsOptional()
  locationId?: string;

  @IsString()
  @IsOptional()
  employeeId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CartItemDto)
  @IsOptional()
  items?: CartItemDto[];

  @IsOptional()
  @IsString()
  discountCode?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  manualDiscount?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

/**
 * Update cart item DTO
 * SIMPLIFIED FOR PERSONAL USE - Quantity is optional
 */
export class UpdateCartItemDto {
  @IsInt()
  @Min(1)
  @IsOptional()
  quantity?: number;
}

/**
 * Add to cart DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional
 */
export class AddToCartDto {
  @IsString()
  @IsOptional()
  productId?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  quantity?: number;
}
