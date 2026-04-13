import { IsString, IsOptional, IsNumber, IsBoolean, IsNotEmpty, Min, Max } from 'class-validator';

export class CreateBarcodeTemplateDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  code: string;

  @IsNumber()
  @Min(1)
  @Max(10)
  @IsOptional()
  width?: number;

  @IsNumber()
  @Min(1)
  @Max(10)
  @IsOptional()
  height?: number;

  @IsString()
  @IsOptional()
  format?: string;

  @IsString()
  @IsOptional()
  layout?: string;

  @IsBoolean()
  @IsOptional()
  showProductName?: boolean;

  @IsBoolean()
  @IsOptional()
  showPrice?: boolean;

  @IsBoolean()
  @IsOptional()
  showSku?: boolean;

  @IsNumber()
  @Min(8)
  @Max(24)
  @IsOptional()
  fontSize?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}

export class UpdateBarcodeTemplateDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  code?: string;

  @IsNumber()
  @Min(1)
  @Max(10)
  @IsOptional()
  width?: number;

  @IsNumber()
  @Min(1)
  @Max(10)
  @IsOptional()
  height?: number;

  @IsString()
  @IsOptional()
  format?: string;

  @IsString()
  @IsOptional()
  layout?: string;

  @IsBoolean()
  @IsOptional()
  showProductName?: boolean;

  @IsBoolean()
  @IsOptional()
  showPrice?: boolean;

  @IsBoolean()
  @IsOptional()
  showSku?: boolean;

  @IsNumber()
  @Min(8)
  @Max(24)
  @IsOptional()
  fontSize?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}

export class GenerateBarcodeDto {
  @IsString()
  @IsNotEmpty()
  productId: string;

  @IsString()
  @IsOptional()
  templateId?: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  quantity?: number;
}

export class PrintBarcodeDto {
  @IsString()
  @IsNotEmpty()
  productId: string;

  @IsString()
  @IsOptional()
  templateId?: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  quantity?: number;

  @IsString()
  @IsOptional()
  printerName?: string;
}

export class BarcodeTemplateResponseDto {
  id: string;
  name: string;
  code: string;
  width: number;
  height: number;
  format: string;
  layout: string;
  showProductName: boolean;
  showPrice: boolean;
  showSku: boolean;
  fontSize: number;
  isActive: boolean;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class PrintedLabelResponseDto {
  id: string;
  productId: string;
  templateId: string;
  barcodeData: string;
  printedAt: Date;
  printedBy: string;
  quantity: number;
  printerName?: string;
}

export class BarcodeDataDto {
  productId: string;
  barcode: string;
  format: string;
  imageData: string; // Base64 encoded image
  productName?: string;
  sku?: string;
  price?: number;
}
