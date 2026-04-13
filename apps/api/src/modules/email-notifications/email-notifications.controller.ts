import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { EmailNotificationsService } from './email-notifications.service';
import {
  CreateEmailTemplateDto,
  UpdateEmailTemplateDto,
  SendEmailDto,
  SendEmailFromTemplateDto,
  TestEmailDto,
  EmailSettingsDto,
} from './dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';

@Controller('api/email')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EmailNotificationsController {
  constructor(private readonly emailService: EmailNotificationsService) {}

  // ==========================================================================
  // TEMPLATES
  // ==========================================================================

  @Get('templates')
  async findAllTemplates(
    @Query('isActive') isActive?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.emailService.findAllTemplates({
      isActive: isActive ? isActive === 'true' : undefined,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    });
  }

  @Get('templates/:id')
  async findTemplate(@Param('id', ParseUUIDPipe) id: string) {
    return this.emailService.findTemplate(id);
  }

  @Get('templates/code/:code')
  async findTemplateByCode(@Param('code') code: string) {
    return this.emailService.findTemplateByCode(code);
  }

  @Post('templates')
  @Roles('admin', 'manager')
  async createTemplate(@Body() dto: CreateEmailTemplateDto) {
    return this.emailService.createTemplate(dto);
  }

  @Put('templates/:id')
  @Roles('admin', 'manager')
  async updateTemplate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEmailTemplateDto,
  ) {
    return this.emailService.updateTemplate(id, dto);
  }

  @Delete('templates/:id')
  @Roles('admin', 'manager')
  async deleteTemplate(@Param('id', ParseUUIDPipe) id: string) {
    return this.emailService.deleteTemplate(id);
  }

  // ==========================================================================
  // SEND EMAILS
  // ==========================================================================

  @Post('send')
  @Roles('admin', 'manager')
  async sendEmail(@Body() dto: SendEmailDto) {
    return this.emailService.sendEmail(dto);
  }

  @Post('send-from-template')
  @Roles('admin', 'manager')
  async sendEmailFromTemplate(@Body() dto: SendEmailFromTemplateDto) {
    return this.emailService.sendEmailFromTemplate(dto);
  }

  @Post('send-test')
  @Roles('admin', 'manager')
  async sendTestEmail(@Body() dto: TestEmailDto) {
    return this.emailService.sendTestEmail(dto);
  }

  // ==========================================================================
  // LOGS & STATISTICS
  // ==========================================================================

  @Get('logs')
  @Roles('admin', 'manager')
  async getEmailLogs(
    @Query('recipient') recipient?: string,
    @Query('status') status?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.emailService.getEmailLogs({
      recipient,
      status,
      page: page ? parseInt(page.toString()) : 1,
      limit: limit ? parseInt(limit.toString()) : 20,
    });
  }

  @Get('statistics')
  @Roles('admin', 'manager')
  async getEmailStatistics() {
    return this.emailService.getEmailStatistics();
  }

  // ==========================================================================
  // SETTINGS
  // ==========================================================================

  @Get('settings')
  @Roles('admin')
  async getEmailSettings() {
    return this.emailService.getEmailSettings();
  }

  @Put('settings')
  @Roles('admin')
  async updateEmailSettings(@Body() dto: EmailSettingsDto) {
    return this.emailService.updateEmailSettings(dto);
  }
}
