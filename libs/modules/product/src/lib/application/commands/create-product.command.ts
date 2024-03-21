export class CreateProductCommand {
  constructor(
    readonly name: string,
    readonly description: string,
    readonly price: number,
    readonly sku: string,
    readonly stock: number,
    readonly categoryId?: string,
  ) {}
}
