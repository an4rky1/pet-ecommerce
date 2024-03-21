import { Injectable, Inject } from '@nestjs/common';
import { ICommandHandler } from '@nestjs/cqrs';
import { DeleteProductCommand } from '../commands/delete-product.command';
import { IProductRepository } from '../../domain/ports/product-repository.port';

@Injectable()
export class DeleteProductCommandHandler implements ICommandHandler<
  DeleteProductCommand,
  void
> {
  constructor(
    @Inject(IProductRepository)
    private readonly productRepo: IProductRepository,
  ) {}

  async execute(command: DeleteProductCommand): Promise<void> {
    const product = await this.productRepo.findById(command.productId);
    if (!product) {
      throw new Error('Product not found');
    }

    await this.productRepo.delete(command.productId);
  }
}
