export class LoginCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly email: string,
    public readonly password: string,
    public readonly userAgent?: string,
    public readonly ip?: string,
  ) {}
}
