export class GetProfileByUserIdQuery {
  readonly timestamp: Date = new Date();

  constructor(public readonly userId: string) {}
}
