import { IsString, IsInt, IsOptional, IsEnum, IsArray, ValidateNested, Min } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * Return condition options
 */
export enum ReturnCondition {
  GOOD = 'good',
  DAMAGED = 'damaged',
  OPENED = 'opened',
}

/**
 * Refund method options
 */
export enum RefundMethod {
  CASH = 'cash',
  STORE_CREDIT = 'store_credit',
  ORIGINAL_PAYMENT = 'original_payment',
}

/**
 * Return item DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional
 */
export class ReturnItemDto {
  @IsString()
  @IsOptional()
  saleItemId?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  quantity?: number;

  @IsEnum(ReturnCondition)
  @IsOptional()
  condition?: ReturnCondition;

  @IsOptional()
  @IsString()
  notes?: string;
}

/**
 * Process return DTO
 * SIMPLIFIED FOR PERSONAL USE - All fields optional
 */
export class ProcessReturnDto {
  @IsString()
  @IsOptional()
  saleId?: string;

  @IsString()
  @IsOptional()
  reason?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReturnItemDto)
  @IsOptional()
  items?: ReturnItemDto[];

  @IsEnum(RefundMethod)
  @IsOptional()
  refundMethod?: RefundMethod;

  @IsOptional()
  @IsString()
  notes?: string;
}
