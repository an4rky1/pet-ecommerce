import { Resolver, Query, Mutation, Args, ResolveReference } from '@nestjs/graphql';
import { CommandBus, QueryBus } from '@org/core';
import { UpdateUserCommand } from '../../application/commands/update-user.command';
import { DeleteUserCommand } from '../../application/commands/delete-user.command';
import { GetUserByIdQuery } from '../../application/queries/get-user-by-id.query';
import { ListUsersQuery } from '../../application/queries/list-users.query';

@Resolver('User')
export class UserResolver {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Query('user')
  async user(@Args('id') id: string) {
    return this.queryBus.execute(new GetUserByIdQuery(id));
  }

  @Query('users')
  async users(@Args('page') page: number, @Args('limit') limit: number) {
    return this.queryBus.execute(new ListUsersQuery(page, limit));
  }

  @Mutation('updateUser')
  async updateUser(@Args('id') id: string, @Args('input') input: Record<string, unknown>) {
    return this.commandBus.execute(
      new UpdateUserCommand(id, input.name as string, input.email as string, input.avatar as string | null),
    );
  }

  @Mutation('deleteUser')
  async deleteUser(@Args('id') id: string) {
    return this.commandBus.execute(new DeleteUserCommand(id));
  }

  @ResolveReference()
  async resolveReference(reference: { __typename: string; id: string }) {
    return this.queryBus.execute(new GetUserByIdQuery(reference.id));
  }
}
