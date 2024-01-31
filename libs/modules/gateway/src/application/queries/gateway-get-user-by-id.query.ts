export class GatewayGetUserByIdQuery {
  readonly timestamp: Date = new Date();

  constructor(public readonly userId: string) {}
}
