import { Injectable, Inject } from '@nestjs/common';
import { ICommandHandler } from '@nestjs/cqrs';
import { DeleteCategoryCommand } from '../commands/delete-category.command';
import { ICategoryRepository } from '../../domain/ports/category-repository.port';

@Injectable()
export class DeleteCategoryCommandHandler implements ICommandHandler<
  DeleteCategoryCommand,
  void
> {
  constructor(
    @Inject(ICategoryRepository)
    private readonly categoryRepo: ICategoryRepository,
  ) {}

  async execute(command: DeleteCategoryCommand): Promise<void> {
    const category = await this.categoryRepo.findById(command.categoryId);
    if (!category) {
      throw new Error('Category not found');
    }

    await this.categoryRepo.delete(command.categoryId);
    // Event publishing would go here in a real implementation
  }
}
