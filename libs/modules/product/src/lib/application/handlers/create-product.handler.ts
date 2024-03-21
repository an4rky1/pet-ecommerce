import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateProductCommand } from '../commands/create-product.command';
import { IProductRepository } from '../../domain/ports/product-repository.port';
import { Product } from '../../domain/aggregates/product.aggregate';

@CommandHandler(CreateProductCommand)
export class CreateProductHandler implements ICommandHandler<CreateProductCommand> {
  constructor(
    @Inject(IProductRepository)
    private readonly productRepo: IProductRepository,
  ) {}

  async execute({
    name,
    description,
    price,
    sku,
    stock,
  }: CreateProductCommand) {
    const existing = await this.productRepo.findBySku(sku);
    if (existing) {
      return { productId: existing.getId() };
    }

    const product = Product.create(name, description, price, sku, stock);
    await this.productRepo.save(product);

    return { productId: product.getId() };
  }
}
