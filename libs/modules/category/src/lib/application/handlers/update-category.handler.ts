import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { UpdateCategoryCommand } from '../commands/update-category.command';
import { ICategoryRepository } from '../../domain/ports/category-repository.port';

@CommandHandler(UpdateCategoryCommand)
export class UpdateCategoryHandler implements ICommandHandler<UpdateCategoryCommand> {
  constructor(
    @Inject(ICategoryRepository)
    private readonly categoryRepo: ICategoryRepository,
  ) {}

  async execute({ categoryId, name, description }: UpdateCategoryCommand) {
    const category = await this.categoryRepo.findById(categoryId);
    if (!category) {
      throw new Error('Category not found');
    }

    category.updateDetails(name, description);
    await this.categoryRepo.save(category);
  }
}
