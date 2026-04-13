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
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ProductCondition, ProductSpecificationDto, ProductImageDto } from './create-product.dto';

export class UpdateProductDto {
  @ApiPropertyOptional({ description: 'Product name' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: 'Stock Keeping Unit (unique identifier)' })
  @IsString()
  @IsOptional()
  sku?: string;

  @ApiPropertyOptional({ description: 'Barcode/UPC number' })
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

  @ApiPropertyOptional({ description: 'Cost price (what you pay)' })
  @IsNumber()
  @Min(0)
  @IsOptional()
  costPrice?: number;

  @ApiPropertyOptional({ description: 'Selling price (what customer pays)' })
  @IsNumber()
  @Min(0)
  @IsOptional()
  sellingPrice?: number;

  @ApiPropertyOptional({ description: 'Tax rate as decimal (0.19 = 19%)' })
  @IsNumber()
  @Min(0)
  @Max(1)
  @IsOptional()
  taxRate?: number;

  @ApiPropertyOptional({ description: 'Enable serial number tracking' })
  @IsBoolean()
  @IsOptional()
  trackSerial?: boolean;

  @ApiPropertyOptional({ description: 'Enable warranty tracking' })
  @IsBoolean()
  @IsOptional()
  trackWarranty?: boolean;

  @ApiPropertyOptional({ description: 'Warranty period in months' })
  @IsNumber()
  @Min(0)
  @IsOptional()
  warrantyMonths?: number;

  @ApiPropertyOptional({ description: 'Minimum stock level before reorder alert' })
  @IsNumber()
  @Min(0)
  @IsOptional()
  minStockLevel?: number;

  @ApiPropertyOptional({ description: 'Quantity to reorder when below min stock' })
  @IsNumber()
  @Min(0)
  @IsOptional()
  reorderQuantity?: number;

  @ApiPropertyOptional({
    description: 'Product condition',
    enum: ProductCondition,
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

  @ApiPropertyOptional({ description: 'Set product as active/inactive' })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
