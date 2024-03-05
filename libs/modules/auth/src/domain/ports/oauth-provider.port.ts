export interface OAuthUserInfo {
  provider: string;
  providerId: string;
  email: string;
  name?: string;
  avatar?: string;
}

export interface OAuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
  scope?: string;
}

export interface OAuthProvider {
  readonly name: string;

  getAuthUrl(): string;

  exchangeCodeForTokens(code: string): Promise<OAuthTokens>;

  getUserInfo(tokens: OAuthTokens): Promise<OAuthUserInfo>;
}

export const IOAuthProvider = Symbol('IOAuthProvider');
