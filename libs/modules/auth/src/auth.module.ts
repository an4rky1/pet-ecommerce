import { Module } from '@nestjs/common';
import { AuthService } from '../application/services/auth.service';
import { SessionService } from '../application/services/session.service';
import { TokenService } from '../application/services/token.service';
import { AuthController } from '../presentation/controllers/auth.controller';
import { AuthGrpcController } from '../presentation/grpc/auth.grpc.controller';
import { AuthResolver } from '../presentation/resolvers/auth.resolver';
import { JwtGuard } from '../infrastructure/guards/jwt.guard';
import { CredentialsRepository } from '../infrastructure/repositories/credentials.repository';

@Module({
  controllers: [AuthController, AuthGrpcController],
  providers: [
    AuthService,
    SessionService,
    TokenService,
    AuthResolver,
    JwtGuard,
    CredentialsRepository,
  ],
  exports: [AuthService, SessionService, TokenService, JwtGuard],
})
export class AuthModule {}
