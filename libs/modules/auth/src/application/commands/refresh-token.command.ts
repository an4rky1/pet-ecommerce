export class RefreshTokenCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly refreshToken: string,
    public readonly userAgent?: string,
    public readonly ip?: string,
  ) {}
}
