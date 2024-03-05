import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@org/core';
import { HttpService } from '@org/core';
import {
  OAuthProvider,
  OAuthTokens,
  OAuthUserInfo,
} from '../../domain/ports/oauth-provider.port';

export interface TelegramOAuthConfig {
  botToken: string;
  botUsername: string;
}

export const TELEGRAM_OAUTH_CONFIG = Symbol('TELEGRAM_OAUTH_CONFIG');

@Injectable()
export class TelegramOAuthProvider implements OAuthProvider {
  private readonly logger = new Logger(TelegramOAuthProvider.name);
  private readonly config: TelegramOAuthConfig;
  private readonly httpService: HttpService;

  constructor(configService: ConfigService, httpService: HttpService) {
    this.config = {
      botToken: configService.get('TELEGRAM_BOT_TOKEN') || '',
      botUsername: configService.get('TELEGRAM_BOT_USERNAME') || '',
    };
    this.httpService = httpService;
  }

  get name(): string {
    return 'telegram';
  }

  getAuthUrl(): string {
    const botName = this.config.botUsername || 'your_bot';
    return `https://t.me/${botName}?start=auth`;
  }

  async handleStartCommand(chatId: number, loginUrl: string) {
    try {
      await this.httpService.post(
        `https://api.telegram.org/bot${this.config.botToken}/sendMessage`,
        {
          chat_id: chatId,
          text: `🔐 Login: ${loginUrl}`,
          reply_markup: JSON.stringify({
            inline_keyboard: [[{ text: '🚀 Login', url: loginUrl }]],
          }),
        },
      );
    } catch (err) {
      this.logger.error(`Failed to send message: ${err}`);
    }
  }

  async exchangeCodeForTokens(code: string): Promise<OAuthTokens> {
    // code is the telegram chat_id (user ID)
    return {
      accessToken: code,
      scope: 'telegram_user',
    };
  }

  async getUserInfo(tokens: OAuthTokens): Promise<OAuthUserInfo> {
    const userId = tokens.accessToken;

    try {
      const data = await this.httpService.get<{
        id: number;
        first_name: string;
        last_name?: string;
        username?: string;
        photo_url?: string;
      }>(`https://api.telegram.org/bot${this.config.botToken}/getChat`, {
        params: { chat_id: userId },
      });

      // Build display name from available fields
      let displayName = data.first_name || 'Telegram User';
      if (data.last_name) displayName += ' ' + data.last_name;
      if (data.username) displayName += ` @${data.username}`;

      // Email - use username if available, otherwise use display name
      const email = data.username
        ? `${data.username}@telegram.user`
        : `${userId}@telegram.user`;

      return {
        provider: 'telegram',
        providerId: String(data.id),
        email: email,
        name: displayName,
        avatar: data.photo_url,
      };
    } catch {
      // If can't get info, return basic
      return {
        provider: 'telegram',
        providerId: String(userId),
        email: `${userId}@telegram.user`,
        name: `User ${userId}`,
      };
    }
  }
}
