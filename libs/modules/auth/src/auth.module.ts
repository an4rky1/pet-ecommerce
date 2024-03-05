import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  KafkaModule,
  IOutboxRepository,
  IProcessedEventsRepository,
  OutboxProcessor,
  KafkaProducerService,
  HttpModule,
} from '@org/core';
import { ENV, SERVICE, getKafkaConfig } from '@org/shared';

import { UserAccountEntity } from './infrastructure/persistence/entities/user-account.entity';
import { OAuthAccountEntity } from './infrastructure/persistence/entities/oauth-account.entity';
import { SessionEntity } from './infrastructure/persistence/entities/session.entity';
import { OutboxEventEntity } from './infrastructure/persistence/entities/outbox.entity';
import { ProcessedEventEntity } from './infrastructure/persistence/entities/processed-event.entity';
import { TypeOrmUserAccountRepository } from './infrastructure/persistence/repositories/user-account.repository.impl';
import { TypeOrmOutboxRepository } from './infrastructure/persistence/repositories/outbox.repository.impl';
import { TypeOrmProcessedEventsRepository } from './infrastructure/persistence/repositories/processed-events.repository.impl';
import { SessionRepository } from './infrastructure/persistence/repositories/session.repository.impl';
import { UserAccountMapper } from './infrastructure/persistence/mappers/user-account.mapper';
import { KafkaEventPublisher } from './infrastructure/messaging/kafka-event-publisher.impl';
import { GoogleOAuthProvider } from './infrastructure/oauth/google-oauth.provider';
import { GitHubOAuthProvider } from './infrastructure/oauth/github-oauth.provider';
import { TelegramOAuthProvider } from './infrastructure/oauth/telegram-oauth.provider';

import { RegisterHandler } from './application/handlers/register.handler';
import { LoginHandler } from './application/handlers/login.handler';
import { LogoutHandler } from './application/handlers/logout.handler';
import { IUserAccountRepository } from './domain/ports/user-account-repository.port';
import { IDomainEventPublisher } from './domain/ports/event-publisher.port';
import { AuthGrpcController } from './presentation/grpc/auth-grpc.controller';
import { AuthRestController } from './presentation/rest/auth-rest.controller';

const CommandHandlers = [RegisterHandler, LoginHandler, LogoutHandler];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      UserAccountEntity,
      OAuthAccountEntity,
      SessionEntity,
      OutboxEventEntity,
      ProcessedEventEntity,
    ]),
    KafkaModule.forRoot(
      getKafkaConfig(SERVICE.AUTH, `${SERVICE.AUTH}-consumer`),
    ),
    HttpModule.forRoot(),
  ],
  providers: [
    ...CommandHandlers,
    { provide: IUserAccountRepository, useClass: TypeOrmUserAccountRepository },
    { provide: IDomainEventPublisher, useClass: KafkaEventPublisher },
    { provide: IOutboxRepository, useClass: TypeOrmOutboxRepository },
    {
      provide: IProcessedEventsRepository,
      useClass: TypeOrmProcessedEventsRepository,
    },
    {
      provide: OutboxProcessor,
      useFactory: (
        repository: IOutboxRepository,
        producer: KafkaProducerService,
      ) => new OutboxProcessor(repository, producer),
      inject: [IOutboxRepository, KafkaProducerService],
    },
    TypeOrmUserAccountRepository,
    TypeOrmOutboxRepository,
    TypeOrmProcessedEventsRepository,
    SessionRepository,
    UserAccountMapper,
    KafkaEventPublisher,
    GoogleOAuthProvider,
    GitHubOAuthProvider,
    TelegramOAuthProvider,
  ],
  controllers: [AuthGrpcController, AuthRestController],
  exports: [IUserAccountRepository, IDomainEventPublisher, CqrsModule],
})
export class AuthModule {}
