export class DeleteCategoryCommand {
  readonly timestamp: Date = new Date();

  constructor(public readonly categoryId: string) {}
}