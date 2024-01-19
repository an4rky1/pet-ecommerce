import { Module } from '@nestjs/common';
import { UserService } from '../application/services/user.service';
import { ProfileService } from '../application/services/profile.service';
import { SettingsService } from '../application/services/settings.service';
import { UserController } from '../presentation/controllers/user.controller';
import { UserGrpcController } from '../presentation/grpc/user.grpc.controller';
import { UserResolver } from '../presentation/resolvers/user.resolver';
import { UserMapper } from '../infrastructure/mappers/user.mapper';
import { UserRepository } from '../infrastructure/repositories/user.repository';

@Module({
  controllers: [UserController, UserGrpcController],
  providers: [
    UserService,
    ProfileService,
    SettingsService,
    UserResolver,
    UserMapper,
    UserRepository,
  ],
  exports: [UserService, ProfileService, SettingsService],
})
export class UserModule {}
