import { Injectable, Inject, Logger } from '@nestjs/common';
import { ConfigService, HttpService } from '@org/core';
import { PUBLIC_URLS } from '@org/shared';
import {
  OAuthProvider,
  OAuthTokens,
  OAuthUserInfo,
} from '../../domain/ports/oauth-provider.port';

export interface GoogleOAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export const GOOGLE_OAUTH_CONFIG = Symbol('GOOGLE_OAUTH_CONFIG');

@Injectable()
export class GoogleOAuthProvider implements OAuthProvider {
  private readonly logger = new Logger(GoogleOAuthProvider.name);
  private readonly config: GoogleOAuthConfig;
  private readonly httpService: HttpService;

  constructor(configService: ConfigService, httpService: HttpService) {
    this.config = {
      clientId: configService.get('GOOGLE_CLIENT_ID') || '',
      clientSecret: configService.get('GOOGLE_CLIENT_SECRET') || '',
      redirectUri:
        configService.get('GOOGLE_REDIRECT_URI') ||
        `${PUBLIC_URLS.AUTH}/api/auth/callback/google`,
    };
    this.httpService = httpService;
  }

  get name(): string {
    return 'google';
  }

  getAuthUrl(): string {
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'offline',
      prompt: 'consent',
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  async exchangeCodeForTokens(code: string): Promise<OAuthTokens> {
    const data = await this.httpService.post<
      unknown,
      {
        access_token: string;
        refresh_token?: string;
        expires_in: number;
        scope: string;
      }
    >(
      'https://oauth2.googleapis.com/token',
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

  async getUserInfo(tokens: OAuthTokens): Promise<OAuthUserInfo> {
    const data = await this.httpService.get<{
      id: string;
      email: string;
      name?: string;
      picture?: string;
    }>('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokens.accessToken}` },
    });

    return {
      provider: 'google',
      providerId: data.id,
      email: data.email,
      name: data.name,
      avatar: data.picture,
    };
  }
}
