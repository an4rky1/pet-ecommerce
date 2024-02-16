export class UpdateSettingsCommand {
  constructor(
    readonly userId: string,
    readonly theme: string,
    readonly language: string,
    readonly notificationsEnabled: boolean,
  ) {}
}
