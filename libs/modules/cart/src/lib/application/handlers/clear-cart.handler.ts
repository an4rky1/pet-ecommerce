import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { ClearCartCommand } from '../commands/clear-cart.command';
import { ICartRepository } from '../../domain/ports/cart-repository.port';

@CommandHandler(ClearCartCommand)
export class ClearCartHandler implements ICommandHandler<ClearCartCommand> {
  constructor(
    @Inject(ICartRepository) private readonly cartRepo: ICartRepository,
  ) {}

  async execute({ userId }: ClearCartCommand) {
    const cart = await this.cartRepo.findByUserId(userId);
    if (!cart) {
      return { success: true }; // Nothing to clear
    }

    await this.cartRepo.clearCart(cart.getId());
    return { success: true };
  }
}