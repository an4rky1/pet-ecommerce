import { EventHandler, IEventHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { PaymentSucceededEvent } from '../../domain/events/payment.events';
import { IOrderRepository } from '@org/order';
import { Order } from '@org/order';
import { OrderStatus } from '@org/order';

@EventHandler(PaymentSucceededEvent)
export class PaymentSuccessHandler implements IEventHandler<PaymentSucceededEvent> {
  private readonly logger = new Logger(PaymentSuccessHandler.name);

  constructor(
    @Inject(IOrderRepository) private readonly orderRepo: IOrderRepository,
  ) {
    this.logger.log('PaymentSuccessHandler initialized');
  }

  async handle(event: PaymentSucceededEvent) {
    const { orderId } = event;

    this.logger.log(`Processing payment succeeded for order ${orderId}`);

    // Load the order
    const order = await this.orderRepo.findById(orderId);
    if (!order) {
      this.logger.error(`Order ${orderId} not found when processing payment success`);
      return;
    }

    // Update order status to PAID
    order.updateStatus(OrderStatus.PAID);

    // Save the order
    await this.orderRepo.update(order);

    this.logger.log(`Order ${orderId} status updated to PAID`);
  }
}