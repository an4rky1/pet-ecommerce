import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KafkaModule } from '@org/core';
import { ENV } from '@org/shared';

import { UserAccountEntity } from './infrastructure/persistence/entities/user-account.entity';
import { OAuthAccountEntity } from './infrastructure/persistence/entities/oauth-account.entity';
import { SessionEntity } from './infrastructure/persistence/entities/session.entity';
import { TypeOrmUserAccountRepository } from './infrastructure/persistence/repositories/user-account.repository.impl';
import { SessionRepository } from './infrastructure/persistence/repositories/session.repository';
import { UserAccountMapper } from './infrastructure/persistence/mappers/user-account.mapper';
import { KafkaEventPublisher } from './infrastructure/event-publisher/kafka-event-publisher.impl';
import { KafkaEventListener } from './infrastructure/event-publisher/kafka-event-listener';

import { RegisterHandler } from './application/handlers/register.handler';
import { LoginHandler } from './application/handlers/login.handler';
import { LogoutHandler } from './application/handlers/logout.handler';
import { IUserAccountRepository } from './domain/ports/user-account-repository.port';
import { IDomainEventPublisher } from './domain/ports/event-publisher.port';
import { AuthGrpcController } from './presentation/grpc/auth-grpc.controller';
import { AuthRestController } from './presentation/rest/auth-rest.controller';

const CommandHandlers = [
  RegisterHandler,
  LoginHandler,
  LogoutHandler,
];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([UserAccountEntity, OAuthAccountEntity, SessionEntity]),
    KafkaModule.forRoot({
      brokers: ENV.KAFKA_BROKERS,
      clientId: 'auth-service',
      consumer: {
        groupId: ENV.KAFKA_GROUP_ID,
      },
      dlq: { enabled: true },
      tracing: { enabled: true },
    }),
  ],
  providers: [
    ...CommandHandlers,
    { provide: IUserAccountRepository, useClass: TypeOrmUserAccountRepository },
    { provide: IDomainEventPublisher, useClass: KafkaEventPublisher },
    TypeOrmUserAccountRepository,
    SessionRepository,
    UserAccountMapper,
    KafkaEventPublisher,
    KafkaEventListener,
  ],
  controllers: [AuthGrpcController, AuthRestController],
  exports: [
    IUserAccountRepository,
    IDomainEventPublisher,
    CqrsModule,
  ],
})
export class AuthModule {}
