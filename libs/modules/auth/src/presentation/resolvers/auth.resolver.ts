import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { CommandBus, QueryBus } from '@org/core';
import { LoginCommand } from '../../application/commands/login.command';
import { RegisterCommand } from '../../application/commands/register.command';
import { RefreshTokenCommand } from '../../application/commands/refresh-token.command';
import { ValidateTokenQuery } from '../../application/queries/validate-token.query';

@Resolver('Auth')
export class AuthResolver {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Query('authMe')
  async authMe() {
    return { id: '1', email: 'user@example.com', name: 'Test User' };
  }

  @Mutation('login')
  async login(@Args('email') email: string, @Args('password') password: string) {
    const result = await this.commandBus.execute(new LoginCommand(email, password));
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: { id: result.userId, email: result.email },
    };
  }

  @Mutation('register')
  async register(
    @Args('email') email: string,
    @Args('password') password: string,
    @Args('name') name: string,
  ) {
    const result = await this.commandBus.execute(new RegisterCommand(email, password, name));
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: { id: result.userId, email: result.email },
    };
  }

  @Mutation('refreshToken')
  async refreshToken(@Args('refreshToken') refreshToken: string) {
    return this.commandBus.execute(new RefreshTokenCommand(refreshToken));
  }

  @Mutation('logout')
  async logout() {
    return true;
  }
}
