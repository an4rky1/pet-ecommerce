import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { OrgCoreModule } from '@org/core';

@Module({
  imports: [OrgCoreModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
