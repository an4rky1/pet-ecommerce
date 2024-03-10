export class CreateCategoryCommand {
  constructor(
    readonly name: string,
    readonly description: string | null,
  ) {}
}