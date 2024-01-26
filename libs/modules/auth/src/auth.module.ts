import { DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { KafkaService } from '@org/core';
import { UserCredentialsEntity } from './infrastructure/entities';
import { AuthService } from './application/services/auth.service';
import { SessionService } from './application/services/session.service';
import { TokenService } from './application/services/token.service';
import { JwtTokenService } from './application/services/jwt-token.service';
import { AuthController } from './presentation/controllers/auth.controller';
import { AuthGrpcController } from './presentation/grpc/auth.grpc.controller';
import { AuthResolver } from './presentation/resolvers/auth.resolver';
import { JwtGuard } from './infrastructure/guards/jwt.guard';
import { CredentialsRepository } from './infrastructure/repositories/credentials.repository';

export interface AuthModuleConfig {
  jwtSecret: string;
  jwtExpiresIn?: string;
  jwtRefreshExpiresIn?: string;
  enableEvents?: boolean;
}

@Module({})
export class AuthModule {
  static forRoot(config: AuthModuleConfig): DynamicModule {
    const jwtConfig: JwtModuleOptions = {
      secret: config.jwtSecret,
      signOptions: { expiresIn: config.jwtExpiresIn ?? '15m' },
    };

    const eventProvider = config.enableEvents
      ? {
          provide: 'AUTH_EVENT_EMITTER',
          useFactory: (kafka: KafkaService) => {
            return (topic: string, data: Record<string, unknown>) =>
              kafka.emit(topic, data);
          },
          inject: [KafkaService],
        }
      : {
          provide: 'AUTH_EVENT_EMITTER',
          useValue: undefined,
        };

    return {
      module: AuthModule,
      imports: [JwtModule.register(jwtConfig), TypeOrmModule.forFeature([UserCredentialsEntity])],
      controllers: [AuthController, AuthGrpcController],
      providers: [
        {
          provide: AuthService,
          useFactory: (
            credentialsRepo: CredentialsRepository,
            emitter: (
              topic: string,
              data: Record<string, unknown>
            ) => Promise<void>
          ) => new AuthService(credentialsRepo, emitter),
          inject: [CredentialsRepository, 'AUTH_EVENT_EMITTER'],
        },
        SessionService,
        TokenService,
        JwtTokenService,
        AuthResolver,
        JwtGuard,
        CredentialsRepository,
        eventProvider,
      ],
      exports: [
        AuthService,
        SessionService,
        TokenService,
        JwtTokenService,
        JwtGuard,
        JwtModule,
      ],
    };
  }
}
