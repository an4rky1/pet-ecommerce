import { Module } from '@nestjs/common';
import { AppController } from '../presentation/controllers/app.controller';
import { AppService } from '../application/services/app.service';
import { AuthGrpcClient } from '../infrastructure/clients/auth-grpc.client';
import { UserGrpcClient } from '../infrastructure/clients/user-grpc.client';

@Module({
  controllers: [AppController],
  providers: [AppService, AuthGrpcClient, UserGrpcClient],
  exports: [AppService, AuthGrpcClient, UserGrpcClient],
})
export class GatewayModule {}
