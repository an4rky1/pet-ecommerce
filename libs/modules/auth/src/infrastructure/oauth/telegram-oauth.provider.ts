import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@org/core';
import { HttpService } from '@org/core';
import { PUBLIC_URLS } from '@org/shared';
import {
  OAuthProvider,
  OAuthTokens,
  OAuthUserInfo,
} from '../../domain/ports/oauth-provider.port';
import { TelegramAuthVerifier } from './telegram-verifier';

@Injectable()
export class TelegramOAuthProvider implements OAuthProvider {
  private readonly logger = new Logger(TelegramOAuthProvider.name);
  private readonly config: { botToken: string; botUsername: string };
  private readonly verifier: TelegramAuthVerifier;
  private readonly httpService: HttpService;

  constructor(configService: ConfigService, httpService: HttpService) {
    this.config = {
      botToken: configService.get('TELEGRAM_BOT_TOKEN') || '',
      botUsername: configService.get('TELEGRAM_BOT_USERNAME') || '',
    };
    this.verifier = TelegramAuthVerifier.fromConfig(configService);
    this.httpService = httpService;
  }

  get name(): string {
    return 'telegram';
  }

  getAuthUrl(): string {
    const botName = this.config.botUsername || 'your_bot';
    return `https://t.me/${botName}?start=auth`;
  }

  async handleStartCommand(chatId: number): Promise<string> {
    const telegramUser = await this.getTelegramUser(chatId);
    const token = this.verifier.createToken(String(chatId), {
      name: telegramUser.name,
      username: telegramUser.username,
      avatar: telegramUser.avatar,
    });

    const loginUrl = `${PUBLIC_URLS.AUTH}/api/auth/callback/telegram?token=${token}`;

    await this.httpService.post(
      `https://api.telegram.org/bot${this.config.botToken}/sendMessage`,
      {
        chat_id: chatId,
        text: `🔐 Click below to login:\n\n${loginUrl}`,
        reply_markup: JSON.stringify({
          inline_keyboard: [[{ text: '🚀 Login', url: loginUrl }]],
        }),
      },
    );

    this.logger.log(`Sent login link to chat ${chatId}`);
    return loginUrl;
  }

  async exchangeCodeForTokens(code: string): Promise<OAuthTokens> {
    const payload = this.verifier.verifyToken(code);
    if (!payload) {
      throw new Error('Invalid or expired token');
    }

    return {
      accessToken: payload.chatId,
      refreshToken: code,
      scope: 'telegram_user',
    };
  }

  async getUserInfo(tokens: OAuthTokens): Promise<OAuthUserInfo> {
    const chatId = tokens.accessToken;
    const telegramUser = await this.getTelegramUser(Number(chatId));

    const email = telegramUser.username
      ? `${telegramUser.username}@telegram.user`
      : `${chatId}@telegram.user`;

    return {
      provider: 'telegram',
      providerId: String(chatId),
      email,
      name: telegramUser.name,
      avatar: telegramUser.avatar,
    };
  }

  private async getTelegramUser(chatId: number): Promise<{
    name: string;
    username?: string;
    avatar?: string;
  }> {
    try {
      const data = await this.httpService.get<{
        first_name: string;
        last_name?: string;
        username?: string;
        photo_url?: string;
      }>(`https://api.telegram.org/bot${this.config.botToken}/getChat`, {
        params: { chat_id: String(chatId) },
      });

      let name = data.first_name || 'Telegram User';
      if (data.last_name) name += ' ' + data.last_name;

      return { name, username: data.username, avatar: data.photo_url };
    } catch {
      return { name: `User ${chatId}` };
    }
  }
}
