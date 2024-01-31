import { Module } from '@nestjs/common';
import { CommandBus, QueryBus } from '@org/core';

@Module({
  providers: [CommandBus, QueryBus],
  exports: [CommandBus, QueryBus],
})
export class GatewayCqrsModule {}
