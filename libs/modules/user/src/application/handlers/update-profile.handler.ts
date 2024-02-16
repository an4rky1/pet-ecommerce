import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateProfileCommand } from '../commands/update-profile.command';
import { IUserRepository, IDomainEventPublisher } from '../../domain/ports';

@CommandHandler(UpdateProfileCommand)
export class UpdateProfileHandler implements ICommandHandler<UpdateProfileCommand> {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly eventPublisher: IDomainEventPublisher,
  ) {}

  async execute({ userId, displayName, avatarUrl, bio }: UpdateProfileCommand) {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.updateProfile(displayName, avatarUrl, bio);
    await this.userRepo.save(user);

    const events = user.uncommitAll();
    await this.eventPublisher.publishMany(events);
  }
}
