import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Injectable, Inject } from '@nestjs/common';
import { SendWelcomeEmailCommand } from '../commands/send-welcome-email.command';
import {
  IEmailProvider,
  INotificationRepository,
  Notification,
} from '../../domain/ports/index';
import { emailTemplateEngine } from '../../infrastructure/templates/email-templates';

export interface SendNotificationResult {
  success: boolean;
  notificationId: string;
}

@Injectable()
@CommandHandler(SendWelcomeEmailCommand)
export class SendWelcomeEmailCommandHandler implements ICommandHandler<
  SendWelcomeEmailCommand,
  SendNotificationResult
> {
  constructor(
    @Inject(IEmailProvider) private readonly emailProvider: IEmailProvider,
    @Inject(INotificationRepository)
    private readonly notificationRepo: INotificationRepository,
  ) {}

  async execute(
    command: SendWelcomeEmailCommand,
  ): Promise<SendNotificationResult> {
    const template = emailTemplateEngine.render('welcome', {
      appName: 'SaaS App',
      firstName: command.name || 'User',
      verificationUrl: command.verificationUrl || 'https://example.com/verify',
    });

    const notification: Notification = {
      id: crypto.randomUUID(),
      userId: command.userId,
      type: 'WELCOME_EMAIL',
      channel: 'EMAIL',
      status: 'PENDING',
      subject: template?.subject || 'Welcome to our platform!',
      body: template?.body || `Hello ${command.name}, welcome to our platform!`,
      recipient: command.email,
      sentAt: undefined,
      createdAt: new Date(),
    };

    const saved = await this.notificationRepo.save(notification);

    try {
      await this.emailProvider.send(
        command.email ?? '',
        notification.subject || '',
        notification.body || '',
        'internal:welcome',
      );

      saved.status = 'SENT';
      saved.sentAt = new Date();
      await this.notificationRepo.save(saved);

      return { success: true, notificationId: saved.id };
    } catch {
      saved.status = 'FAILED';
      await this.notificationRepo.save(saved);

      return { success: false, notificationId: saved.id };
    }
  }
}
