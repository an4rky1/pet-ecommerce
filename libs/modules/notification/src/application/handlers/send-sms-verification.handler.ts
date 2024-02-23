import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Injectable, Inject } from '@nestjs/common';
import { SendSmsVerificationCommand } from '../commands/send-sms-verification.command';
import { ISmsProvider, INotificationRepository } from '../../domain/ports';
import { Notification } from '../../domain/entities';

@Injectable()
@CommandHandler(SendSmsVerificationCommand)
export class SendSmsVerificationCommandHandler implements ICommandHandler<SendSmsVerificationCommand, void> {
  constructor(
    @Inject(ISmsProvider) private readonly smsProvider: ISmsProvider,
    @Inject(INotificationRepository) private readonly notificationRepo: INotificationRepository,
  ) {}

  async execute(command: SendSmsVerificationCommand): Promise<void> {
    const notification: Notification = {
      id: crypto.randomUUID(),
      userId: command.userId,
      type: 'SMS_VERIFICATION',
      channel: 'SMS',
      status: 'PENDING',
      subject: 'Verification code',
      body: `Your verification code is: ${command.code}`,
      recipient: command.phoneNumber,
      sentAt: null,
      createdAt: new Date(),
    };

    const saved = await this.notificationRepo.save(notification);

    try {
      await this.smsProvider.send(
        command.phoneNumber,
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
