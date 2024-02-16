export class GetUserByIdQuery {
  constructor(
    readonly userId: string,
  ) {}
}

export class GetUserByEmailQuery {
  constructor(
    readonly email: string,
  ) {}
}

export class ListUsersQuery {
  constructor(
    readonly page: number = 1,
    readonly limit: number = 20,
  ) {}
}
