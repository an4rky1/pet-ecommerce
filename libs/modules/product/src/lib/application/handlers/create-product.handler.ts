import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateProductCommand } from '../commands/create-product.command';
import { IProductRepository, IDomainEventPublisher } from '../../domain/ports';
import { Product } from '../../domain/aggregates';

@CommandHandler(CreateProductCommand)
export class CreateProductHandler implements ICommandHandler<CreateProductCommand> {
  constructor(
    @Inject(IProductRepository) private readonly productRepo: IProductRepository,
    @Inject(IDomainEventPublisher) private readonly eventPublisher: IDomainEventPublisher,
  ) {}

  async execute({ name, description, price, sku, stock }: CreateProductCommand) {
    const existing = await this.productRepo.findBySku(sku);
    if (existing) {
      return { productId: existing.getId() };
    }

    const product = Product.create(name, description, price, sku, stock);
    await this.productRepo.save(product);

    const events = product.getUncommittedEvents();
    await this.eventPublisher.publishMany(events as any);
    product.uncommit();

    return { productId: product.getId() };
  }
}