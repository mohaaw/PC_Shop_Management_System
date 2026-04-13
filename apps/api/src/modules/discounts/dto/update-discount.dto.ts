import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsDateString,
  Min,
} from 'class-validator';
import { DiscountType, DiscountApplicableTo } from './create-discount.dto';

export class UpdateDiscountDto {
  @ApiPropertyOptional({
    example: 'Summer Sale 2024',
    description: 'Name of the discount',
  })
  @IsOptional()
  @IsString()
  @IsString({ message: 'Name must be a string' })
  name?: string;

  @ApiPropertyOptional({
    example: 'SUMMER2024',
    description: 'Coupon code',
  })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({
    example: 'percentage',
    description: 'Type of discount: percentage, fixed, bogo, or bundle',
    enum: DiscountType,
  })
  @IsOptional()
  @IsEnum(DiscountType, { message: 'Invalid discount type' })
  type?: DiscountType;

  @ApiPropertyOptional({
    example: 20,
    description: 'Discount value (percentage or fixed amount)',
  })
  @IsOptional()
  @IsNumber({}, { message: 'Discount value must be a number' })
  @Min(0, { message: 'Discount value must be positive' })
  value?: number;

  @ApiPropertyOptional({
    example: 'all',
    description: 'What the discount applies to: all, category, product, or customer',
    enum: DiscountApplicableTo,
  })
  @IsOptional()
  @IsEnum(DiscountApplicableTo, { message: 'Invalid applicableTo value' })
  applicableTo?: DiscountApplicableTo;

  @ApiPropertyOptional({
    example: 'category-uuid',
    description: 'Category ID',
  })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({
    example: 'product-uuid',
    description: 'Product ID',
  })
  @IsOptional()
  @IsString()
  productId?: string;

  @ApiPropertyOptional({
    example: 'customer-uuid',
    description: 'Customer ID',
  })
  @IsOptional()
  @IsString()
  customerId?: string;

  @ApiPropertyOptional({
    example: 100,
    description: 'Minimum purchase amount required to use this discount',
  })
  @IsOptional()
  @IsNumber({}, { message: 'Minimum purchase must be a number' })
  @Min(0, { message: 'Minimum purchase must be non-negative' })
  minimumPurchase?: number;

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
  })
  @IsOptional()
  @IsBoolean({ message: 'isActive must be a boolean' })
  isActive?: boolean;
}
