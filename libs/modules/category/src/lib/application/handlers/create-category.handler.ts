import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateCategoryCommand } from '../commands/create-category.command';
import { ICategoryRepository } from '../../domain/ports/category-repository.port';
import { Category } from '../../domain/aggregates/category.aggregate';

@CommandHandler(CreateCategoryCommand)
export class CreateCategoryHandler implements ICommandHandler<CreateCategoryCommand> {
  constructor(
    @Inject(ICategoryRepository)
    private readonly categoryRepo: ICategoryRepository,
  ) {}

  async execute({ name, description }: CreateCategoryCommand) {
    const existing = await this.categoryRepo.findByName(name);
    if (existing) {
      return { categoryId: existing.getId() };
    }

    const category = Category.create(name, description);
    await this.categoryRepo.save(category);

    return { categoryId: category.getId() };
  }
}
