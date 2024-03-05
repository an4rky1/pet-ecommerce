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
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import {
  RegisterCommand,
  LoginCommand,
  LogoutCommand,
} from '../../application/commands';
import { GoogleOAuthProvider } from '../../infrastructure/oauth/google-oauth.provider';
import { GitHubOAuthProvider } from '../../infrastructure/oauth/github-oauth.provider';
import { TelegramOAuthProvider } from '../../infrastructure/oauth/telegram-oauth.provider';

interface TelegramUpdate {
  message?: {
    chat: { id: number };
    text?: string;
  };
}

@Controller('auth')
export class AuthRestController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly googleProvider: GoogleOAuthProvider,
    private readonly githubProvider: GitHubOAuthProvider,
    private readonly telegramProvider: TelegramOAuthProvider,
  ) {}

  @Post('webhook/telegram')
  @HttpCode(HttpStatus.OK)
  async telegramWebhook(@Body() update: TelegramUpdate) {
    const chatId = update.message?.chat?.id;
    const text = update.message?.text || '';

    if (!chatId) return { ok: true };

    // Handle /start command
    if (text.startsWith('/start')) {
      const loginUrl = `${process.env.PUBLIC_AUTH_URL || 'http://localhost:3001'}/api/auth/callback/telegram?code=${chatId}`;
      await this.telegramProvider.handleStartCommand(chatId, loginUrl);
    }

    return { ok: true };
  }

  @Get('oauth/:provider')
  @Redirect()
  oauth(@Param('provider') provider: string) {
    const providers = {
      google: this.googleProvider,
      github: this.githubProvider,
      telegram: this.telegramProvider,
    };

    const oauthProvider = providers[provider];
    if (!oauthProvider) {
      return { url: '/login?error=unknown_provider' };
    }

    return { url: oauthProvider.getAuthUrl() };
  }

  @Get('callback/:provider')
  @Redirect()
  async oauthCallback(
    @Param('provider') provider: string,
    @Query('code') code: string,
  ) {
    const providers = {
      google: this.googleProvider,
      github: this.githubProvider,
      telegram: this.telegramProvider,
    };

    const oauthProvider = providers[provider];
    if (!oauthProvider) {
      return { url: '/login?error=unknown_provider' };
    }

    try {
      const tokens = await oauthProvider.exchangeCodeForTokens(code);
      const userInfo = await oauthProvider.getUserInfo(tokens);

      // Redirect to web (use localhost:4200 - user will copy to their browser)
      return {
        url: `http://localhost:4200/login?success=oauth&provider=${provider}&email=${encodeURIComponent(userInfo.email)}&name=${encodeURIComponent(userInfo.name || '')}`,
      };
    } catch (error) {
      return { url: `http://localhost:4200/login?error=oauth_failed` };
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
