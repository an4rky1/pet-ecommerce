export class CreatePaymentIntentCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly orderId: string,
    public readonly userId: string,
    public readonly provider: string,
  ) {}
}