export class GetCartByUserIdQuery {
  readonly timestamp: Date = new Date();

  constructor(public readonly userId: string) {}
}