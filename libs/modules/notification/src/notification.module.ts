import { DynamicModule, Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KafkaModule } from '@org/core';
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

export interface NotificationModuleConfig {
  enableEvents?: boolean;
  emailProvider?: 'mock' | 'sendgrid' | 'ses';
  smsProvider?: 'mock' | 'twilio';
}

@Module({})
export class NotificationModule {
  static forRoot(config: NotificationModuleConfig = {}): DynamicModule {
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
      ],
      providers: [
        { provide: IEmailProvider, useClass: MockEmailProvider },
        { provide: ISmsProvider, useClass: MockSmsProvider },
        { provide: INotificationRepository, useClass: NotificationRepository },
        NotificationEventConsumer,
        SendWelcomeEmailCommandHandler,
        SendLoginAlertCommandHandler,
        SendPasswordResetCommandHandler,
        SendSmsVerificationCommandHandler,
      ],
      exports: [CqrsModule],
    };
  }
}
