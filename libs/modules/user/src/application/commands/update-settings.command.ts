export class UpdateSettingsCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly userId: string,
    public readonly emailNotifications?: boolean,
    public readonly twoFactorEnabled?: boolean,
    public readonly language?: string,
    public readonly timezone?: string,
  ) {}
}
