import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { UpdateItemQuantityCommand } from '../commands/update-item-quantity.command';
import { ICartRepository } from '../../domain/ports/cart-repository.port';

@CommandHandler(UpdateItemQuantityCommand)
export class UpdateItemQuantityHandler implements ICommandHandler<UpdateItemQuantityCommand> {
  constructor(
    @Inject(ICartRepository) private readonly cartRepo: ICartRepository,
  ) {}

  async execute({ userId, productId, quantity }: UpdateItemQuantityCommand) {
    if (quantity < 0) {
      throw new Error('Quantity cannot be negative');
    }

    const cart = await this.cartRepo.findByUserId(userId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    if (quantity === 0) {
      // Remove item if quantity is 0
      await this.cartRepo.removeItem(cart.getId(), productId);
    } else {
      // Update quantity
      await this.cartRepo.updateItemQuantity(cart.getId(), productId, quantity);
    }

    return { success: true };
  }
}