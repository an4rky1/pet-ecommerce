export class GetUserByIdQuery {
  constructor(readonly userId: string) {}
}

export class GetUserByEmailQuery {
  constructor(readonly email: string) {}
}
