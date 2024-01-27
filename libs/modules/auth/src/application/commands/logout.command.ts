export class LogoutCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly userId: string,
    public readonly refreshToken?: string,
  ) {}
}
