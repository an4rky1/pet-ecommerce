export class ListUsersQuery {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly page: number,
    public readonly limit: number,
  ) {}
}
