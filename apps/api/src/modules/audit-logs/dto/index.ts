import { IsString, IsOptional, IsObject, IsDateString } from 'class-validator';

export class CreateAuditLogDto {
  @IsString()
  @IsOptional()
  userId?: string;

  @IsString()
  @IsOptional()
  action: string;

  @IsString()
  @IsOptional()
  entity: string;

  @IsString()
  @IsOptional()
  entityId?: string;

  @IsObject()
  @IsOptional()
  oldValue?: any;

  @IsObject()
  @IsOptional()
  newValue?: any;

  @IsString()
  @IsOptional()
  ipAddress?: string;

  @IsString()
  @IsOptional()
  userAgent?: string;
}

export class AuditLogQueryDto {
  @IsString()
  @IsOptional()
  userId?: string;

  @IsString()
  @IsOptional()
  action?: string;

  @IsString()
  @IsOptional()
  entity?: string;

  @IsString()
  @IsOptional()
  entityId?: string;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @IsOptional()
  page?: number;

  @IsOptional()
  limit?: number;
}

export class AuditLogResponseDto {
  id: string;
  userId?: string;
  user?: {
    id: string;
    email: string;
    role: string;
  };
  action: string;
  entity: string;
  entityId?: string;
  oldValue?: any;
  newValue?: any;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

export class AuditLogStatisticsDto {
  totalLogs: number;
  byAction: { action: string; count: number }[];
  byEntity: { entity: string; count: number }[];
  byUser: { userId: string; userEmail: string; count: number }[];
  recentActivity: AuditLogResponseDto[];
}
