import { DynamicModule, Module } from '@nestjs/common';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { AuthService } from '../application/services/auth.service';
import { SessionService } from '../application/services/session.service';
import { TokenService } from '../application/services/token.service';
import { JwtTokenService } from '../application/services/jwt-token.service';
import { AuthController } from '../presentation/controllers/auth.controller';
import { AuthGrpcController } from '../presentation/grpc/auth.grpc.controller';
import { AuthResolver } from '../presentation/resolvers/auth.resolver';
import { JwtGuard } from '../infrastructure/guards/jwt.guard';
import { CredentialsRepository } from '../infrastructure/repositories/credentials.repository';

export interface AuthModuleConfig {
  jwtSecret: string;
  jwtExpiresIn?: string;
  jwtRefreshExpiresIn?: string;
}

@Module({})
export class AuthModule {
  static forRoot(config: AuthModuleConfig): DynamicModule {
    const jwtConfig: JwtModuleOptions = {
      secret: config.jwtSecret,
      signOptions: { expiresIn: config.jwtExpiresIn ?? '15m' },
    };

    return {
      module: AuthModule,
      imports: [JwtModule.register(jwtConfig)],
      controllers: [AuthController, AuthGrpcController],
      providers: [
        AuthService,
        SessionService,
        TokenService,
        JwtTokenService,
        AuthResolver,
        JwtGuard,
        CredentialsRepository,
      ],
      exports: [AuthService, SessionService, TokenService, JwtTokenService, JwtGuard, JwtModule],
    };
  }
}
