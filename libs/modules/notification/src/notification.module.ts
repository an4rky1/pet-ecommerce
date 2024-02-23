import { DynamicModule, Module, Provider } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationEntity } from './infrastructure/entities';
import { NotificationRepository } from './infrastructure/repositories/notification.repository';
import { MockEmailProvider } from './infrastructure/providers/mock-email.provider';
import { MockSmsProvider } from './infrastructure/providers/mock-sms.provider';
import { NotificationEventConsumer } from './infrastructure/consumers';
import { IEmailProvider, ISmsProvider, INotificationRepository } from './domain/ports';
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
