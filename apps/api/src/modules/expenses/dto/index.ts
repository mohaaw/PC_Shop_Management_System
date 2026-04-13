import { IsString, IsOptional, IsNumber, IsEnum, IsBoolean, IsDateString, IsUUID, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum ExpenseStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  APPROVED = 'approved',
  PAID = 'paid',
  REJECTED = 'rejected',
}

export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  BANK_TRANSFER = 'bank_transfer',
  CREDIT_CARD = 'credit_card',
  PENDING = 'pending',
}

export enum RecurringPattern {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
}

export class CreateExpenseDto {
  @ApiProperty({ description: 'Expense category ID' })
  @IsUUID()
  categoryId: string;

  @ApiPropertyOptional({ description: 'Vendor name' })
  @IsString()
  @IsOptional()
  vendor?: string;

  @ApiProperty({ description: 'Expense amount (before tax)' })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiPropertyOptional({ description: 'Tax amount', default: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  taxAmount?: number = 0;

  @ApiProperty({ description: 'Payment method' })
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ApiProperty({ description: 'Expense date' })
  @IsDateString()
  expenseDate: string;

  @ApiPropertyOptional({ description: 'Due date' })
  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @ApiProperty({ description: 'Expense description' })
  @IsString()
  description: string;

  @ApiPropertyOptional({ description: 'Receipt URL' })
  @IsString()
  @IsOptional()
  receiptUrl?: string;

  @ApiPropertyOptional({ description: 'Receipt data (base64)' })
  @IsString()
  @IsOptional()
  receiptData?: string;

  @ApiPropertyOptional({ description: 'Is this a recurring expense', default: false })
  @IsBoolean()
  @IsOptional()
  recurring?: boolean = false;

  @ApiPropertyOptional({ description: 'Recurring pattern', enum: RecurringPattern })
  @IsEnum(RecurringPattern)
  @IsOptional()
  recurringPattern?: RecurringPattern;

  @ApiPropertyOptional({ description: 'Tags (JSON array)' })
  @IsString()
  @IsOptional()
  tags?: string;
}

export class UpdateExpenseDto {
  @ApiPropertyOptional({ description: 'Expense category ID' })
  @IsUUID()
  @IsOptional()
  categoryId?: string;

  @ApiPropertyOptional({ description: 'Vendor name' })
  @IsString()
  @IsOptional()
  vendor?: string;

  @ApiPropertyOptional({ description: 'Expense amount (before tax)' })
  @IsNumber()
  @Min(0)
  @IsOptional()
  amount?: number;

  @ApiPropertyOptional({ description: 'Tax amount' })
  @IsNumber()
  @Min(0)
  @IsOptional()
  taxAmount?: number;

  @ApiPropertyOptional({ description: 'Payment method' })
  @IsEnum(PaymentMethod)
  @IsOptional()
  paymentMethod?: PaymentMethod;

  @ApiPropertyOptional({ description: 'Expense date' })
  @IsDateString()
  @IsOptional()
  expenseDate?: string;

  @ApiPropertyOptional({ description: 'Due date' })
  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @ApiPropertyOptional({ description: 'Expense description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Receipt URL' })
  @IsString()
  @IsOptional()
  receiptUrl?: string;

  @ApiPropertyOptional({ description: 'Receipt data (base64)' })
  @IsString()
  @IsOptional()
  receiptData?: string;

  @ApiPropertyOptional({ description: 'Is this a recurring expense' })
  @IsBoolean()
  @IsOptional()
  recurring?: boolean;

  @ApiPropertyOptional({ description: 'Recurring pattern' })
  @IsEnum(RecurringPattern)
  @IsOptional()
  recurringPattern?: RecurringPattern;

  @ApiPropertyOptional({ description: 'Tags (JSON array)' })
  @IsString()
  @IsOptional()
  tags?: string;

  @ApiPropertyOptional({ description: 'Status' })
  @IsEnum(ExpenseStatus)
  @IsOptional()
  status?: ExpenseStatus;
}

export class CreateExpenseCategoryDto {
  @ApiProperty({ description: 'Category name' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Category code (unique)' })
  @IsString()
  code: string;

  @ApiPropertyOptional({ description: 'Parent category ID' })
  @IsUUID()
  @IsOptional()
  parentCategoryId?: string;

  @ApiPropertyOptional({ description: 'Category description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Budget amount' })
  @IsNumber()
  @Min(0)
  @IsOptional()
  budgetAmount?: number;

  @ApiPropertyOptional({ description: 'Budget period' })
  @IsString()
  @IsOptional()
  budgetPeriod?: string;
}

export class UpdateExpenseCategoryDto {
  @ApiPropertyOptional({ description: 'Category name' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: 'Category description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Is category active' })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Budget amount' })
  @IsNumber()
  @Min(0)
  @IsOptional()
  budgetAmount?: number;

  @ApiPropertyOptional({ description: 'Budget period' })
  @IsString()
  @IsOptional()
  budgetPeriod?: string;
}

export class ExpenseQueryDto {
  @ApiPropertyOptional({ description: 'Page number', default: 1 })
  @IsNumber()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Items per page', default: 20 })
  @IsNumber()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number = 20;

  @ApiPropertyOptional({ description: 'Category ID filter' })
  @IsUUID()
  @IsOptional()
  categoryId?: string;

  @ApiPropertyOptional({ description: 'Status filter' })
  @IsEnum(ExpenseStatus)
  @IsOptional()
  status?: ExpenseStatus;

  @ApiPropertyOptional({ description: 'Payment method filter' })
  @IsEnum(PaymentMethod)
  @IsOptional()
  paymentMethod?: PaymentMethod;

  @ApiPropertyOptional({ description: 'Start date filter' })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date filter' })
  @IsDateString()
  @IsOptional()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Recurring expenses only' })
  @IsBoolean()
  @IsOptional()
  recurring?: boolean;

  @ApiPropertyOptional({ description: 'Search query' })
  @IsString()
  @IsOptional()
  query?: string;
}
