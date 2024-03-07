import { Injectable, Logger } from '@nestjs/common';
import { Process, Processor } from '@nestjs/bull';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { SendGridEmailProvider } from './providers/sendgrid-email.provider';
import { EMAIL_QUEUE, QueuedEmailJob } from './providers/queued-email.provider';

@Processor(EMAIL_QUEUE)
@Injectable()
export class EmailProcessor {
  private readonly logger = new Logger(EmailProcessor.name);

  constructor(
    @InjectQueue(EMAIL_QUEUE) private readonly emailQueue: Queue,
    private readonly sendGridProvider: SendGridEmailProvider,
  ) {}

  @Process('send')
  async handleSend(job: {
    id: number;
    data: QueuedEmailJob;
    attemptsMade: number;
  }) {
    const { to, subject, body, templateId } = job.data;
    this.logger.log(
      `Processing email job ${job.id} to ${to} (attempt ${job.attemptsMade + 1})`,
    );

    const result = await this.sendGridProvider.send(
      to,
      subject,
      body,
      templateId,
    );

    if (!result.success) {
      this.logger.error(`Failed to send email to ${to}: ${result.error}`);
      throw new Error(result.error);
    }

    this.logger.log(
      `Email sent successfully to ${to}, messageId: ${result.messageId}`,
    );
    return result;
  }
}
