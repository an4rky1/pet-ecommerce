export class RegisterCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly email: string,
    public readonly password: string,
    public readonly name: string,
    public readonly userAgent?: string,
    public readonly ip?: string,
  ) {}
}
