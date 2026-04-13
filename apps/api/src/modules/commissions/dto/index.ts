import { IsString, IsOptional, IsNumber, IsEnum, IsDateString, IsUUID, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum PayoutStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  PROCESSED = 'processed',
  CANCELLED = 'cancelled',
}

export enum PayoutMethod {
  BANK_TRANSFER = 'bank_transfer',
  CHECK = 'check',
  CASH = 'cash',
  PAYPAL = 'paypal',
}

export class CreateCommissionPayoutDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsUUID()
  employeeId: string;

  @ApiProperty({ description: 'Period start date' })
  @IsDateString()
  periodStart: string;

  @ApiProperty({ description: 'Period end date' })
  @IsDateString()
  periodEnd: string;

  @ApiProperty({ description: 'Total commission amount' })
  @IsNumber()
  @Min(0)
  totalCommission: number;

  @ApiPropertyOptional({ description: 'Adjustments', default: 0 })
  @IsNumber()
  @IsOptional()
  adjustments?: number = 0;

  @ApiPropertyOptional({ description: 'Advance deduction', default: 0 })
  @IsNumber()
  @IsOptional()
  advanceDeduction?: number = 0;

  @ApiProperty({ description: 'Payout method' })
  @IsEnum(PayoutMethod)
  payoutMethod: PayoutMethod;

  @ApiPropertyOptional({ description: 'Payout reference' })
  @IsString()
  @IsOptional()
  payoutReference?: string;

  @ApiPropertyOptional({ description: 'Notes' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateCommissionPayoutDto {
  @ApiPropertyOptional({ description: 'Adjustments' })
  @IsNumber()
  @IsOptional()
  adjustments?: number;

  @ApiPropertyOptional({ description: 'Advance deduction' })
  @IsNumber()
  @IsOptional()
  advanceDeduction?: number;

  @ApiPropertyOptional({ description: 'Payout method' })
  @IsEnum(PayoutMethod)
  @IsOptional()
  payoutMethod?: PayoutMethod;

  @ApiPropertyOptional({ description: 'Payout reference' })
  @IsString()
  @IsOptional()
  payoutReference?: string;

  @ApiPropertyOptional({ description: 'Status' })
  @IsEnum(PayoutStatus)
  @IsOptional()
  status?: PayoutStatus;

  @ApiPropertyOptional({ description: 'Notes' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class CreateCommissionAdvanceDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsUUID()
  employeeId: string;

  @ApiProperty({ description: 'Advance amount' })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiPropertyOptional({ description: 'Reason' })
  @IsString()
  @IsOptional()
  reason?: string;

  @ApiPropertyOptional({ description: 'Notes' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateCommissionAdvanceDto {
  @ApiPropertyOptional({ description: 'Status' })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiPropertyOptional({ description: 'Approved by' })
  @IsString()
  @IsOptional()
  approvedBy?: string;

  @ApiPropertyOptional({ description: 'Deducted from payout ID' })
  @IsString()
  @IsOptional()
  deductedFrom?: string;

  @ApiPropertyOptional({ description: 'Notes' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class CommissionQueryDto {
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

  @ApiPropertyOptional({ description: 'Employee ID filter' })
  @IsUUID()
  @IsOptional()
  employeeId?: string;

  @ApiPropertyOptional({ description: 'Status filter' })
  @IsEnum(PayoutStatus)
  @IsOptional()
  status?: PayoutStatus;

  @ApiPropertyOptional({ description: 'Start date filter' })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date filter' })
  @IsDateString()
  @IsOptional()
  endDate?: string;
}
