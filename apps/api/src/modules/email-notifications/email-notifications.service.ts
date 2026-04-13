import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import * as nodemailer from 'nodemailer';
import {
  CreateEmailTemplateDto,
  UpdateEmailTemplateDto,
  SendEmailDto,
  SendEmailFromTemplateDto,
  EmailTemplateResponseDto,
  EmailLogResponseDto,
  EmailSettingsDto,
  TestEmailDto,
} from './dto';

@Injectable()
export class EmailNotificationsService {
  private emailSettings: EmailSettingsDto | null = null;

  constructor(private prisma: PrismaService) {}

  /**
   * Load email settings from database or environment
   */
  private async loadEmailSettings(): Promise<EmailSettingsDto> {
    if (this.emailSettings) {
      return this.emailSettings;
    }

    const settings = await this.prisma.emailSetting.findFirst({
      where: { isActive: true },
    });

    if (settings) {
      this.emailSettings = {
        smtpHost: settings.smtpHost,
        smtpPort: settings.smtpPort,
        smtpSecure: settings.smtpSecure,
        smtpUser: settings.smtpUser,
        smtpPass: settings.smtpPass,
        fromEmail: settings.fromEmail,
        fromName: settings.fromName,
        replyTo: settings.replyTo ?? undefined,
        bccAdmin: settings.bccAdmin,
        adminEmail: settings.adminEmail ?? undefined,
        isActive: settings.isActive,
      };
      return this.emailSettings;
    }

    // Fallback to environment variables
    this.emailSettings = {
      smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
      smtpPort: parseInt(process.env.SMTP_PORT || '587'),
      smtpSecure: process.env.SMTP_SECURE !== 'false',
      smtpUser: process.env.SMTP_USER || '',
      smtpPass: process.env.SMTP_PASSWORD || '',
      fromEmail: process.env.SMTP_FROM_EMAIL || 'noreply@pcshop.com',
      fromName: process.env.SMTP_FROM_NAME || 'PC Shop',
      replyTo: process.env.SMTP_REPLY_TO,
      bccAdmin: true,
      adminEmail: process.env.ADMIN_EMAIL,
      isActive: true,
    };
    
    return this.emailSettings;
  }

  /**
   * Send email using nodemailer
   */
  private async sendEmailViaSMTP(data: {
    to: string;
    cc?: string;
    bcc?: string;
    subject: string;
    body: string;
  }): Promise<{ messageId: string }> {
    const settings = await this.loadEmailSettings();

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: settings.smtpHost,
      port: settings.smtpPort,
      secure: settings.smtpSecure, // true for 465, false for other ports
      auth: settings.smtpUser
        ? {
            user: settings.smtpUser,
            pass: settings.smtpPass,
          }
        : undefined,
    });

    // Prepare email options
    const mailOptions: nodemailer.SendMailOptions = {
      from: `"${settings.fromName}" <${settings.fromEmail}>`,
      to: data.to,
      cc: data.cc,
      bcc: data.bcc ? [data.bcc, ...(settings.bccAdmin && settings.adminEmail ? [settings.adminEmail] : [])] : (settings.bccAdmin && settings.adminEmail ? settings.adminEmail : undefined),
      subject: data.subject,
      html: data.body, // Support HTML content
      text: data.body.replace(/<[^>]*>/g, ''), // Plain text fallback
    };

    // Add reply-to if configured
    if (settings.replyTo) {
      mailOptions.replyTo = settings.replyTo;
    }

    try {
      // Send email
      const info = await transporter.sendMail(mailOptions);
      console.log('[EMAIL] Email sent successfully:', {
        messageId: info.messageId,
        to: data.to,
        subject: data.subject,
      });
      return { messageId: info.messageId };
    } catch (error) {
      console.error('[EMAIL] Failed to send email:', error);
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }

  /**
   * List all email templates
   */
  async findAllTemplates(query?: {
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: EmailTemplateResponseDto[]; total: number; page: number; limit: number }> {
    const { isActive, page = 1, limit = 20 } = query || {};

    const where: any = {};
    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [templates, total] = await Promise.all([
      this.prisma.emailTemplate.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.emailTemplate.count({ where }),
    ]);

    return {
      data: templates.map(this.mapTemplateResponse),
      total,
      page,
      limit,
    };
  }

  /**
   * Get email template by ID
   */
  async findTemplate(id: string): Promise<EmailTemplateResponseDto> {
    const template = await this.prisma.emailTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException(`Email template ${id} not found`);
    }

    return this.mapTemplateResponse(template);
  }

  /**
   * Get email template by code
   */
  async findTemplateByCode(code: string): Promise<EmailTemplateResponseDto> {
    const template = await this.prisma.emailTemplate.findUnique({
      where: { code },
    });

    if (!template) {
      throw new NotFoundException(`Email template ${code} not found`);
    }

    return this.mapTemplateResponse(template);
  }

  /**
   * Create new email template
   */
  async createTemplate(dto: CreateEmailTemplateDto): Promise<EmailTemplateResponseDto> {
    // Check for duplicate code
    const existing = await this.prisma.emailTemplate.findUnique({
      where: { code: dto.code },
    });

    if (existing) {
      throw new BadRequestException('Template code already exists');
    }

    const template = await this.prisma.emailTemplate.create({
      data: {
        name: dto.name,
        code: dto.code,
        subject: dto.subject,
        body: dto.body,
        variables: dto.variables || '[]',
        isActive: dto.isActive ?? true,
      },
    });

    return this.mapTemplateResponse(template);
  }

  /**
   * Update email template
   */
  async updateTemplate(id: string, dto: UpdateEmailTemplateDto): Promise<EmailTemplateResponseDto> {
    // Check for duplicate code if changing
    if (dto.code) {
      const existing = await this.prisma.emailTemplate.findFirst({
        where: {
          code: dto.code,
          NOT: { id },
        },
      });

      if (existing) {
        throw new BadRequestException('Template code already exists');
      }
    }

    const template = await this.prisma.emailTemplate.update({
      where: { id },
      data: {
        name: dto.name,
        code: dto.code,
        subject: dto.subject,
        body: dto.body,
        variables: dto.variables,
        isActive: dto.isActive,
      },
    });

    return this.mapTemplateResponse(template);
  }

  /**
   * Delete email template
   */
  async deleteTemplate(id: string): Promise<void> {
    const template = await this.prisma.emailTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException(`Email template ${id} not found`);
    }

    await this.prisma.emailTemplate.delete({
      where: { id },
    });
  }

  /**
   * Send email
   */
  async sendEmail(dto: SendEmailDto, userId?: string): Promise<EmailLogResponseDto> {
    const settings = await this.loadEmailSettings();

    if (!settings.isActive) {
      throw new BadRequestException('Email service is not active');
    }

    // Replace variables in subject and body
    let subject = dto.subject;
    let body = dto.body;

    if (dto.variables) {
      for (const [key, value] of Object.entries(dto.variables)) {
        const placeholder = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
        subject = subject.replace(placeholder, String(value));
        body = body.replace(placeholder, String(value));
      }
    }

    // Create email log entry
    const emailLog = await this.prisma.emailLog.create({
      data: {
        recipient: dto.to,
        cc: dto.cc,
        bcc: dto.bcc,
        subject,
        body,
        status: 'pending',
        retryCount: 0,
      },
    });

    try {
      // Send email
      await this.sendEmailViaSMTP({
        to: dto.to,
        cc: dto.cc,
        bcc: dto.bcc,
        subject,
        body,
      });

      // Update log as sent
      const updated = await this.prisma.emailLog.update({
        where: { id: emailLog.id },
        data: {
          status: 'sent',
          sentAt: new Date(),
        },
      });

      return this.mapEmailLogResponse(updated);
    } catch (error) {
      // Update log as failed
      const updated = await this.prisma.emailLog.update({
        where: { id: emailLog.id },
        data: {
          status: 'failed',
          errorMessage: error.message,
          retryCount: { increment: 1 },
        },
      });

      throw new BadRequestException(`Failed to send email: ${error.message}`);
    }
  }

  /**
   * Send email from template
   */
  async sendEmailFromTemplate(dto: SendEmailFromTemplateDto, userId?: string): Promise<EmailLogResponseDto> {
    // Get template
    const template = await this.findTemplateByCode(dto.templateCode);

    // Send email using template
    return this.sendEmail(
      {
        to: dto.to,
        cc: dto.cc,
        bcc: dto.bcc,
        subject: template.subject,
        body: template.body,
        variables: dto.variables,
      },
      userId,
    );
  }

  /**
   * Send test email
   */
  async sendTestEmail(dto: TestEmailDto, userId?: string): Promise<EmailLogResponseDto> {
    return this.sendEmail(
      {
        to: dto.to,
        subject: dto.subject || 'Test Email from PC Shop',
        body:
          dto.body ||
          `This is a test email sent from PC Shop Management System.\n\nSent at: ${new Date().toISOString()}\n\nIf you received this, the email service is working correctly.`,
      },
      userId,
    );
  }

  /**
   * Get email logs
   */
  async getEmailLogs(query?: {
    recipient?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: EmailLogResponseDto[]; total: number; page: number; limit: number }> {
    const { recipient, status, page = 1, limit = 20 } = query || {};

    const where: any = {};
    if (recipient) {
      where.recipient = { contains: recipient, mode: 'insensitive' };
    }
    if (status) {
      where.status = status;
    }

    const [logs, total] = await Promise.all([
      this.prisma.emailLog.findMany({
        where,
        include: {
          template: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.emailLog.count({ where }),
    ]);

    return {
      data: logs.map(this.mapEmailLogResponse),
      total,
      page,
      limit,
    };
  }

  /**
   * Get email statistics
   */
  async getEmailStatistics(): Promise<any> {
    const [total, byStatus, recentLogs] = await Promise.all([
      this.prisma.emailLog.count(),
      this.prisma.emailLog.groupBy({
        by: ['status'],
        _count: { id: true },
      }),
      this.prisma.emailLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          template: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
    ]);

    return {
      total,
      byStatus: byStatus.map((s) => ({
        status: s.status,
        count: s._count.id,
      })),
      recentLogs: recentLogs.map((log) => ({
        id: log.id,
        recipient: log.recipient,
        subject: log.subject,
        status: log.status,
        templateName: log.template?.name,
        createdAt: log.createdAt,
      })),
    };
  }

  /**
   * Get email settings
   */
  async getEmailSettings(): Promise<EmailSettingsDto> {
    return this.loadEmailSettings();
  }

  /**
   * Update email settings
   */
  async updateEmailSettings(dto: EmailSettingsDto): Promise<EmailSettingsDto> {
    // Upsert settings
    const settings = await this.prisma.emailSetting.upsert({
      where: { id: 'default' },
      create: {
        id: 'default',
        smtpHost: dto.smtpHost,
        smtpPort: dto.smtpPort,
        smtpSecure: dto.smtpSecure,
        smtpUser: dto.smtpUser,
        smtpPass: dto.smtpPass,
        fromEmail: dto.fromEmail,
        fromName: dto.fromName,
        replyTo: dto.replyTo,
        bccAdmin: dto.bccAdmin ?? true,
        adminEmail: dto.adminEmail,
        isActive: dto.isActive ?? true,
      },
      update: {
        smtpHost: dto.smtpHost,
        smtpPort: dto.smtpPort,
        smtpSecure: dto.smtpSecure,
        smtpUser: dto.smtpUser,
        smtpPass: dto.smtpPass,
        fromEmail: dto.fromEmail,
        fromName: dto.fromName,
        replyTo: dto.replyTo,
        bccAdmin: dto.bccAdmin,
        adminEmail: dto.adminEmail,
        isActive: dto.isActive,
      },
    });

    this.emailSettings = {
      smtpHost: settings.smtpHost,
      smtpPort: settings.smtpPort,
      smtpSecure: settings.smtpSecure,
      smtpUser: settings.smtpUser,
      smtpPass: settings.smtpPass,
      fromEmail: settings.fromEmail,
      fromName: settings.fromName,
      replyTo: settings.replyTo ?? undefined,
      bccAdmin: settings.bccAdmin,
      adminEmail: settings.adminEmail ?? undefined,
      isActive: settings.isActive,
    };

    return this.emailSettings;
  }

  // ============================================
  // HELPERS
  // ============================================

  private mapTemplateResponse(template: any): EmailTemplateResponseDto {
    return {
      id: template.id,
      name: template.name,
      code: template.code,
      subject: template.subject,
      body: template.body,
      variables: template.variables,
      isActive: template.isActive,
      createdAt: template.createdAt,
      updatedAt: template.updatedAt,
    };
  }

  private mapEmailLogResponse(log: any): EmailLogResponseDto {
    return {
      id: log.id,
      templateId: log.templateId,
      recipient: log.recipient,
      cc: log.cc,
      bcc: log.bcc,
      subject: log.subject,
      body: log.body,
      status: log.status,
      sentAt: log.sentAt,
      deliveredAt: log.deliveredAt,
      openedAt: log.openedAt,
      clickedAt: log.clickedAt,
      errorMessage: log.errorMessage,
      retryCount: log.retryCount,
      metadata: log.metadata,
      createdAt: log.createdAt,
    };
  }
}
