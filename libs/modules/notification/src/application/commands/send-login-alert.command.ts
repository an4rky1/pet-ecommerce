export class SendLoginAlertCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly ip?: string,
    public readonly userAgent?: string,
  ) {}
}
