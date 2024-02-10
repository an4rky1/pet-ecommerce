import { Injectable, Inject } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { SendWelcomeEmailCommand } from '../commands/send-welcome-email.command';
import { IEmailProvider, INotificationRepository } from '../../domain/ports';
import { Notification } from '../../domain/entities';

export interface SendNotificationResult {
  success: boolean;
  notificationId: string;
}

@Injectable()
export class SendWelcomeEmailCommandHandler implements ICommandHandler<SendWelcomeEmailCommand, SendNotificationResult> {
  constructor(
    @Inject(IEmailProvider) private readonly emailProvider: IEmailProvider,
    @Inject(INotificationRepository) private readonly notificationRepo: INotificationRepository,
    @Inject(IEventPublisher) private readonly eventPublisher: IEventPublisher,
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

      await this.eventPublisher.publish({
        type: 'notification.sent',
        notificationId: saved.id,
        userId: command.userId,
        channel: 'EMAIL',
        occurredAt: new Date().toISOString(),
      });

      return { success: true, notificationId: saved.id };
    } catch (error) {
      saved.status = 'FAILED';
      await this.notificationRepo.save(saved);

      await this.eventPublisher.publish({
        type: 'notification.failed',
        notificationId: saved.id,
        userId: command.userId,
        channel: 'EMAIL',
        error: error instanceof Error ? error.message : 'Unknown error',
        occurredAt: new Date().toISOString(),
      });

      return { success: false, notificationId: saved.id };
    }
  }
}
