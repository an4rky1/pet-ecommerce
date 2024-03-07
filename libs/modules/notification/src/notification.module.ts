import { DynamicModule, Module, Global } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { KafkaModule, QueueModule } from '@org/core';
import { ENV } from '@org/shared';
import { NotificationEntity } from './infrastructure/persistence/entities';
import { NotificationRepository } from './infrastructure/persistence/repositories/notification.repository.impl';
import { MockEmailProvider } from './infrastructure/providers/mock-email.provider';
import { MockSmsProvider } from './infrastructure/providers/mock-sms.provider';
import { NotificationEventConsumer } from './infrastructure/messaging/consumers';
import {
  IEmailProvider,
  ISmsProvider,
  INotificationRepository,
} from './domain/ports/index';
import {
  SendWelcomeEmailCommandHandler,
  SendLoginAlertCommandHandler,
  SendPasswordResetCommandHandler,
  SendSmsVerificationCommandHandler,
} from './application/handlers';
import { SendGridEmailProvider } from './infrastructure/providers/sendgrid-email.provider';
import {
  QueuedEmailProvider,
  EMAIL_QUEUE,
} from './infrastructure/providers/queued-email.provider';
import { EmailProcessor } from './infrastructure/email.processor';
import { TwilioSmsProvider } from './infrastructure/providers/twilio.interface';
import {
  ISendGridOptions,
  SENDGRID_MODULE_OPTIONS,
} from './infrastructure/providers/sendgrid.interface';
import {
  ITwilioOptions,
  TWILIO_MODULE_OPTIONS,
} from './infrastructure/providers/twilio.interface';

export interface NotificationModuleConfig {
  enableEvents?: boolean;
  emailProvider?: 'mock' | 'sendgrid';
  smsProvider?: 'mock' | 'twilio';
  sendgridOptions?: ISendGridOptions;
  twilioOptions?: ITwilioOptions;
}

@Module({})
export class NotificationModule {
  static forRoot(config: NotificationModuleConfig = {}): DynamicModule {
    const emailProvider = config.emailProvider ?? 'mock';
    const smsProvider = config.smsProvider ?? 'mock';

    const emailProviders = [];
    if (emailProvider === 'sendgrid' && config.sendgridOptions?.apiKey) {
      emailProviders.push({
        provide: SENDGRID_MODULE_OPTIONS,
        useValue: config.sendgridOptions,
      });
      emailProviders.push({
        provide: IEmailProvider,
        useClass: QueuedEmailProvider,
      });
    } else {
      emailProviders.push({
        provide: IEmailProvider,
        useClass: MockEmailProvider,
      });
    }

    const smsProviders = [];
    if (smsProvider === 'twilio' && config.twilioOptions?.accountSid) {
      smsProviders.push({
        provide: TWILIO_MODULE_OPTIONS,
        useValue: config.twilioOptions,
      });
      smsProviders.push({
        provide: ISmsProvider,
        useClass: TwilioSmsProvider,
      });
    } else {
      smsProviders.push({
        provide: ISmsProvider,
        useClass: MockSmsProvider,
      });
    }

    return {
      module: NotificationModule,
      imports: [
        CqrsModule,
        TypeOrmModule.forFeature([NotificationEntity]),
        KafkaModule.forRoot({
          brokers: ENV.KAFKA_BROKERS,
          clientId: 'notification-service',
          consumer: {
            groupId: 'notifications-consumer',
          },
          dlq: { enabled: true },
          tracing: { enabled: true },
        }),
        BullModule.registerQueue({ name: EMAIL_QUEUE }),
      ],
      providers: [
        ...emailProviders,
        ...smsProviders,
        { provide: INotificationRepository, useClass: NotificationRepository },
        NotificationEventConsumer,
        SendWelcomeEmailCommandHandler,
        SendLoginAlertCommandHandler,
        SendPasswordResetCommandHandler,
        SendSmsVerificationCommandHandler,
        EmailProcessor,
        SendGridEmailProvider,
      ],
      exports: [CqrsModule, BullModule],
    };
  }
}
