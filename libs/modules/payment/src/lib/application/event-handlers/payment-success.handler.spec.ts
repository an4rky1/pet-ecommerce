import { Test, TestingModule } from '@nestjs/testing';
import { PaymentSuccessHandler } from './payment-success.handler';
import { IOrderRepository } from '@org/order';
import { PaymentSucceededEvent } from '../../domain/events/payment.events';
import { Order } from '@org/order';
import { OrderStatus } from '@org/order';

describe('PaymentSuccessHandler', () => {
  let handler: PaymentSuccessHandler;
  let orderRepository: jest.Mocked<IOrderRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentSuccessHandler,
        {
          provide: IOrderRepository,
          useValue: {
            findById: jest.fn(),
            update: jest.fn(),
          },
        },
      ],
    }).compile();

    handler = module.get<PaymentSuccessHandler>(PaymentSuccessHandler);
    orderRepository = module.get(IOrderRepository);
  });

  describe('handle', () => {
    it('should update order status to PAID when payment succeeds', async () => {
      const orderId = 'order-123';
      const paymentId = 'payment-456';
      const amount = 100.00;

      const mockOrder = {
        updateStatus: jest.fn(),
      } as unknown as Order;

      orderRepository.findById.mockResolvedValue(mockOrder);

      await handler.handle(
        new PaymentSucceededEvent(paymentId, orderId, amount),
      );

      expect(orderRepository.findById).toHaveBeenCalledWith(orderId);
      expect(mockOrder.updateStatus).toHaveBeenCalledWith(OrderStatus.PAID);
      expect(orderRepository.update).toHaveBeenCalledWith(mockOrder);
    });

    it('should log error and return when order is not found', async () => {
      const orderId = 'order-123';
      const paymentId = 'payment-456';
      const amount = 100.00;

      orderRepository.findById.mockResolvedValue(null);

      const consoleSpy = jest.spyOn(console, 'log');
      const errorSpy = jest.spyOn(console, 'error');

      await handler.handle(
        new PaymentSucceededEvent(paymentId, orderId, amount),
      );

      expect(orderRepository.findById).toHaveBeenCalledWith(orderId);
      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining(`Order ${orderId} not found when processing payment success`),
      );
      expect(orderRepository.update).not.toHaveBeenCalled();
    });
  });
});