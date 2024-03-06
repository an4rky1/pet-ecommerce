import { Logger } from '@nestjs/common';
import { ConfigService } from '@org/core';
import { HttpService } from '@org/core';
import { PUBLIC_URLS } from '@org/shared';
import {
  OAuthProvider,
  OAuthTokens,
  OAuthUserInfo,
} from '../../domain/ports/oauth-provider.port';

export interface OAuthProviderConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  authUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
  scope: string;
}

export abstract class BaseOAuthProvider implements OAuthProvider {
  protected readonly logger: Logger;
  protected readonly config: OAuthProviderConfig;
  protected readonly httpService: HttpService;

  constructor(
    protected readonly configService: ConfigService,
    protected readonly name: string,
    protected readonly baseConfig: Partial<OAuthProviderConfig>,
  ) {
    this.logger = new Logger(`${name}OAuthProvider`);
    this.httpService = configService.get(HttpService);

    const callbackPath = `/api/auth/callback/${name}`;
    this.config = {
      clientId: baseConfig.clientId || '',
      clientSecret: baseConfig.clientSecret || '',
      redirectUri:
        baseConfig.redirectUri || `${PUBLIC_URLS.AUTH}${callbackPath}`,
      authUrl: baseConfig.authUrl || '',
      tokenUrl: baseConfig.tokenUrl || '',
      userInfoUrl: baseConfig.userInfoUrl || '',
      scope: baseConfig.scope || 'openid email profile',
    };
  }

  get authUrl(): string {
    return this.config.authUrl;
  }

  get tokenUrl(): string {
    return this.config.tokenUrl;
  }

  abstract getAuthUrl(): string;

  async exchangeCodeForTokens(code: string): Promise<OAuthTokens> {
    const data = await this.httpService.post<
      Record<string, unknown>,
      {
        access_token: string;
        refresh_token?: string;
        expires_in?: number;
        scope?: string;
      }
    >(
      this.config.tokenUrl,
      new URLSearchParams({
        code,
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        redirect_uri: this.config.redirectUri,
        grant_type: 'authorization_code',
      }),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
    );

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
      scope: data.scope,
    };
  }

  abstract getUserInfo(tokens: OAuthTokens): Promise<OAuthUserInfo>;
}
