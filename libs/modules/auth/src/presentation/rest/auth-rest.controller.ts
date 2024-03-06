import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  Param,
  Query,
  Redirect,
  Headers,
  UseInterceptors,
} from '@nestjs/common';
import { RateLimitInterceptor } from '@org/core';
import { PUBLIC_URLS } from '@org/shared';
import { CommandBus } from '@nestjs/cqrs';
import {
  RegisterCommand,
  LoginCommand,
  LogoutCommand,
} from '../../application/commands';
import { OAuthProvider } from '../../domain/ports/oauth-provider.port';
import { TelegramOAuthProvider } from '../../infrastructure/oauth/telegram-oauth.provider';
import { Inject } from '@nestjs/common';

interface TelegramUpdate {
  message?: {
    chat: { id: number };
    text?: string;
  };
}

@Controller('auth')
@UseInterceptors(RateLimitInterceptor)
export class AuthRestController {
  private readonly oauthProviders: Map<string, OAuthProvider>;

  constructor(
    private readonly commandBus: CommandBus,
    private readonly telegramProvider: TelegramOAuthProvider,
    @Inject('OAUTH_PROVIDERS') oauthProviders: OAuthProvider[],
  ) {
    this.oauthProviders = new Map();
    for (const provider of oauthProviders) {
      this.oauthProviders.set(provider.name, provider);
    }
  }

  private getOAuthProvider(name: string): OAuthProvider | undefined {
    return this.oauthProviders.get(name);
  }

  @Post('webhook/telegram')
  @HttpCode(HttpStatus.OK)
  async telegramWebhook(@Body() update: TelegramUpdate) {
    const chatId = update.message?.chat?.id;
    const text = update.message?.text || '';

    if (!chatId) return { ok: true };

    if (text.startsWith('/start')) {
      await this.telegramProvider.handleStartCommand(chatId);
    }

    return { ok: true };
  }

  @Get('oauth/:provider')
  @Redirect()
  oauth(@Param('provider') provider: string) {
    const oauthProvider = this.getOAuthProvider(provider);
    if (!oauthProvider) {
      return { url: '/login?error=unknown_provider' };
    }

    return { url: oauthProvider.getAuthUrl() };
  }

  @Get('callback/:provider')
  @Redirect()
  async oauthCallback(
    @Param('provider') provider: string,
    @Query('token') token: string,
    @Query('code') code: string,
  ) {
    const oauthProvider = this.getOAuthProvider(provider);
    if (!oauthProvider) {
      return { url: '/login?error=unknown_provider' };
    }

    const authCode = token || code;
    if (!authCode) {
      return { url: '/login?error=missing_token' };
    }

    try {
      const tokens = await oauthProvider.exchangeCodeForTokens(authCode);
      const userInfo = await oauthProvider.getUserInfo(tokens);

      return {
        url: `${PUBLIC_URLS.WEB}/login?success=oauth&provider=${provider}&email=${encodeURIComponent(userInfo.email)}&name=${encodeURIComponent(userInfo.name || '')}`,
      };
    } catch (error) {
      return { url: `${PUBLIC_URLS.WEB}/login?error=invalid_token` };
    }
  }

  @Post('register')
  @HttpCode(HttpStatus.OK)
  async register(@Body() body: { email: string; password: string }) {
    const command = new RegisterCommand(body.email, body.password);
    return this.commandBus.execute(command);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: { email: string; password: string }) {
    const deviceInfo = {
      userAgent: 'unknown',
      deviceName: 'unknown',
      os: 'unknown',
      browser: 'unknown',
    };
    const ipInfo = { ip: '127.0.0.1' };

    const command = new LoginCommand(
      body.email,
      body.password,
      'temp_token',
      'temp_refresh_hash',
      deviceInfo,
      ipInfo,
    );

    return this.commandBus.execute(command);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Body() body: { userId: string; sessionId: string }) {
    const command = new LogoutCommand(body.userId, body.sessionId);
    await this.commandBus.execute(command);
    return { success: true };
  }
}
