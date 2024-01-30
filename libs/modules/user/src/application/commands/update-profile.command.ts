export class UpdateProfileCommand {
  readonly timestamp: Date = new Date();

  constructor(
    public readonly userId: string,
    public readonly bio?: string,
    public readonly website?: string,
    public readonly location?: string,
    public readonly avatar?: string | null,
  ) {}
}
