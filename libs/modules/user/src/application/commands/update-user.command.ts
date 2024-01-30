export class UpdateUserCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly userId: string,
    public readonly name: string,
    public readonly email: string,
    public readonly avatar?: string | null,
  ) {}
}
