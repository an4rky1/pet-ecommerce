import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Injectable, Inject } from '@nestjs/common';
import { SendWelcomeEmailCommand } from '../commands/send-welcome-email.command';
import { IEmailProvider, INotificationRepository } from '../../domain/ports';
import { Notification } from '../../domain/entities';

export interface SendNotificationResult {
  success: boolean;
  notificationId: string;
}

@Injectable()
@CommandHandler(SendWelcomeEmailCommand)
export class SendWelcomeEmailCommandHandler implements ICommandHandler<SendWelcomeEmailCommand, SendNotificationResult> {
  constructor(
    @Inject(IEmailProvider) private readonly emailProvider: IEmailProvider,
    @Inject(INotificationRepository) private readonly notificationRepo: INotificationRepository,
  ) {}

  async execute(command: SendWelcomeEmailCommand): Promise<SendNotificationResult> {
    const notification: Notification = {
      id: crypto.randomUUID(),
      userId: command.userId,
      type: 'WELCOME_EMAIL',
      channel: 'EMAIL',
      status: 'PENDING',
      subject: 'Welcome to our platform!',
      body: `Hello ${command.name}, welcome to our platform!`,
      recipient: command.email,
      sentAt: null,
      createdAt: new Date(),
    };

    const saved = await this.notificationRepo.save(notification);

    try {
      await this.emailProvider.send(
        command.email,
        notification.subject,
        notification.body,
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
