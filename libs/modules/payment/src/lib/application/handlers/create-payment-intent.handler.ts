import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { CreatePaymentIntentCommand } from '../commands/create-payment-intent.command';
import { IOrderRepository } from '@org/order';
import { IPaymentRepository } from '../../domain/ports/payment-repository.port';
import { Payment } from '../../domain/aggregates/payment.aggregate';
import { Order } from '@org/order';

@CommandHandler(CreatePaymentIntentCommand)
export class CreatePaymentIntentHandler implements ICommandHandler<CreatePaymentIntentCommand> {
  private readonly logger = new Logger(CreatePaymentIntentHandler.name);

  constructor(
    @Inject(IOrderRepository) private readonly orderRepo: IOrderRepository,
    @Inject(IPaymentRepository) private readonly paymentRepo: IPaymentRepository,
  ) {
    this.logger.log('CreatePaymentIntentHandler initialized');
  }

  async execute(command: CreatePaymentIntentCommand) {
    const { orderId, userId, provider } = command;

    // Validate order exists and belongs to user
    const order = await this.orderRepo.findById(orderId);
    if (!order) {
      throw new Error(`Order with ID ${orderId} not found`);
    }

    if (order.getUserId() !== userId) {
      throw new Error(`Order ${orderId} does not belong to user ${userId}`);
    }

    // Validate order is in PENDING status
    if (order.getStatus() !== 'PENDING') {
      throw new Error(`Order ${orderId} is not in PENDING status`);
    }

    // Validate amount matches
    // In a real implementation, we would check if payment amount matches order total
    // For now, we'll create payment intent with order total

    // Create payment aggregate
    const payment = Payment.create(orderId, userId, order.getTotalAmount(), provider);

    // Save payment
    await this.paymentRepo.save(payment);

    this.logger.log(`Payment intent created successfully for order ${orderId}`);

    // In a real implementation, we would return provider-specific payment intent data
    // For now, we'll return basic payment info
    return {
      success: true,
      paymentId: payment.getId(),
      clientSecret: `${payment.getId()}_secret`, // Mock client secret
      amount: payment.getAmount(),
      provider: payment.getProvider(),
    };
  }
}