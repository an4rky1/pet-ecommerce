import { Module } from '@nestjs/common';
import { AppController } from '../presentation/controllers/app.controller';
import { AppService } from '../application/services/app.service';

@Module({
  controllers: [AppController],
  providers: [AppService],
  exports: [AppService],
})
export class GatewayModule {}
