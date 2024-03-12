import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { RemoveItemFromCartCommand } from '../commands/remove-item-from-cart.command';
import { ICartRepository } from '../../domain/ports/cart-repository.port';

@CommandHandler(RemoveItemFromCartCommand)
export class RemoveItemFromCartHandler implements ICommandHandler<RemoveItemFromCartCommand> {
  private readonly logger = new Logger(RemoveItemFromCartHandler.name);

  constructor(
    @Inject(ICartRepository) private readonly cartRepo: ICartRepository,
  ) {
    this.logger.log('RemoveItemFromCartHandler initialized');
  }

  async execute({ userId, productId }: RemoveItemFromCartCommand) {
    this.logger.log(`Removing item with productId ${productId} from cart for user ${userId}`);
    const cart = await this.cartRepo.findByUserId(userId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    await this.cartRepo.removeItem(cart.getId(), productId);
    return { success: true };
  }
}