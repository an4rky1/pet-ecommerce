import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { AppController } from './presentation/controllers/app.controller';
import { GatewayAuthController } from './presentation/controllers/gateway-auth.controller';
import { GatewayUserController } from './presentation/controllers/gateway-user.controller';
import { NotificationController } from './presentation/controllers/notification.controller';
import { GatewayProductController } from './presentation/controllers/gateway-product.controller';
import { AppService } from './application/services/app.service';
import { AuthGrpcClient } from './infrastructure/clients/auth-grpc.client';
import { UserGrpcClient } from './infrastructure/clients/user-grpc.client';
import { ProductGrpcClient } from './infrastructure/clients/product-grpc.client';
import {
  GatewayLoginCommandHandler,
  GatewayRegisterCommandHandler,
  GatewayRefreshTokenCommandHandler,
  GatewayGetUserByIdQueryHandler,
  GatewayListUsersQueryHandler,
  GatewayGetProductByIdQueryHandler,
} from './application/handlers';

const CommandHandlers = [
  GatewayLoginCommandHandler,
  GatewayRegisterCommandHandler,
  GatewayRefreshTokenCommandHandler,
];

const QueryHandlers = [
  GatewayGetUserByIdQueryHandler,
  GatewayListUsersQueryHandler,
  GatewayGetProductByIdQueryHandler,
];

@Module({
  imports: [CqrsModule],
  controllers: [AppController, GatewayAuthController, GatewayUserController, NotificationController, GatewayProductController],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    AppService,
    AuthGrpcClient,
    UserGrpcClient,
    ProductGrpcClient,
  ],
  exports: [AppService, AuthGrpcClient, UserGrpcClient, ProductGrpcClient],
})
export class GatewayModule {}
