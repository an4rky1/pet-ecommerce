import { Controller, Post, Body, Param, Get } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateOrderCommand } from '../../application/commands/create-order.command';

@Controller('orders')
export class OrderRestController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post(':userId/checkout')
  async checkout(
    @Param('userId') userId: string,
  ) {
    const command = new CreateOrderCommand(userId);
    return this.commandBus.execute(command);
  }

  @Get(':orderId')
  async getOrder(
    @Param('orderId') orderId: string,
  ) {
    // TODO: Implement get order query
    return { message: 'Get order not implemented yet' };
  }
}