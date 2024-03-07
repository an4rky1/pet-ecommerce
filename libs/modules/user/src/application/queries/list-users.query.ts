export class ListUsersQuery {
  constructor(
    readonly page = 1,
    readonly limit = 20,
  ) {}
}
