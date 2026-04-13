import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  CreateAuditLogDto,
  AuditLogQueryDto,
  AuditLogResponseDto,
  AuditLogStatisticsDto,
} from './dto';

type AuditLogValue = Record<string, unknown> | string | number | boolean | null;

@Injectable()
export class AuditLogsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create new audit log entry
   */
  async create(dto: CreateAuditLogDto): Promise<AuditLogResponseDto> {
    const auditLog = await this.prisma.auditLog.create({
      data: {
        userId: dto.userId,
        action: dto.action || 'UNKNOWN',
        entity: dto.entity || 'UNKNOWN',
        entityId: dto.entityId,
        oldValue: dto.oldValue ? JSON.stringify(dto.oldValue) : null,
        newValue: dto.newValue ? JSON.stringify(dto.newValue) : null,
        ipAddress: dto.ipAddress,
        userAgent: dto.userAgent,
      },
    });

    return this.mapAuditLogResponse(auditLog);
  }

  /**
   * Log an action (convenience method)
   */
  async log(
    action: string,
    entity: string,
    entityId: string,
    oldValue?: AuditLogValue,
    newValue?: AuditLogValue,
    userId?: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuditLogResponseDto> {
    return this.create({
      userId,
      action,
      entity,
      entityId,
      oldValue,
      newValue,
      ipAddress,
      userAgent,
    });
  }

  /**
   * Log create action
   */
  async logCreate(
    entity: string,
    entityId: string,
    newValue: AuditLogValue,
    userId?: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuditLogResponseDto> {
    return this.log('CREATE', entity, entityId, null, newValue, userId, ipAddress, userAgent);
  }

  /**
   * Log update action
   */
  async logUpdate(
    entity: string,
    entityId: string,
    oldValue: AuditLogValue,
    newValue: AuditLogValue,
    userId?: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuditLogResponseDto> {
    return this.log('UPDATE', entity, entityId, oldValue, newValue, userId, ipAddress, userAgent);
  }

  /**
   * Log delete action
   */
  async logDelete(
    entity: string,
    entityId: string,
    oldValue: AuditLogValue,
    userId?: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuditLogResponseDto> {
    return this.log('DELETE', entity, entityId, oldValue, null, userId, ipAddress, userAgent);
  }

  /**
   * Log read/view action
   */
  async logRead(
    entity: string,
    entityId: string,
    userId?: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuditLogResponseDto> {
    return this.log('READ', entity, entityId, null, null, userId, ipAddress, userAgent);
  }

  /**
   * Get all audit logs with filters
   */
  async findAll(query: AuditLogQueryDto): Promise<{
    data: AuditLogResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      userId,
      action,
      entity,
      entityId,
      startDate,
      endDate,
      page = 1,
      limit = 20,
    } = query;

    const where: {
      userId?: string;
      action?: string;
      entity?: string;
      entityId?: string;
      createdAt?: { gte?: Date; lte?: Date };
    } = {};

    if (userId) {
      where.userId = userId;
    }

    if (action) {
      where.action = action;
    }

    if (entity) {
      where.entity = entity;
    }

    if (entityId) {
      where.entityId = entityId;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.createdAt.lte = new Date(endDate);
      }
    }

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      data: logs.map(this.mapAuditLogResponse),
      total,
      page,
      limit,
    };
  }

  /**
   * Get audit log by ID
   */
  async findOne(id: string): Promise<AuditLogResponseDto | null> {
    const auditLog = await this.prisma.auditLog.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!auditLog) {
      return null;
    }

    return this.mapAuditLogResponse(auditLog);
  }

  /**
   * Get audit logs for a specific entity
   */
  async findByEntity(entity: string, entityId: string): Promise<AuditLogResponseDto[]> {
    const logs = await this.prisma.auditLog.findMany({
      where: { entity, entityId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return logs.map(this.mapAuditLogResponse);
  }

  /**
   * Get audit logs for a specific user
   */
  async findByUser(userId: string, limit: number = 50): Promise<AuditLogResponseDto[]> {
    const logs = await this.prisma.auditLog.findMany({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return logs.map(this.mapAuditLogResponse);
  }

  /**
   * Get audit log statistics
   */
  async getStatistics(): Promise<AuditLogStatisticsDto> {
    const [totalLogs, byAction, byEntity, byUser, recentActivity] = await Promise.all([
      this.prisma.auditLog.count(),
      this.prisma.auditLog.groupBy({
        by: ['action'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
      this.prisma.auditLog.groupBy({
        by: ['entity'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
      this.prisma.auditLog.groupBy({
        by: ['userId'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
      this.prisma.auditLog.findMany({
        take: 20,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
        },
      }),
    ]);

    // Get user emails for byUser stats
    const userIds = byUser.map((u) => u.userId).filter((id): id is string => id !== null);
    const users = await this.prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, email: true },
    });
    const userMap = new Map(users.map((u) => [u.id, u.email]));

    return {
      totalLogs,
      byAction: byAction.map((a) => ({
        action: a.action,
        count: a._count.id,
      })),
      byEntity: byEntity.map((e) => ({
        entity: e.entity,
        count: e._count.id,
      })),
      byUser: byUser
        .filter((u) => u.userId !== null)
        .map((u) => ({
          userId: u.userId!,
          userEmail: userMap.get(u.userId!) || 'Unknown',
          count: u._count.id,
        })),
      recentActivity: recentActivity.map(this.mapAuditLogResponse),
    };
  }

  /**
   * Get activity timeline for a specific entity
   */
  async getActivityTimeline(
    entity: string,
    entityId: string,
  ): Promise<
    Array<{
      id: string;
      action: string;
      timestamp: Date;
      user: { id: string; email: string; role: string } | null;
      changes: Array<{ field: string; oldValue: unknown; newValue: unknown }> | null;
    }>
  > {
    const logs = await this.prisma.auditLog.findMany({
      where: { entity, entityId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return logs.map((log) => ({
      id: log.id,
      action: log.action,
      timestamp: log.createdAt,
      user: log.user,
      changes: log.oldValue && log.newValue
        ? this.calculateChanges(JSON.parse(log.oldValue), JSON.parse(log.newValue))
        : null,
    }));
  }

  /**
   * Calculate changes between old and new values
   */
  private calculateChanges(
    oldValue: Record<string, unknown>,
    newValue: Record<string, unknown>,
  ): Array<{ field: string; oldValue: unknown; newValue: unknown }> {
    const changes: Array<{ field: string; oldValue: unknown; newValue: unknown }> = [];
    const allKeys = new Set([...Object.keys(oldValue || {}), ...Object.keys(newValue || {})]);

    for (const key of allKeys) {
      const oldVal = oldValue?.[key];
      const newVal = newValue?.[key];

      if (oldVal !== newVal) {
        changes.push({
          field: key,
          oldValue: oldVal,
          newValue: newVal,
        });
      }
    }

    return changes;
  }

  /**
   * Clean up old audit logs (for maintenance)
   */
  async cleanupOldLogs(daysToKeep: number = 90): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const result = await this.prisma.auditLog.deleteMany({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
      },
    });

    return result.count;
  }

  // ============================================
  // HELPERS
  // ============================================

  private mapAuditLogResponse(log: {
    id: string;
    userId: string | null;
    user?: { id: string; email: string; role: string } | null;
    action: string;
    entity: string;
    entityId: string | null;
    oldValue: string | null;
    newValue: string | null;
    ipAddress: string | null;
    userAgent: string | null;
    createdAt: Date;
  }): AuditLogResponseDto {
    return {
      id: log.id,
      userId: log.userId ?? undefined,
      user: log.user ?? undefined,
      action: log.action,
      entity: log.entity,
      entityId: log.entityId ?? undefined,
      oldValue: log.oldValue ? JSON.parse(log.oldValue) : undefined,
      newValue: log.newValue ? JSON.parse(log.newValue) : undefined,
      ipAddress: log.ipAddress ?? undefined,
      userAgent: log.userAgent ?? undefined,
      createdAt: log.createdAt,
    };
  }
}
