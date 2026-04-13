import { IsString, IsOptional } from 'class-validator';

/**
 * Barcode scan DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional
 */
export class BarcodeScanDto {
  @IsString()
  @IsOptional()
  barcode?: string;

  @IsOptional()
  @IsString()
  locationId?: string;
}

export class BarcodeLookupResultDto {
  productId: string;
  sku: string;
  barcode: string;
  name: string;
  price: number;
  stock: number;
  available: boolean;
}
