export class GatewayGetProductByIdQuery {
  readonly timestamp: Date = new Date();

  constructor(public readonly productId: string) {}
}