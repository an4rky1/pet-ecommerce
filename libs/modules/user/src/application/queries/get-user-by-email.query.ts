export class GetUserByEmailQuery {
  readonly timestamp: Date = new Date();

  constructor(public readonly email: string) {}
}
