export class ValidateTokenQuery {
  readonly timestamp: Date = new Date();

  constructor(public readonly accessToken: string) {}
}
