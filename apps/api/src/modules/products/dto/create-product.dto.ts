import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsEnum,
  IsArray,
  ValidateNested,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum ProductCondition {
  NEW = 'new',
  OPEN_BOX = 'open_box',
  REFURBISHED = 'refurbished',
  USED = 'used',
}

/**
 * Product specification DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional
 */
export class ProductSpecificationDto {
  @ApiPropertyOptional({ description: 'Specification key (e.g., CPU, RAM, Storage)' })
  @IsString()
  @IsOptional()
  key?: string;

  @ApiPropertyOptional({ description: 'Specification value' })
  @IsString()
  @IsOptional()
  value?: string;
}

/**
 * Product image DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional
 */
export class ProductImageDto {
  @ApiPropertyOptional({ description: 'Image URL' })
  @IsString()
  @IsOptional()
  url?: string;

  @ApiPropertyOptional({ description: 'Alternative text for the image' })
  @IsString()
  @IsOptional()
  altText?: string;

  @ApiPropertyOptional({ description: 'Display position/order of the image', default: 0 })
  @IsNumber()
  @IsOptional()
  @Min(0)
  position?: number;
}

/**
 * Create product DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional for easy data entry
 * Only name is kept as required for basic product identification
 */
export class CreateProductDto {
  @ApiPropertyOptional({ description: 'Product name', example: 'Gaming Laptop XYZ' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: 'Stock Keeping Unit (unique identifier)', example: 'LAP-XYZ-001' })
  @IsString()
  @IsOptional()
  sku?: string;

  @ApiPropertyOptional({ description: 'Barcode/UPC number', example: '1234567890123' })
  @IsString()
  @IsOptional()
  barcode?: string;

  @ApiPropertyOptional({ description: 'Product description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Category ID' })
  @IsString()
  @IsOptional()
  categoryId?: string;

  @ApiPropertyOptional({ description: 'Brand ID' })
  @IsString()
  @IsOptional()
  brandId?: string;

  @ApiPropertyOptional({ description: 'Cost price (what you pay)', example: 899.99 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  costPrice?: number;

  @ApiPropertyOptional({ description: 'Selling price (what customer pays)', example: 1299.99 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  sellingPrice?: number;

  @ApiPropertyOptional({ description: 'Tax rate as decimal (0.19 = 19%)', example: 0.19 })
  @IsNumber()
  @Min(0)
  @Max(1)
  @IsOptional()
  taxRate?: number;

  @ApiPropertyOptional({ description: 'Enable serial number tracking', default: false })
  @IsBoolean()
  @IsOptional()
  trackSerial?: boolean;

  @ApiPropertyOptional({ description: 'Enable warranty tracking', default: false })
  @IsBoolean()
  @IsOptional()
  trackWarranty?: boolean;

  @ApiPropertyOptional({ description: 'Warranty period in months', example: 24 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  warrantyMonths?: number;

  @ApiPropertyOptional({ description: 'Minimum stock level before reorder alert', example: 5 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  minStockLevel?: number;

  @ApiPropertyOptional({ description: 'Quantity to reorder when below min stock', example: 10 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  reorderQuantity?: number;

  @ApiPropertyOptional({
    description: 'Product condition',
    enum: ProductCondition,
    default: ProductCondition.NEW,
  })
  @IsEnum(ProductCondition)
  @IsOptional()
  condition?: ProductCondition;

  @ApiPropertyOptional({
    description: 'Product specifications (key-value pairs)',
    type: [ProductSpecificationDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductSpecificationDto)
  @IsOptional()
  specifications?: ProductSpecificationDto[];

  @ApiPropertyOptional({
    description: 'Product images',
    type: [ProductImageDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductImageDto)
  @IsOptional()
  images?: ProductImageDto[];
}
