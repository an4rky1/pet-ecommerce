export class GetProductByIdQuery {
  readonly timestamp: Date = new Date();

  constructor(public readonly productId: string) {}
}