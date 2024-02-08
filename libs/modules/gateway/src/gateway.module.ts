import { Module } from '@nestjs/common';
import { CommandBus, QueryBus } from '@org/core';
import { AppController } from './presentation/controllers/app.controller';
import { GatewayAuthController } from './presentation/controllers/gateway-auth.controller';
import { GatewayUserController } from './presentation/controllers/gateway-user.controller';
import { NotificationController } from './presentation/controllers/notification.controller';
import { AppService } from './application/services/app.service';
import { AuthGrpcClient } from './infrastructure/clients/auth-grpc.client';
import { UserGrpcClient } from './infrastructure/clients/user-grpc.client';
import {
  GatewayLoginCommandHandler,
  GatewayRegisterCommandHandler,
  GatewayRefreshTokenCommandHandler,
  GatewayGetUserByIdQueryHandler,
  GatewayListUsersQueryHandler,
} from './application/handlers';

@Module({
  controllers: [AppController, GatewayAuthController, GatewayUserController, NotificationController],
  providers: [
    CommandBus,
    QueryBus,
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
