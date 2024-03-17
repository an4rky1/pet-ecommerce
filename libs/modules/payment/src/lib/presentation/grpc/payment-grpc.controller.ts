import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreatePaymentIntentCommand } from '../../application/commands/create-payment-intent.command';

@Controller('payment-grpc')
export class PaymentGrpcController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @GrpcMethod('PaymentService', 'CreatePaymentIntent')
  async createPaymentIntent(data: { orderId: string; userId: string; provider: string }) {
    const { orderId, userId, provider } = data;
    const command = new CreatePaymentIntentCommand(orderId, userId, provider);
    return this.commandBus.execute(command);
  }

  @GrpcMethod('PaymentService', 'GetPayment')
  async getPayment(data: { paymentId: string }) {
    const { paymentId } = data;
    // TODO: Implement get payment query
    return {
      success: true,
      paymentId: paymentId,
      orderId: 'mock-order-id',
      userId: 'mock-user-id',
      amount: 100.00,
      provider: 'stripe',
      status: 'SUCCESS',
      providerPaymentId: 'mock-provider-payment-id',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
}