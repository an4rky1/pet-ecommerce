export class GatewayListProductsQuery {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly page: number,
    public readonly limit: number,
  ) {}
}