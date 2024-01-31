export class GatewayRegisterCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly email: string,
    public readonly password: string,
    public readonly name: string,
  ) {}
}
