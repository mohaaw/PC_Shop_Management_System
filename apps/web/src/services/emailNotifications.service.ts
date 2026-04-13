// Re-export emailService as emailNotificationsService for compatibility
import { emailService } from './email.service';

export { emailService as emailNotificationsService };
export default emailService;

// Re-export all types
export type {
  EmailTemplate,
  EmailLog,
  EmailSettings,
  SendEmailDto,
  SendEmailFromTemplateDto,
  CreateEmailTemplateDto,
  UpdateEmailTemplateDto,
} from './email.service';
