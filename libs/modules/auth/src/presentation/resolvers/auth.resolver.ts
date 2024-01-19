import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { AuthService } from '../../application/services/auth.service';

@Resolver('Auth')
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Query('authMe')
  async authMe() {
    return { id: '1', email: 'user@example.com', name: 'Test User' };
  }

  @Mutation('login')
  async login(@Args('email') email: string, @Args('password') password: string) {
    const result = await this.authService.login({ email, password });
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: result.user,
    };
  }

  @Mutation('register')
  async register(
    @Args('email') email: string,
    @Args('password') password: string,
    @Args('name') name: string,
  ) {
    const result = await this.authService.register({ email, password, name });
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: result.user,
    };
  }

  @Mutation('refreshToken')
  async refreshToken(@Args('refreshToken') refreshToken: string) {
    return this.authService.refreshToken({ refreshToken });
  }

  @Mutation('logout')
  async logout() {
    return true;
  }
}
