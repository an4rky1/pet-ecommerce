import { Injectable, Inject } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { DeleteCategoryCommand } from '../commands/delete-category.command';
import { ICategoryRepository } from '../../domain/ports';
import { CATEGORY_EVENT_TYPES, CategoryDeletedDomainEvent } from '@org/contracts';

@Injectable()
export class DeleteCategoryCommandHandler
  implements ICommandHandler<DeleteCategoryCommand, void>
{
  constructor(
    @Inject(ICategoryRepository) private readonly categoryRepo: ICategoryRepository,
    @Inject(IEventPublisher) private readonly eventPublisher: IEventPublisher
  ) {}

  async execute(command: DeleteCategoryCommand): Promise<void> {
    const category = await this.categoryRepo.findById(command.categoryId);
    if (!category) {
      throw new Error('Category not found');
    }

    await this.categoryRepo.delete(command.categoryId);

    const event: CategoryDeletedDomainEvent = {
      type: CATEGORY_EVENT_TYPES.CATEGORY_DELETED,
      aggregateId: command.categoryId,
      categoryId: command.categoryId,
      occurredAt: new Date().toISOString(),
    };
    await this.eventPublisher.publish(event);
  }
}