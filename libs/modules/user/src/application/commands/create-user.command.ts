export class CreateUserCommand {
  constructor(
    readonly userId: string,
    readonly email: string,
  ) {}
}
