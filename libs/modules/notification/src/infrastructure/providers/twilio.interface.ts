import { Injectable, Inject, Logger } from '@nestjs/common';
import type { SmsSendResult } from '../../domain/ports/sms-provider.port';

export interface ITwilioOptions {
  accountSid: string;
  authToken: string;
  fromNumber: string;
}

export const TWILIO_MODULE_OPTIONS = Symbol('TWILIO_MODULE_OPTIONS');

@Injectable()
export class TwilioSmsProvider {
  private readonly logger = new Logger(TwilioSmsProvider.name);
  private client: any;

  constructor(
    @Inject(TWILIO_MODULE_OPTIONS)
    private readonly options: ITwilioOptions,
  ) {
    this.initializeClient();
  }

  private initializeClient() {
    if (
      !this.options.accountSid ||
      !this.options.authToken ||
      !this.options.fromNumber
    ) {
      this.logger.warn(
        'Twilio credentials not fully configured, using mock mode',
      );
      return;
    }
    const twilio = require('twilio');
    this.client = twilio(this.options.accountSid, this.options.authToken);
    this.logger.log('Twilio client initialized');
  }

  async send(to: string, body: string): Promise<SmsSendResult> {
    if (!this.client) {
      this.logger.log(`[MOCK] Sending SMS to ${to}: ${body}`);
      return { success: true, messageId: `mock-${Date.now()}` };
    }
    const twilio = require('twilio');
    this.client = twilio(this.options.accountSid, this.options.authToken);
    this.logger.log('Twilio client initialized');
  }

  async send(to: string, body: string): Promise<SmsSendResult> {
    this.logger.log(
      `SMS send: to=${to}, body=${body}, client=${!!this.client}`,
    );

    if (!this.client) {
      this.logger.log(`[MOCK] Sending SMS to ${to}: ${body}`);
      return { success: true, messageId: `mock-${Date.now()}` };
    }
    const twilio = require('twilio');
    this.client = twilio(this.options.accountSid, this.options.authToken);
    this.logger.log('Twilio client initialized');
  }

  async send(to: string, body: string): Promise<SmsSendResult> {
    if (!this.client) {
      this.logger.log(`[MOCK] Sending SMS to ${to}: ${body}`);
      return { success: true, messageId: `mock-${Date.now()}` };
    }

    try {
      const normalizedTo = this.normalizePhoneNumber(to);
      const message = await this.client.messages.create({
        body,
        to: normalizedTo,
        from: this.options.fromNumber,
      });

      return { success: true, messageId: message.sid };
    } catch (error) {
      this.logger.error(`Failed to send SMS: ${error}`);
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  private normalizePhoneNumber(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('0')) {
      return `+38${cleaned}`;
    }
    if (!cleaned.startsWith('+')) {
      return `+${cleaned}`;
    }
    return phone;
  }
}
