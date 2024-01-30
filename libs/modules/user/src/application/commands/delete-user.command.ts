export class DeleteUserCommand {
  readonly timestamp: Date = new Date();

  constructor(public readonly userId: string) {}
}
