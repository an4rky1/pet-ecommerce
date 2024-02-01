import { Module } from '@nestjs/common';
import { AppController } from './presentation/controllers/app.controller';
import { GatewayAuthController } from './presentation/controllers/gateway-auth.controller';
import { GatewayUserController } from './presentation/controllers/gateway-user.controller';
import { AppService } from './application/services/app.service';
import { AuthGrpcClient } from './infrastructure/clients/auth-grpc.client';
import { UserGrpcClient } from './infrastructure/clients/user-grpc.client';
import { GatewayCqrsModule } from './application/cqrs.gateway.module';
import {
  GatewayLoginCommandHandler,
  GatewayRegisterCommandHandler,
  GatewayRefreshTokenCommandHandler,
  GatewayGetUserByIdQueryHandler,
  GatewayListUsersQueryHandler,
} from './application/handlers';

@Module({
  imports: [GatewayCqrsModule],
  controllers: [AppController, GatewayAuthController, GatewayUserController],
  providers: [
    AppService,
    AuthGrpcClient,
    UserGrpcClient,
    GatewayLoginCommandHandler,
    GatewayRegisterCommandHandler,
    GatewayRefreshTokenCommandHandler,
    GatewayGetUserByIdQueryHandler,
    GatewayListUsersQueryHandler,
  ],
  exports: [AppService, AuthGrpcClient, UserGrpcClient],
})
export class GatewayModule {}
