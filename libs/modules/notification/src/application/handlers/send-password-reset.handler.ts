import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Injectable, Inject } from '@nestjs/common';
import { SendPasswordResetCommand } from '../commands/send-password-reset.command';
import {
  IEmailProvider,
  INotificationRepository,
  Notification,
} from '../../domain/ports/index';

@Injectable()
@CommandHandler(SendPasswordResetCommand)
export class SendPasswordResetCommandHandler implements ICommandHandler<
  SendPasswordResetCommand,
  void
> {
  constructor(
    @Inject(IEmailProvider) private readonly emailProvider: IEmailProvider,
    @Inject(INotificationRepository)
    private readonly notificationRepo: INotificationRepository,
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
      recipient: command.email ?? '',
      sentAt: undefined,
      createdAt: new Date(),
    };

    const saved = await this.notificationRepo.save(notification);

    try {
      await this.emailProvider.send(
        command.email ?? '',
        notification.subject || '',
        notification.body || '',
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
