import { Injectable } from '@nestjs/common';

@Injectable()
export class ConfigService {
  private config: Record<string, unknown>;

  constructor(config: Record<string, unknown>) {
    this.config = config;
  }

  get<T = string>(key: string): T {
    return this.config[key] as T;
  }

  getOrThrow<T = string>(key: string): T {
    const value = this.config[key];
    if (value === undefined) {
      throw new Error(`Config key "${key}" is not defined`);
    }
    return value as T;
  }
}
