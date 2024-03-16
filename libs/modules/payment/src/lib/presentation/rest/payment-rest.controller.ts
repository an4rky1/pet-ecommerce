import { Controller, Post, Body, Param, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreatePaymentIntentCommand } from '../../application/commands/create-payment-intent.command';

@Controller('payments')
export class PaymentRestController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post(':orderId')
  async createPaymentIntent(
    @Param('orderId') orderId: string,
    @Body() body: { userId: string; provider: string },
  ) {
    const { userId, provider } = body;
    const command = new CreatePaymentIntentCommand(orderId, userId, provider);
    return this.commandBus.execute(command);
  }

  @Get(':paymentId')
  async getPayment(
    @Param('paymentId') paymentId: string,
  ) {
    // TODO: Implement get payment query
    return { message: 'Get payment not implemented yet' };
  }
}