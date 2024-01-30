export class GetUserByIdQuery {
  readonly timestamp: Date = new Date();

  constructor(public readonly userId: string) {}
}
