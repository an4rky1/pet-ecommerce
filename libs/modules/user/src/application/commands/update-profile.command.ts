export class UpdateProfileCommand {
  constructor(
    readonly userId: string,
    readonly displayName: string,
    readonly avatarUrl: string | null,
    readonly bio: string,
  ) {}
}
