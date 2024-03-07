import { DynamicModule, Module, Global } from '@nestjs/common';
import { HashService, JwtService } from './crypto.service';
import { CryptoModuleOptions } from './crypto.interface';

@Global()
@Module({})
export class CryptoModule {
  static forRoot(options: CryptoModuleOptions): DynamicModule {
    return {
      module: CryptoModule,
      providers: [
        HashService,
        { provide: JwtService, useClass: JwtService },
        { provide: 'CRYPTO_OPTIONS', useValue: options },
      ],
      exports: [HashService, JwtService],
    };
  }
}
