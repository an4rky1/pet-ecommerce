import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Injectable, Inject } from '@nestjs/common';
import { SendSmsVerificationCommand } from '../commands/send-sms-verification.command';
import {
  ISmsProvider,
  INotificationRepository,
  Notification,
} from '../../domain/ports/index';

const SMS_TEMPLATES: Record<string, string> = {
  verification: 'Your verification code is: {{code}}',
  'login-alert': 'New login to your account. If not you, contact support.',
  welcome: 'Welcome to SaaS App! Your account has been created.',
  'password-reset': 'Your password reset code is: {{code}}',
};

@Injectable()
@CommandHandler(SendSmsVerificationCommand)
export class SendSmsVerificationCommandHandler implements ICommandHandler<
  SendSmsVerificationCommand,
  void
> {
  constructor(
    @Inject(ISmsProvider) private readonly smsProvider: ISmsProvider,
    @Inject(INotificationRepository)
    private readonly notificationRepo: INotificationRepository,
  ) {}

  async execute(command: SendSmsVerificationCommand): Promise<void> {
    const template =
      SMS_TEMPLATES[command.code] || SMS_TEMPLATES['verification'];
    const body = template.replace('{{code}}', command.code);

    const notification: Notification = {
      id: crypto.randomUUID(),
      userId: command.userId,
      type: 'SMS_VERIFICATION',
      channel: 'SMS',
      status: 'PENDING',
      subject: 'SMS Notification',
      body,
      recipient: command.phoneNumber,
      sentAt: undefined,
      createdAt: new Date(),
    };

    const saved = await this.notificationRepo.save(notification);

    try {
      await this.smsProvider.send(command.phoneNumber, body);

      saved.status = 'SENT';
      saved.sentAt = new Date();
      await this.notificationRepo.save(saved);
    } catch {
      saved.status = 'FAILED';
      await this.notificationRepo.save(saved);
    }
  }
}
