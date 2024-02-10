import { DynamicModule, Module, Provider } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { CommandBus, QueryBus, EventBus, IEventPublisher, KafkaEventPublisher } from '@org/core';
import { UserCredentialsEntity, SessionEntity, TokenEntity } from './infrastructure/entities';
import { AuthService } from './application/services/auth.service';
import { SessionService } from './application/services/session.service';
import { TokenService } from './application/services/token.service';
import { JwtTokenService } from './application/services/jwt-token.service';
import { AuthController } from './presentation/controllers/auth.controller';
import { AuthGrpcController } from './presentation/grpc/auth.grpc.controller';
import { AuthResolver } from './presentation/resolvers/auth.resolver';
import { JwtGuard } from './infrastructure/guards/jwt.guard';
import { CredentialsRepository } from './infrastructure/repositories/credentials.repository';
import { SessionRepository } from './infrastructure/repositories/session.repository';
import { TokenRepository } from './infrastructure/repositories/token.repository';
import { ICredentialsRepository, ISessionRepository, ITokenRepository } from './domain/ports';
import {
  LoginCommandHandler,
  RegisterCommandHandler,
  RefreshTokenCommandHandler,
  LogoutCommandHandler,
  ValidateTokenQueryHandler,
} from './application/handlers';

export interface AuthModuleConfig {
  jwtSecret: string;
  jwtExpiresIn?: string;
  jwtRefreshExpiresIn?: string;
  enableEvents?: boolean;
}

@Module({})
export class AuthModule {
  static forRoot(config: AuthModuleConfig): DynamicModule {
    const eventPublisher: Provider = {
      provide: IEventPublisher,
      useClass: config.enableEvents ? KafkaEventPublisher : NoopEventPublisher,
    };

    const cqrsProviders: Provider[] = [
      CommandBus,
      QueryBus,
      EventBus,
      eventPublisher,
      LoginCommandHandler,
      RegisterCommandHandler,
      RefreshTokenCommandHandler,
      LogoutCommandHandler,
      ValidateTokenQueryHandler,
    ];

    return {
      module: AuthModule,
      imports: [
        JwtModule.register({
          secret: config.jwtSecret,
          signOptions: { expiresIn: (config.jwtExpiresIn ?? '15m') as any },
        }),
        TypeOrmModule.forFeature([UserCredentialsEntity, SessionEntity, TokenEntity]),
      ],
      controllers: [AuthController, AuthGrpcController],
      providers: [
        AuthService,
        SessionService,
        TokenService,
        JwtTokenService,
        AuthResolver,
        JwtGuard,
        { provide: ICredentialsRepository, useClass: CredentialsRepository },
        { provide: ISessionRepository, useClass: SessionRepository },
        { provide: ITokenRepository, useClass: TokenRepository },
        ...cqrsProviders,
      ],
      exports: [
        AuthService,
        SessionService,
        TokenService,
        JwtTokenService,
        JwtGuard,
        JwtModule,
        CommandBus,
        QueryBus,
        EventBus,
      ],
    };
  }
}

class NoopEventPublisher implements IEventPublisher {
  async publish(_event: Record<string, unknown>): Promise<void> {
    // no-op
  }
}
