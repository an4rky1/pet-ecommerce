import { Injectable } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { SendSmsVerificationCommand } from '../commands/send-sms-verification.command';
import type { ISmsProvider, INotificationRepository } from '../../domain/ports';
import { Notification } from '../../domain/entities';

@Injectable()
export class SendSmsVerificationCommandHandler implements ICommandHandler<SendSmsVerificationCommand, void> {
  constructor(
    private readonly smsProvider: ISmsProvider,
    private readonly notificationRepo: INotificationRepository,
    private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(command: SendSmsVerificationCommand): Promise<void> {
    const notification: Notification = {
      id: crypto.randomUUID(),
      userId: command.userId,
      type: 'VERIFICATION_CODE',
      channel: 'SMS',
      status: 'PENDING',
      subject: 'Verification Code',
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
