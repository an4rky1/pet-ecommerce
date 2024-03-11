import { Injectable, Inject } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { DeleteProductCommand } from '../commands/delete-product.command';
import { IProductRepository } from '../../domain/ports';
import { PRODUCT_EVENT_TYPES, ProductDeletedDomainEvent } from '@org/contracts';

@Injectable()
export class DeleteProductCommandHandler
  implements ICommandHandler<DeleteProductCommand, void>
{
  constructor(
    @Inject(IProductRepository) private readonly productRepo: IProductRepository,
    @Inject(IEventPublisher) private readonly eventPublisher: IEventPublisher
  ) {}

  async execute(command: DeleteProductCommand): Promise<void> {
    const product = await this.productRepo.findById(command.productId);
    if (!product) {
      throw new Error('Product not found');
    }

    await this.productRepo.delete(command.productId);

    const event: ProductDeletedDomainEvent = {
      type: PRODUCT_EVENT_TYPES.PRODUCT_DELETED,
      aggregateId: command.productId,
      productId: command.productId,
      occurredAt: new Date().toISOString(),
    };
    await this.eventPublisher.publish(event);
  }
}