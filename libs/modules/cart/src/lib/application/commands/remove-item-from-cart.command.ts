export class RemoveItemFromCartCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly userId: string,
    public readonly productId: string,
  ) {}
}