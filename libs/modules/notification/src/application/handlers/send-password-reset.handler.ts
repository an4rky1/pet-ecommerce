import { Injectable } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { SendPasswordResetCommand } from '../commands/send-password-reset.command';
import type { IEmailProvider, INotificationRepository } from '../../domain/ports';
import { Notification } from '../../domain/entities';

@Injectable()
export class SendPasswordResetCommandHandler implements ICommandHandler<SendPasswordResetCommand, void> {
  constructor(
    private readonly emailProvider: IEmailProvider,
    private readonly notificationRepo: INotificationRepository,
    private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(command: SendPasswordResetCommand): Promise<void> {
    const resetLink = `https://example.com/reset?token=${command.resetToken}`;

    const notification: Notification = {
      id: crypto.randomUUID(),
      userId: command.userId,
      type: 'PASSWORD_RESET',
      channel: 'EMAIL',
      status: 'PENDING',
      subject: 'Reset your password',
      body: `Click the link to reset your password: ${resetLink}`,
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
    } catch {
      saved.status = 'FAILED';
      await this.notificationRepo.save(saved);
    }
  }
}
