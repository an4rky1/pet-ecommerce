export class GatewayLoginCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly email: string,
    public readonly password: string,
  ) {}
}
