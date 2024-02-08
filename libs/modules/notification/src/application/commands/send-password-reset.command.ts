export class SendPasswordResetCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly resetToken: string,
  ) {}
}
