import api from './api';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface EmailTemplate {
  id: string;
  name: string;
  code: string;
  subject: string;
  body: string;
  variables: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmailLog {
  id: string;
  templateId?: string;
  recipient: string;
  cc?: string;
  bcc?: string;
  subject: string;
  body: string;
  status: 'pending' | 'sent' | 'delivered' | 'opened' | 'clicked' | 'failed';
  sentAt?: string;
  deliveredAt?: string;
  openedAt?: string;
  clickedAt?: string;
  errorMessage?: string;
  retryCount: number;
  metadata?: string;
  createdAt: string;
}

export interface EmailSettings {
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPass: string;
  fromEmail: string;
  fromName: string;
  replyTo?: string;
  bccAdmin?: boolean;
  adminEmail?: string;
  isActive?: boolean;
}

export interface SendEmailDto {
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  body: string;
  variables?: Record<string, any>;
  templateCode?: string;
}

export interface SendEmailFromTemplateDto {
  to: string;
  cc?: string;
  bcc?: string;
  templateCode: string;
  variables?: Record<string, any>;
}

export interface CreateEmailTemplateDto {
  name: string;
  code: string;
  subject: string;
  body: string;
  variables?: string;
  isActive?: boolean;
}

export interface UpdateEmailTemplateDto {
  name?: string;
  code?: string;
  subject?: string;
  body?: string;
  variables?: string;
  isActive?: boolean;
}

// ============================================================================
// EMAIL SERVICE
// ============================================================================

export const emailService = {
  // ==========================================================================
  // TEMPLATES
  // ==========================================================================

  /**
   * Get all email templates
   */
  async getTemplates(params?: {
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: EmailTemplate[]; total: number; page: number; limit: number }> {
    const response = await api.get('/email/templates', { params });
    return response.data;
  },

  /**
   * Get email template by ID
   */
  async getTemplate(id: string): Promise<EmailTemplate> {
    const response = await api.get(`/email/templates/${id}`);
    return response.data;
  },

  /**
   * Get email template by code
   */
  async getTemplateByCode(code: string): Promise<EmailTemplate> {
    const response = await api.get(`/email/templates/code/${code}`);
    return response.data;
  },

  /**
   * Create new email template
   */
  async createTemplate(data: CreateEmailTemplateDto): Promise<EmailTemplate> {
    const response = await api.post('/email/templates', data);
    return response.data;
  },

  /**
   * Update email template
   */
  async updateTemplate(id: string, data: UpdateEmailTemplateDto): Promise<EmailTemplate> {
    const response = await api.put(`/email/templates/${id}`, data);
    return response.data;
  },

  /**
   * Delete email template
   */
  async deleteTemplate(id: string): Promise<void> {
    await api.delete(`/email/templates/${id}`);
  },

  // ==========================================================================
  // SEND EMAILS
  // ==========================================================================

  /**
   * Send email
   */
  async sendEmail(data: SendEmailDto): Promise<EmailLog> {
    const response = await api.post('/email/send', data);
    return response.data;
  },

  /**
   * Send email from template
   */
  async sendEmailFromTemplate(data: SendEmailFromTemplateDto): Promise<EmailLog> {
    const response = await api.post('/email/send-from-template', data);
    return response.data;
  },

  /**
   * Send test email
   */
  async sendTestEmail(to: string, subject?: string, body?: string): Promise<EmailLog> {
    const response = await api.post('/email/send-test', { to, subject, body });
    return response.data;
  },

  // ==========================================================================
  // LOGS & STATISTICS
  // ==========================================================================

  /**
   * Get email logs
   */
  async getEmailLogs(params?: {
    recipient?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: EmailLog[]; total: number; page: number; limit: number }> {
    const response = await api.get('/email/logs', { params });
    return response.data;
  },

  /**
   * Get email statistics
   */
  async getStatistics(): Promise<{
    total: number;
    byStatus: { status: string; count: number }[];
    recentLogs: {
      id: string;
      recipient: string;
      subject: string;
      status: string;
      templateName?: string;
      createdAt: string;
    }[];
  }> {
    const response = await api.get('/email/statistics');
    return response.data;
  },

  // ==========================================================================
  // SETTINGS
  // ==========================================================================

  /**
   * Get email settings
   */
  async getSettings(): Promise<EmailSettings> {
    const response = await api.get('/email/settings');
    return response.data;
  },

  /**
   * Update email settings
   */
  async updateSettings(data: EmailSettings): Promise<EmailSettings> {
    const response = await api.put('/email/settings', data);
    return response.data;
  },
};

export default emailService;
