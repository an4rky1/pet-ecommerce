import { Injectable, Inject, Logger } from '@nestjs/common';
import type {
  IEmailProvider,
  EmailSendResult,
} from '../../domain/ports/email-provider.port';
import type { ISendGridOptions } from './sendgrid.interface';
import { SENDGRID_MODULE_OPTIONS } from './sendgrid.interface';
import {
  emailTemplateEngine,
  EmailTemplateData,
} from '../templates/email-templates';

@Injectable()
export class SendGridEmailProvider implements IEmailProvider {
  private readonly logger = new Logger(SendGridEmailProvider.name);
  private sgMail: any;

  constructor(
    @Inject(SENDGRID_MODULE_OPTIONS)
    private readonly options: ISendGridOptions,
  ) {
    this.initializeClient();
  }

  private initializeClient() {
    if (!this.options.apiKey) {
      this.logger.warn('SendGrid API key not configured, using mock mode');
      return;
    }
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(this.options.apiKey);
    this.sgMail = sgMail;
    this.logger.log('SendGrid client initialized');
  }

  async send(
    to: string,
    subject: string,
    body: string,
    templateId?: string,
  ): Promise<EmailSendResult> {
    if (!this.sgMail) {
      this.logger.log(`[MOCK] Sending email to ${to}: ${subject}`);
      return { success: true, messageId: `mock-${Date.now()}` };
    }

    try {
      const msg: Record<string, unknown> = {
        to,
        from: this.options.fromEmail,
        subject,
        text: body,
        html: body,
      };

      if (templateId && templateId.startsWith('internal:')) {
        const templateKey = templateId.replace('internal:', '');
        const rendered = emailTemplateEngine.render(
          templateKey,
          (this.options.dynamicTemplateData as EmailTemplateData) || {},
        );
        if (rendered) {
          msg.subject = rendered.subject;
          msg.html = rendered.body;
          msg.text = rendered.body.replace(/<[^>]*>/g, '');
        }
      } else if (templateId) {
        msg.templateId = templateId;
        if (this.options.dynamicTemplateData) {
          msg.dynamicTemplateData = this.options.dynamicTemplateData;
        }
      }

      const [response] = await this.sgMail.send(msg);

      return {
        success: true,
        messageId: response?.headers?.['x-message-id'] ?? `sg-${Date.now()}`,
      };
    } catch (error) {
      this.logger.error(`Failed to send email: ${error}`);
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }
}
