export class LogoutCommand {
  constructor(
    readonly userId: string,
    readonly sessionId: string,
  ) {}
}
