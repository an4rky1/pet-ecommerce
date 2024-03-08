import { Module, Global } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  KafkaModule,
  CryptoModule,
  IOutboxRepository,
  IProcessedEventsRepository,
  OutboxProcessor,
  KafkaProducerService,
  HttpModule,
  HttpService,
  ConfigService,
  RedisModule,
  RateLimitInterceptor,
  RedisService,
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
import { OAuthProvider } from './domain/ports/oauth-provider.port';
import { AuthGrpcController } from './presentation/grpc/auth-grpc.controller';
import { AuthRestController } from './presentation/rest/auth-rest.controller';

const CommandHandlers = [RegisterHandler, LoginHandler, LogoutHandler];

@Global()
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
    CryptoModule.forRoot({
      jwtSecret:
        process.env.AUTH_JWT_SECRET ?? 'default-secret-change-in-production',
      jwtAccessExpires: '15m',
      jwtRefreshExpires: '7d',
    }),
    JwtModule.register({
      global: true,
      secret:
        process.env.AUTH_JWT_SECRET ?? 'default-secret-change-in-production',
      signOptions: { expiresIn: '15m' },
    }),
    RedisModule.forRoot({
      url: process.env.REDIS_URL ?? 'redis://localhost:6379',
    }),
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
    {
      provide: 'OAUTH_PROVIDERS',
      useFactory: (configService: ConfigService, httpService: HttpService) => {
        const providers: OAuthProvider[] = [];
        const googleId = configService.get('GOOGLE_CLIENT_ID');
        const githubId = configService.get('GITHUB_CLIENT_ID');
        const telegramToken = configService.get('TELEGRAM_BOT_TOKEN');

        if (googleId) providers.push(new GoogleOAuthProvider(configService));
        if (githubId) providers.push(new GitHubOAuthProvider(configService));
        if (telegramToken)
          providers.push(new TelegramOAuthProvider(configService, httpService));

        return providers;
      },
      inject: [ConfigService, HttpService],
    },
    {
      provide: RateLimitInterceptor,
      useFactory: (redisService: RedisService) => {
        return new RateLimitInterceptor(redisService);
      },
      inject: [RedisService],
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
  exports: [
    IUserAccountRepository,
    IDomainEventPublisher,
    CqrsModule,
    'OAUTH_PROVIDERS',
    JwtModule,
  ],
})
export class AuthModule {}
