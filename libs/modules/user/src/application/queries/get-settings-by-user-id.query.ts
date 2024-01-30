export class GetSettingsByUserIdQuery {
  readonly timestamp: Date = new Date();

  constructor(public readonly userId: string) {}
}
