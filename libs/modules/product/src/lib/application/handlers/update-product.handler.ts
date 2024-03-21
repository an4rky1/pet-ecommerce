import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { UpdateProductCommand } from '../commands/update-product.command';
import { IProductRepository } from '../../domain/ports/product-repository.port';

@CommandHandler(UpdateProductCommand)
export class UpdateProductHandler implements ICommandHandler<UpdateProductCommand> {
  constructor(
    @Inject(IProductRepository)
    private readonly productRepo: IProductRepository,
  ) {}

  async execute(command: UpdateProductCommand) {
    const { productId, name, description, price, sku } = command;
    const product = await this.productRepo.findById(productId);
    if (!product) {
      throw new Error('Product not found');
    }

    product.updateDetails(name, description, price, sku);

    await this.productRepo.save(product);
  }
}
