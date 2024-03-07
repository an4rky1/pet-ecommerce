import { Injectable, Inject, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import type {
  IEmailProvider,
  EmailSendResult,
} from '../../domain/ports/email-provider.port';
import { SENDGRID_MODULE_OPTIONS } from './sendgrid.interface';
import type { ISendGridOptions } from './sendgrid.interface';
import { SendGridEmailProvider } from './sendgrid-email.provider';

export interface QueuedEmailJob {
  to: string;
  subject: string;
  body: string;
  templateId?: string;
}

export const EMAIL_QUEUE = 'email';

@Injectable()
export class QueuedEmailProvider implements IEmailProvider {
  private readonly logger = new Logger(QueuedEmailProvider.name);
  private readonly syncProvider: SendGridEmailProvider;

  constructor(
    @InjectQueue(EMAIL_QUEUE) private readonly emailQueue: Queue,
    @Inject(SENDGRID_MODULE_OPTIONS) options: ISendGridOptions,
  ) {
    this.syncProvider = new SendGridEmailProvider(options);
  }

  async send(
    to: string,
    subject: string,
    body: string,
    templateId?: string,
  ): Promise<EmailSendResult> {
    const job = await this.emailQueue.add<QueuedEmailJob>(
      'send',
      { to, subject, body, templateId },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
      },
    );

    this.logger.log(`Queued email job ${job.id} for ${to}`);
    return { success: true, messageId: `job-${job.id}` };
  }
}
