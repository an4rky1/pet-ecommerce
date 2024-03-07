import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Injectable, Inject } from '@nestjs/common';
import { SendLoginAlertCommand } from '../commands/send-login-alert.command';
import {
  IEmailProvider,
  INotificationRepository,
  Notification,
} from '../../domain/ports/index';

@Injectable()
@CommandHandler(SendLoginAlertCommand)
export class SendLoginAlertCommandHandler implements ICommandHandler<
  SendLoginAlertCommand,
  void
> {
  constructor(
    @Inject(IEmailProvider) private readonly emailProvider: IEmailProvider,
    @Inject(INotificationRepository)
    private readonly notificationRepo: INotificationRepository,
  ) {}

  async execute(command: SendLoginAlertCommand): Promise<void> {
    const notification: Notification = {
      id: crypto.randomUUID(),
      userId: command.userId,
      type: 'LOGIN_ALERT',
      channel: 'EMAIL',
      status: 'PENDING',
      subject: 'New login to your account',
      body: `New login detected from IP: ${command.ip ?? 'unknown'}, Device: ${command.userAgent ?? 'unknown'}`,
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
