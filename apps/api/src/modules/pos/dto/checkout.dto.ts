import { IsString, IsNumber, IsOptional, IsEnum, IsArray, ValidateNested, Min } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * Payment methods supported by the system
 */
export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  DIGITAL_WALLET = 'digital_wallet',
  CREDIT = 'credit',
  SPLIT = 'split',
}

/**
 * Payment DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional with defaults
 */
export class PaymentDto {
  @IsNumber()
  @Min(0.01)
  @IsOptional()
  amount?: number;

  @IsEnum(PaymentMethod)
  @IsOptional()
  method?: PaymentMethod;

  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

/**
 * Checkout DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional
 */
export class CheckoutDto {
  @IsString()
  @IsOptional()
  cartId?: string;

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
  @Type(() => PaymentDto)
  @IsOptional()
  payments?: PaymentDto[];

  @IsOptional()
  @IsString()
  notes?: string;
}

/**
 * Hold cart DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional
 */
export class HoldCartDto {
  @IsString()
  @IsOptional()
  cartId?: string;

  @IsOptional()
  @IsString()
  reason?: string;
}

/**
 * Restore cart DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional
 */
export class RestoreCartDto {
  @IsString()
  @IsOptional()
  heldCartId?: string;
}
