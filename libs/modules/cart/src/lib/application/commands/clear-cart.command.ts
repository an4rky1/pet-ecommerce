export class ClearCartCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly userId: string,
  ) {}
}