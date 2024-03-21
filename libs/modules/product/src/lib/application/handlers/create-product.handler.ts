import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateProductCommand } from '../commands/create-product.command';
import { IProductRepository } from '../../domain/ports/product-repository.port';
import { CategoryGrpcClient } from '../../infrastructure/clients/category-grpc.client';
import { Product } from '../../domain/aggregates/product.aggregate';

@CommandHandler(CreateProductCommand)
export class CreateProductHandler implements ICommandHandler<CreateProductCommand> {
  constructor(
    @Inject(IProductRepository)
    private readonly productRepo: IProductRepository,
    @Inject(CategoryGrpcClient)
    private readonly categoryClient: CategoryGrpcClient,
  ) {}

  async execute(command: CreateProductCommand) {
    const { name, description, price, sku, stock, categoryId } = command;
    const existing = await this.productRepo.findBySku(sku);
    if (existing) {
      return { productId: existing.getId() };
    }

    // Validate category exists via gRPC
    if (categoryId) {
      const category = await this.categoryClient.getCategoryById(categoryId);
      if (!category) {
        throw new Error(`Category with ID ${categoryId} not found`);
      }
    }

    const product = Product.create(name, description, price, sku, stock);
    await this.productRepo.save(product);

    return { productId: product.getId() };
  }
}
