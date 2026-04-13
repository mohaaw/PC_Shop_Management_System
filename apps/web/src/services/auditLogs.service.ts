import api from './api';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface AuditLog {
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
  createdAt: string;
}

export interface AuditLogStatistics {
  totalLogs: number;
  byAction: { action: string; count: number }[];
  byEntity: { entity: string; count: number }[];
  byUser: { userId: string; userEmail: string; count: number }[];
  recentActivity: AuditLog[];
}

export interface AuditLogQueryParams {
  userId?: string;
  action?: string;
  entity?: string;
  entityId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface CreateAuditLogDto {
  userId?: string;
  action?: string;
  entity?: string;
  entityId?: string;
  oldValue?: any;
  newValue?: any;
  ipAddress?: string;
  userAgent?: string;
}

// ============================================================================
// AUDIT LOGS SERVICE
// ============================================================================

export const auditLogsService = {
  /**
   * Get all audit logs with filters
   */
  async findAll(params?: AuditLogQueryParams): Promise<{
    data: AuditLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    const response = await api.get('/audit-logs', { params });
    return response.data;
  },

  /**
   * Get audit log by ID
   */
  async findOne(id: string): Promise<AuditLog> {
    const response = await api.get(`/audit-logs/${id}`);
    return response.data;
  },

  /**
   * Get audit logs for a specific entity
   */
  async findByEntity(entity: string, entityId: string): Promise<AuditLog[]> {
    const response = await api.get(`/audit-logs/entity/${entity}/${entityId}`);
    return response.data;
  },

  /**
   * Get activity timeline for a specific entity
   */
  async getActivityTimeline(entity: string, entityId: string): Promise<any[]> {
    const response = await api.get(`/audit-logs/entity/${entity}/${entityId}/timeline`);
    return response.data;
  },

  /**
   * Get audit logs for a specific user
   */
  async findByUser(userId: string, limit?: number): Promise<AuditLog[]> {
    const response = await api.get(`/audit-logs/user/${userId}`, {
      params: { limit },
    });
    return response.data;
  },

  /**
   * Get audit log statistics
   */
  async getStatistics(): Promise<AuditLogStatistics> {
    const response = await api.get('/audit-logs/statistics');
    return response.data;
  },

  /**
   * Create audit log entry
   */
  async create(data: CreateAuditLogDto): Promise<AuditLog> {
    const response = await api.post('/audit-logs', data);
    return response.data;
  },
};

export default auditLogsService;
