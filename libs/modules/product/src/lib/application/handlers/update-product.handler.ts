import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { UpdateProductCommand } from '../commands/update-product.command';
import { IProductRepository, IDomainEventPublisher } from '../../domain/ports';
import { Product } from '../../domain/aggregates';

@CommandHandler(UpdateProductCommand)
export class UpdateProductHandler implements ICommandHandler<UpdateProductCommand> {
  constructor(
    @Inject(IProductRepository) private readonly productRepo: IProductRepository,
    @Inject(IDomainEventPublisher) private readonly eventPublisher: IDomainEventPublisher,
  ) {}

  async execute({ productId, name, description, price, sku }: UpdateProductCommand) {
    const product = await this.productRepo.findById(productId);
    if (!product) {
      throw new Error('Product not found');
    }

    product.updateDetails(name, description, price, sku);
    await this.productRepo.save(product);

    const events = product.getUncommittedEvents();
    await this.eventPublisher.publishMany(events as any);
    product.uncommit();
  }
}