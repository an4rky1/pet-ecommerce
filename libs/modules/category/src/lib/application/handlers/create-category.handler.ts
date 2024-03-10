import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateCategoryCommand } from '../commands/create-category.command';
import { ICategoryRepository, IDomainEventPublisher } from '../../domain/ports';
import { Category } from '../../domain/aggregates';

@CommandHandler(CreateCategoryCommand)
export class CreateCategoryHandler implements ICommandHandler<CreateCategoryCommand> {
  constructor(
    @Inject(ICategoryRepository) private readonly categoryRepo: ICategoryRepository,
    @Inject(IDomainEventPublisher) private readonly eventPublisher: IDomainEventPublisher,
  ) {}

  async execute({ name, description }: CreateCategoryCommand) {
    const existing = await this.categoryRepo.findByName(name);
    if (existing) {
      return { categoryId: existing.getId() };
    }

    const category = Category.create(name, description);
    await this.categoryRepo.save(category);

    const events = category.getUncommittedEvents();
    await this.eventPublisher.publishMany(events as any);
    category.uncommit();

    return { categoryId: category.getId() };
  }
}