import { Module } from '@nestjs/common';
import { AppController } from '../presentation/controllers/app.controller';
import { GatewayAuthController } from '../presentation/controllers/gateway-auth.controller';
import { GatewayUserController } from '../presentation/controllers/gateway-user.controller';
import { AppService } from '../application/services/app.service';
import { AuthGrpcClient } from '../infrastructure/clients/auth-grpc.client';
import { UserGrpcClient } from '../infrastructure/clients/user-grpc.client';

@Module({
  controllers: [AppController, GatewayAuthController, GatewayUserController],
  providers: [AppService, AuthGrpcClient, UserGrpcClient],
  exports: [AppService, AuthGrpcClient, UserGrpcClient],
})
export class GatewayModule {}
