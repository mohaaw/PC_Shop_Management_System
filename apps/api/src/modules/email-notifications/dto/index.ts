import { IsString, IsOptional, IsBoolean, IsEmail, IsNotEmpty, IsObject } from 'class-validator';

export class CreateEmailTemplateDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  body: string;

  @IsOptional()
  @IsString()
  variables?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UpdateEmailTemplateDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  code?: string;

  @IsString()
  @IsOptional()
  subject?: string;

  @IsString()
  @IsOptional()
  body?: string;

  @IsString()
  @IsOptional()
  variables?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class SendEmailDto {
  @IsEmail()
  @IsNotEmpty()
  to: string;

  @IsOptional()
  @IsString()
  cc?: string;

  @IsOptional()
  @IsString()
  bcc?: string;

  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  body: string;

  @IsOptional()
  @IsObject()
  variables?: Record<string, any>;

  @IsOptional()
  @IsString()
  templateCode?: string;
}

export class SendEmailFromTemplateDto {
  @IsEmail()
  @IsNotEmpty()
  to: string;

  @IsOptional()
  @IsString()
  cc?: string;

  @IsOptional()
  @IsString()
  bcc?: string;

  @IsString()
  @IsNotEmpty()
  templateCode: string;

  @IsOptional()
  @IsObject()
  variables?: Record<string, any>;
}

export class EmailTemplateResponseDto {
  id: string;
  name: string;
  code: string;
  subject: string;
  body: string;
  variables: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class EmailLogResponseDto {
  id: string;
  templateId?: string;
  recipient: string;
  cc?: string;
  bcc?: string;
  subject: string;
  body: string;
  status: string;
  sentAt?: Date;
  deliveredAt?: Date;
  openedAt?: Date;
  clickedAt?: Date;
  errorMessage?: string;
  retryCount: number;
  metadata?: string;
  createdAt: Date;
}

export class EmailSettingsDto {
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

export class TestEmailDto {
  @IsEmail()
  @IsNotEmpty()
  to: string;

  @IsString()
  @IsOptional()
  subject?: string;

  @IsString()
  @IsOptional()
  body?: string;
}
