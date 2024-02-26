import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { UpdateProfileCommand } from '../commands/update-profile.command';
import { IUserRepository, IDomainEventPublisher } from '../../domain/ports';

@CommandHandler(UpdateProfileCommand)
export class UpdateProfileHandler implements ICommandHandler<UpdateProfileCommand> {
  constructor(
    @Inject(IUserRepository) private readonly userRepo: IUserRepository,
    @Inject(IDomainEventPublisher) private readonly eventPublisher: IDomainEventPublisher,
  ) {}

  async execute({ userId, displayName, avatarUrl, bio }: UpdateProfileCommand) {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.updateProfile(displayName, avatarUrl, bio);
    await this.userRepo.save(user);

    const events = user.getUncommittedEvents();
    await this.eventPublisher.publishMany(events as any);
    user.uncommit();
  }
}
