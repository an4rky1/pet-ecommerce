export class CreateOrderCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly userId: string,
  ) {}
}