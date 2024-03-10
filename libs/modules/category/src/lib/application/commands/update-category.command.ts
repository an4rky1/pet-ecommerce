export class UpdateCategoryCommand {
  constructor(
    readonly categoryId: string,
    readonly name: string,
    readonly description: string | null,
  ) {}
}