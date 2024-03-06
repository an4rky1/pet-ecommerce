import { Injectable, Inject, Logger } from '@nestjs/common';
import { ConfigService } from '@org/core';
import { HttpService, PUBLIC_URLS } from '@org/shared';
import {
  OAuthProvider,
  OAuthTokens,
  OAuthUserInfo,
} from '../../domain/ports/oauth-provider.port';

export interface GitHubOAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export const GITHUB_OAUTH_CONFIG = Symbol('GITHUB_OAUTH_CONFIG');

@Injectable()
export class GitHubOAuthProvider implements OAuthProvider {
  private readonly logger = new Logger(GitHubOAuthProvider.name);
  private readonly config: GitHubOAuthConfig;
  private readonly httpService: HttpService;

  constructor(configService: ConfigService, httpService: HttpService) {
    this.config = {
      clientId: configService.get('GITHUB_CLIENT_ID') || '',
      clientSecret: configService.get('GITHUB_CLIENT_SECRET') || '',
      redirectUri:
        configService.get('GITHUB_REDIRECT_URI') ||
        `${PUBLIC_URLS.AUTH}/api/auth/callback/github`,
    };
    this.httpService = httpService;
  }

  get name(): string {
    return 'github';
  }

  getAuthUrl(): string {
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      scope: 'user:email read:user',
      state: '',
    });
    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  async exchangeCodeForTokens(code: string): Promise<OAuthTokens> {
    const data = await this.httpService.post<
      unknown,
      {
        access_token: string;
        token_type: string;
        scope: string;
      }
    >(
      'https://github.com/login/oauth/access_token',
      {
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        code,
        redirect_uri: this.config.redirectUri,
      },
      { headers: { Accept: 'application/json' } },
    );

    return {
      accessToken: data.access_token,
      scope: data.scope,
    };
  }

  async getUserInfo(tokens: OAuthTokens): Promise<OAuthUserInfo> {
    const [userResponse, emailsResponse] = await Promise.all([
      this.httpService.get<{
        id: number;
        login: string;
        name?: string;
        avatar_url?: string;
      }>('https://api.github.com/user', {
        headers: { Authorization: `Bearer ${tokens.accessToken}` },
      }),
      this.httpService.get<
        { email: string; primary: boolean; verified: boolean }[]
      >('https://api.github.com/user/emails', {
        headers: { Authorization: `Bearer ${tokens.accessToken}` },
      }),
    ]);

    const primaryEmail =
      emailsResponse.find((e) => e.primary)?.email ||
      emailsResponse[0]?.email ||
      '';

    return {
      provider: 'github',
      providerId: String(userResponse.id),
      email: primaryEmail,
      name: userResponse.name || userResponse.login,
      avatar: userResponse.avatar_url,
    };
  }
}
