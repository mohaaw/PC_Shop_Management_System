import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsDateString,
  Min,
} from 'class-validator';

export enum DiscountType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed',
  BOGO = 'bogo',
  BUNDLE = 'bundle',
}

export enum DiscountApplicableTo {
  ALL = 'all',
  CATEGORY = 'category',
  PRODUCT = 'product',
  CUSTOMER = 'customer',
}

/**
 * Create discount DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional for easy discount creation
 */
export class CreateDiscountDto {
  @ApiPropertyOptional({
    example: 'Summer Sale 2024',
    description: 'Name of the discount',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: 'SUMMER2024',
    description: 'Coupon code (optional, required for coupon-based discounts)',
  })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({
    example: 'percentage',
    description: 'Type of discount: percentage, fixed, bogo, or bundle',
    enum: DiscountType,
    default: DiscountType.PERCENTAGE,
  })
  @IsOptional()
  @IsEnum(DiscountType, { message: 'Invalid discount type' })
  type?: DiscountType;

  @ApiPropertyOptional({
    example: 20,
    description: 'Discount value (percentage or fixed amount)',
    default: 0,
  })
  @IsOptional()
  @IsNumber({}, { message: 'Discount value must be a number' })
  @Min(0, { message: 'Discount value must be positive' })
  value?: number;

  @ApiPropertyOptional({
    example: 'all',
    description: 'What the discount applies to: all, category, product, or customer',
    enum: DiscountApplicableTo,
    default: 'all',
  })
  @IsOptional()
  @IsEnum(DiscountApplicableTo, { message: 'Invalid applicableTo value' })
  applicableTo?: DiscountApplicableTo;

  @ApiPropertyOptional({
    example: 'category-uuid',
    description: 'Category ID (required when applicableTo is "category")',
  })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({
    example: 'product-uuid',
    description: 'Product ID (required when applicableTo is "product")',
  })
  @IsOptional()
  @IsString()
  productId?: string;

  @ApiPropertyOptional({
    example: 'customer-uuid',
    description: 'Customer ID (required when applicableTo is "customer")',
  })
  @IsOptional()
  @IsString()
  customerId?: string;

  @ApiPropertyOptional({
    example: 100,
    description: 'Minimum purchase amount required to use this discount',
    default: 0,
  })
  @IsOptional()
  @IsNumber({}, { message: 'Minimum purchase must be a number' })
  @Min(0, { message: 'Minimum purchase must be non-negative' })
  minimumPurchase?: number = 0;

  @ApiPropertyOptional({
    example: 1000,
    description: 'Maximum number of times this discount can be used',
  })
  @IsOptional()
  @IsNumber({}, { message: 'Maximum uses must be a number' })
  @Min(1, { message: 'Maximum uses must be at least 1' })
  maximumUses?: number;

  @ApiPropertyOptional({
    example: '2024-06-01T00:00:00Z',
    description: 'Start date of the discount',
  })
  @IsOptional()
  @IsDateString({}, { message: 'Start date must be a valid ISO date string' })
  startDate?: string;

  @ApiPropertyOptional({
    example: '2024-08-31T23:59:59Z',
    description: 'End date of the discount',
  })
  @IsOptional()
  @IsDateString({}, { message: 'End date must be a valid ISO date string' })
  endDate?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether the discount is active',
    default: true,
  })
  @IsOptional()
  @IsBoolean({ message: 'isActive must be a boolean' })
  isActive?: boolean = true;
}
