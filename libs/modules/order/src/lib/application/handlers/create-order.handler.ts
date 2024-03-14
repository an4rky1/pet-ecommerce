import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { CreateOrderCommand } from '../commands/create-order.command';
import { IUserRepository } from '@org/user';
import { ICartRepository } from '../../domain/ports/cart-repository.port';
import { IOrderRepository } from '../../domain/ports/order-repository.port';
import { Order } from '../../domain/aggregates/order.aggregate';
import { OrderItem } from '../../domain/order-item';

@CommandHandler(CreateOrderCommand)
export class CreateOrderHandler implements ICommandHandler<CreateOrderCommand> {
  private readonly logger = new Logger(CreateOrderHandler.name);

  constructor(
    @Inject(IUserRepository) private readonly userRepo: IUserRepository,
    @Inject(ICartRepository) private readonly cartRepo: ICartRepository,
    @Inject(IOrderRepository) private readonly orderRepo: IOrderRepository,
  ) {
    this.logger.log('CreateOrderHandler initialized');
  }

  async execute(command: CreateOrderCommand) {
    const { userId } = command;

    // Validate user exists
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new Error(`User with ID ${userId} not found`);
    }

    // Get cart by userId
    const cart = await this.cartRepo.findByUserId(userId);
    if (!cart) {
      throw new Error(`Cart for user ${userId} not found`);
    }

    // Validate cart is not empty
    const cartItems = cart.getItems();
    if (cartItems.length === 0) {
      throw new Error('Cart is empty');
    }

    // Create order items from cart items (snapshot of product details)
    const orderItems = cartItems.map(item => 
      new OrderItem(
        item.productId,
        item.productName,
        item.price,
        item.quantity,
      )
    );

    // Create order aggregate
    const order = Order.create(userId, orderItems);

    // Save order
    await this.orderRepo.save(order);

    // Clear cart
    await this.cartRepo.clearCart(cart.getId());

    this.logger.log(`Order created successfully for user ${userId}`);

    return { success: true, orderId: order.getId() };
  }
}