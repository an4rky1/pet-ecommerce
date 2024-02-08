import { Injectable, Logger } from '@nestjs/common';
import type { IEmailProvider, EmailSendResult } from '../../domain/ports';

@Injectable()
export class MockEmailProvider implements IEmailProvider {
  private readonly logger = new Logger('MockEmailProvider');

  async send(to: string, subject: string, body: string, _templateId?: string): Promise<EmailSendResult> {
    this.logger.log(`Sending email to ${to}: ${subject}`);
    this.logger.debug(`Body: ${body}`);

    return {
      success: true,
      messageId: `mock-${crypto.randomUUID()}`,
    };
  }
}
