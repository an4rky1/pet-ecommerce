export class UpdateProductCommand {
  constructor(
    readonly productId: string,
    readonly name: string,
    readonly description: string,
    readonly price: number,
    readonly sku: string,
  ) {}
}