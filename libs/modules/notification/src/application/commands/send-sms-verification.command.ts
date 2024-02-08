export class SendSmsVerificationCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly userId: string,
    public readonly phoneNumber: string,
    public readonly code: string,
  ) {}
}
