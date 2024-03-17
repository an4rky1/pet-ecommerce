import { Test, TestingModule } from '@nestjs/testing';
import { CreatePaymentIntentHandler } from './create-payment-intent.handler';
import { IOrderRepository } from '@org/order';
import { IPaymentRepository } from '../../domain/ports/payment-repository.port';
import { CreatePaymentIntentCommand } from '../commands/create-payment-intent.command';
import { Order } from '@org/order';
import { Payment } from '../../domain/aggregates/payment.aggregate';
import { PaymentStatus } from '../../domain/payment-status.enum';

describe('CreatePaymentIntentHandler', () => {
  let handler: CreatePaymentIntentHandler;
  let orderRepository: jest.Mocked<IOrderRepository>;
  let paymentRepository: jest.Mocked<IPaymentRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreatePaymentIntentHandler,
        {
          provide: IOrderRepository,
          useValue: {
            findById: jest.fn(),
          },
        },
        {
          provide: IPaymentRepository,
          useValue: {
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    handler = module.get<CreatePaymentIntentHandler>(CreatePaymentIntentHandler);
    orderRepository = module.get(IOrderRepository);
    paymentRepository = module.get(IPaymentRepository);
  });

  describe('execute', () => {
    it('should create a payment intent successfully', async () => {
      const orderId = 'order-123';
      const userId = 'user-456';
      const provider = 'stripe';
      const amount = 100.00;

      const mockOrder = {
        getUserId: jest.fn().mockReturnValue(userId),
        getStatus: jest.fn().mockReturnValue('PENDING'),
        getTotalAmount: jest.fn().mockReturnValue(amount),
      } as unknown as Order;

      orderRepository.findById.mockResolvedValue(mockOrder);

      const result = await handler.execute(
        new CreatePaymentIntentCommand(orderId, userId, provider),
      );

      expect(orderRepository.findById).toHaveBeenCalledWith(orderId);
      expect(paymentRepository.save).toHaveBeenCalled();
      expect(result).toEqual({
        success: true,
        paymentId: expect.any(String),
        clientSecret: expect.any(String),
        amount,
        provider,
      });
    });

    it('should throw an error if order is not found', async () => {
      const orderId = 'order-123';
      const userId = 'user-456';
      const provider = 'stripe';

      orderRepository.findById.mockResolvedValue(null);

      await expect(
        handler.execute(new CreatePaymentIntentCommand(orderId, userId, provider)),
      ).rejects.toThrow(`Order with ID ${orderId} not found`);
    });

    it('should throw an error if order does not belong to user', async () => {
      const orderId = 'order-123';
      const userId = 'user-456';
      const provider = 'stripe';

      const mockOrder = {
        getUserId: jest.fn().mockReturnValue('different-user'),
        getStatus: jest.fn().mockReturnValue('PENDING'),
        getTotalAmount: jest.fn().mockReturnValue(100.00),
      } as unknown as Order;

      orderRepository.findById.mockResolvedValue(mockOrder);

      await expect(
        handler.execute(new CreatePaymentIntentCommand(orderId, userId, provider)),
      ).rejects.toThrow(`Order ${orderId} does not belong to user ${userId}`);
    });

    it('should throw an error if order is not in PENDING status', async () => {
      const orderId = 'order-123';
      const userId = 'user-456';
      const provider = 'stripe';

      const mockOrder = {
        getUserId: jest.fn().mockReturnValue(userId),
        getStatus: jest.fn().mockReturnValue('PAID'),
        getTotalAmount: jest.fn().mockReturnValue(100.00),
      } as unknown as Order;

      orderRepository.findById.mockResolvedValue(mockOrder);

      await expect(
        handler.execute(new CreatePaymentIntentCommand(orderId, userId, provider)),
      ).rejects.toThrow(`Order ${orderId} is not in PENDING status`);
    });
  });
});