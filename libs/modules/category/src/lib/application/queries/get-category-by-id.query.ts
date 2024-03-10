export class GetCategoryByIdQuery {
  readonly timestamp: Date = new Date();

  constructor(public readonly categoryId: string) {}
}