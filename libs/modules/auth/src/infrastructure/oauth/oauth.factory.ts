import { Provider } from '@nestjs/common';
import { ConfigService } from '@org/core';
import { GoogleOAuthProvider } from './google-oauth.provider';
import { GitHubOAuthProvider } from './github-oauth.provider';
import { TelegramOAuthProvider } from './telegram-oauth.provider';
import { OAuthProvider } from '../../domain/ports/oauth-provider.port';

export const OAUTH_PROVIDERS: OAuthProvider[] = [];

export function createOAuthProviders(configService: ConfigService): Provider[] {
  const providers: Provider[] = [];

  const googleId = configService.get('GOOGLE_CLIENT_ID');
  const googleSecret = configService.get('GOOGLE_CLIENT_SECRET');
  if (googleId && googleSecret) {
    providers.push(GoogleOAuthProvider);
  }

  const githubId = configService.get('GITHUB_CLIENT_ID');
  const githubSecret = configService.get('GITHUB_CLIENT_SECRET');
  if (githubId && githubSecret) {
    providers.push(GitHubOAuthProvider);
  }

  const telegramToken = configService.get('TELEGRAM_BOT_TOKEN');
  if (telegramToken) {
    providers.push(TelegramOAuthProvider);
  }

  return providers;
}

export const OAuthProviderMap = new Map<string, string>([
  ['google', 'GoogleOAuthProvider'],
  ['github', 'GitHubOAuthProvider'],
  ['telegram', 'TelegramOAuthProvider'],
]);
