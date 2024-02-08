import { Injectable, Logger } from '@nestjs/common';
import type { ISmsProvider, SmsSendResult } from '../../domain/ports';

@Injectable()
export class MockSmsProvider implements ISmsProvider {
  private readonly logger = new Logger('MockSmsProvider');

  async send(to: string, body: string, _templateId?: string): Promise<SmsSendResult> {
    this.logger.log(`Sending SMS to ${to}: ${body}`);

    return {
      success: true,
      messageId: `mock-sms-${crypto.randomUUID()}`,
    };
  }
}
