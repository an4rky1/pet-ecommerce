export class AddItemToCartCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly userId: string,
    public readonly productId: string,
    public readonly quantity: number,
  ) {}
}