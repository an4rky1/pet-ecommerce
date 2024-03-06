import { createHmac, timingSafeEqual } from 'crypto';
import { ConfigService } from '@org/core';

const TOKEN_TTL_MS = 10 * 60 * 1000;

export interface TelegramAuthPayload {
  chatId: string;
  name?: string;
  username?: string;
  avatar?: string;
  exp: number;
}

export class TelegramAuthVerifier {
  constructor(
    private readonly secret: string,
    private readonly ttlMs: number = TOKEN_TTL_MS,
  ) {}

  static fromConfig(configService: ConfigService): TelegramAuthVerifier {
    const secret =
      configService.get('TELEGRAM_AUTH_SECRET') || 'default-secret-change-me';
    return new TelegramAuthVerifier(secret);
  }

  createToken(
    chatId: string,
    userInfo: {
      name?: string;
      username?: string;
      avatar?: string;
    },
  ): string {
    const payload: TelegramAuthPayload = {
      chatId,
      ...userInfo,
      exp: Date.now() + this.ttlMs,
    };

    const data = Buffer.from(JSON.stringify(payload));
    const signature = createHmac('sha256', this.secret)
      .update(data)
      .digest('hex');

    return `${data.toString('base64url')}.${signature}`;
  }

  verifyToken(token: string): TelegramAuthPayload | null {
    try {
      const [dataB64, signature] = token.split('.');
      if (!dataB64 || !signature) return null;

      const data = Buffer.from(dataB64, 'base64url');
      const expectedSig = createHmac('sha256', this.secret)
        .update(data)
        .digest('hex');
      const sigBuf = Buffer.from(signature, 'hex');

      if (
        sigBuf.length !== expectedSig.length ||
        !timingSafeEqual(sigBuf, Buffer.from(expectedSig, 'hex'))
      ) {
        return null;
      }

      const payload: TelegramAuthPayload = JSON.parse(data.toString());

      if (payload.exp < Date.now()) {
        return null;
      }

      return payload;
    } catch {
      return null;
    }
  }
}
