export class DeleteProductCommand {
  readonly timestamp: Date = new Date();

  constructor(public readonly productId: string) {}
}