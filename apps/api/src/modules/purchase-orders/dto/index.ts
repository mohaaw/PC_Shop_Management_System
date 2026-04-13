import { IsString, IsOptional, IsNumber, IsEnum, IsDateString, Min, IsNotEmpty } from 'class-validator';

export class CreatePurchaseOrderDto {
  @IsString()
  @IsNotEmpty()
  supplierId: string;

  @IsString()
  @IsNotEmpty()
  locationId: string;

  @IsOptional()
  @IsDateString()
  expectedDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsNotEmpty()
  items: CreatePurchaseOrderItemDto[];
}

export class CreatePurchaseOrderItemDto {
  @IsString()
  @IsNotEmpty()
  productId: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsNumber()
  @Min(0)
  unitCost: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  taxRate?: number;
}

export class UpdatePurchaseOrderDto {
  @IsOptional()
  @IsString()
  supplierId?: string;

  @IsOptional()
  @IsString()
  locationId?: string;

  @IsOptional()
  @IsEnum(['draft', 'pending', 'approved', 'received', 'cancelled'])
  status?: string;

  @IsOptional()
  @IsDateString()
  expectedDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  items?: UpdatePurchaseOrderItemDto[];
}

export class UpdatePurchaseOrderItemDto {
  @IsString()
  @IsNotEmpty()
  id?: string;

  @IsString()
  @IsNotEmpty()
  productId: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsNumber()
  @Min(0)
  unitCost: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  taxRate?: number;
}

export class ApprovePurchaseOrderDto {
  @IsOptional()
  @IsString()
  approvedBy?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class ReceivePurchaseOrderDto {
  @IsNotEmpty()
  items: ReceivePurchaseOrderItemDto[];

  @IsOptional()
  @IsString()
  notes?: string;
}

export class ReceivePurchaseOrderItemDto {
  @IsString()
  @IsNotEmpty()
  purchaseOrderItemId: string;

  @IsNumber()
  @Min(0)
  quantityReceived: number;

  @IsOptional()
  @IsString()
  condition?: string;
}

export class PurchaseOrderResponseDto {
  id: string;
  poNumber: string;
  supplierId: string;
  supplier?: any;
  locationId: string;
  location?: any;
  status: string;
  orderDate: Date;
  expectedDate?: Date;
  receivedDate?: Date;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  notes?: string;
  items: PurchaseOrderItemResponseDto[];
  createdAt: Date;
  updatedAt: Date;
}

export class PurchaseOrderItemResponseDto {
  id: string;
  purchaseOrderId: string;
  productId: string;
  product?: any;
  quantity: number;
  receivedQty: number;
  unitCost: number;
  taxRate: number;
  totalAmount: number;
}
