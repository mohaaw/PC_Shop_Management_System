import {
  IsString,
  IsOptional,
  IsNumber,
  IsEnum,
  IsArray,
  Min,
  Max,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ProductCondition } from './create-product.dto';

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export enum ProductSortField {
  NAME = 'name',
  SKU = 'sku',
  PRICE = 'sellingPrice',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  STOCK = 'quantity',
}

export enum SearchField {
  NAME = 'name',
  SKU = 'sku',
  BARCODE = 'barcode',
  DESCRIPTION = 'description',
}

export class ProductQueryDto {
  @ApiPropertyOptional({ description: 'Page number (1-indexed)', default: 1, example: 1 })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ description: 'Items per page', default: 20, example: 20 })
  @IsNumber()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  @IsOptional()
  limit?: number;

  @ApiPropertyOptional({ description: 'Filter by category ID' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ description: 'Filter by brand ID' })
  @IsString()
  @IsOptional()
  brand?: string;

  @ApiPropertyOptional({
    description: 'Filter by product condition',
    enum: ProductCondition,
  })
  @IsEnum(ProductCondition)
  @IsOptional()
  condition?: ProductCondition;

  @ApiPropertyOptional({ description: 'Minimum price filter', example: 100 })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  @IsOptional()
  minPrice?: number;

  @ApiPropertyOptional({ description: 'Maximum price filter', example: 5000 })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  @IsOptional()
  maxPrice?: number;

  @ApiPropertyOptional({ description: 'Search query text' })
  @IsString()
  @IsOptional()
  query?: string;

  @ApiPropertyOptional({
    description: 'Fields to search in',
    enum: SearchField,
    isArray: true,
  })
  @IsArray()
  @IsEnum(SearchField, { each: true })
  @IsOptional()
  searchFields?: SearchField[];

  @ApiPropertyOptional({
    description: 'Sort field',
    enum: ProductSortField,
    default: ProductSortField.CREATED_AT,
  })
  @IsEnum(ProductSortField)
  @IsOptional()
  sortBy?: ProductSortField;

  @ApiPropertyOptional({
    description: 'Sort order',
    enum: SortOrder,
    default: SortOrder.DESC,
  })
  @IsEnum(SortOrder)
  @IsOptional()
  sortOrder?: SortOrder;

  @ApiPropertyOptional({ description: 'Filter by active status', default: true })
  @IsBoolean()
  @Type(() => Boolean)
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Filter by low stock status' })
  @IsBoolean()
  @Type(() => Boolean)
  @IsOptional()
  lowStock?: boolean;

  @ApiPropertyOptional({ description: 'Filter by out of stock status' })
  @IsBoolean()
  @Type(() => Boolean)
  @IsOptional()
  outOfStock?: boolean;

  @ApiPropertyOptional({ description: 'Include specifications in response', default: true })
  @IsBoolean()
  @Type(() => Boolean)
  @IsOptional()
  includeSpecs?: boolean;

  @ApiPropertyOptional({ description: 'Include images in response', default: true })
  @IsBoolean()
  @Type(() => Boolean)
  @IsOptional()
  includeImages?: boolean;
}
