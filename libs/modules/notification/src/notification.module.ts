import { DynamicModule, Module, Provider } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommandBus, IEventPublisher, KafkaEventPublisher } from '@org/core';
import { NotificationEntity } from './infrastructure/entities';
import { NotificationRepository } from './infrastructure/repositories/notification.repository';
import { MockEmailProvider } from './infrastructure/providers/mock-email.provider';
import { MockSmsProvider } from './infrastructure/providers/mock-sms.provider';
import { NotificationEventConsumer } from './infrastructure/consumers';
import {
  SendWelcomeEmailCommandHandler,
  SendLoginAlertCommandHandler,
  SendPasswordResetCommandHandler,
  SendSmsVerificationCommandHandler,
} from './application/handlers';
import type { INotificationRepository, IEmailProvider, ISmsProvider } from './domain/ports';

export interface NotificationModuleConfig {
  enableEvents?: boolean;
  emailProvider?: 'mock' | 'sendgrid' | 'ses';
  smsProvider?: 'mock' | 'twilio';
}

@Module({})
export class NotificationModule {
  static forRoot(config: NotificationModuleConfig = {}): DynamicModule {
    const emailProvider: Provider = {
      provide: 'IEmailProvider',
      useClass: config.emailProvider === 'mock' || !config.emailProvider ? MockEmailProvider : MockEmailProvider,
    };

    const smsProvider: Provider = {
      provide: 'ISmsProvider',
      useClass: config.smsProvider === 'mock' || !config.smsProvider ? MockSmsProvider : MockSmsProvider,
    };

    const eventPublisher: Provider = {
      provide: IEventPublisher,
      useClass: config.enableEvents ? KafkaEventPublisher : NoopEventPublisher,
    };

    const cqrsProviders: Provider[] = [
      CommandBus,
      eventPublisher,
      SendWelcomeEmailCommandHandler,
      SendLoginAlertCommandHandler,
      SendPasswordResetCommandHandler,
      SendSmsVerificationCommandHandler,
    ];

    return {
      module: NotificationModule,
      imports: [TypeOrmModule.forFeature([NotificationEntity])],
      providers: [
        emailProvider,
        smsProvider,
        NotificationRepository,
        { provide: 'INotificationRepository', useClass: NotificationRepository },
        NotificationEventConsumer,
        ...cqrsProviders,
      ],
      exports: [CommandBus],
    };
  }
}

class NoopEventPublisher implements IEventPublisher {
  async publish(_event: Record<string, unknown>): Promise<void> {
    // no-op
  }
}
