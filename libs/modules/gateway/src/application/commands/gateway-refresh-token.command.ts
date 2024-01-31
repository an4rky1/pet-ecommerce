export class GatewayRefreshTokenCommand {
  readonly timestamp: Date = new Date();

  constructor(public readonly refreshToken: string) {}
}
