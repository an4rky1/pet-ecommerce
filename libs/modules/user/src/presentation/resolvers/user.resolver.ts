import { Resolver, Query, Mutation, Args, ResolveReference } from '@nestjs/graphql';
import { UserService } from '../../application/services/user.service';

@Resolver('User')
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Query('user')
  async user(@Args('id') id: string) {
    return this.userService.findById(id);
  }

  @Query('users')
  async users(@Args('page') page: number, @Args('limit') limit: number) {
    const { users, total } = await this.userService.list(page, limit);
    return { users, total, page, limit };
  }

  @Mutation('updateUser')
  async updateUser(@Args('id') id: string, @Args('input') input: Record<string, unknown>) {
    return this.userService.update(id, input as Record<string, string>);
  }

  @Mutation('deleteUser')
  async deleteUser(@Args('id') id: string) {
    return this.userService.delete(id);
  }

  @ResolveReference()
  resolveReference(reference: { __typename: string; id: string }) {
    return this.userService.findById(reference.id);
  }
}
