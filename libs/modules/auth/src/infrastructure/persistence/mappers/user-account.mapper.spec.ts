import { Test } from '@nestjs/testing';
import { UserAccountMapper } from './mappers/user-account.mapper';
import { UserAccountEntity } from './entities/user-account.entity';

describe('UserAccountMapper', () => {
  let mapper: UserAccountMapper;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [UserAccountMapper],
    }).compile();

    mapper = module.get<UserAccountMapper>(UserAccountMapper);
  });

  it('should map entity to domain', () => {
    const entity = new UserAccountEntity();
    entity.id = 'test-uuid';
    entity.email = 'test@example.com';
    entity.passwordHash = '$2b$10$abcdefghijklmnopqrstu';
    entity.status = 'active';
    entity.createdAt = new Date('2025-01-01');
    entity.updatedAt = new Date('2025-01-02');

    const domain = mapper.toDomain(entity);

    expect(domain.getId()).toBe('test-uuid');
    expect(domain.getEmail()).toBe('test@example.com');
    expect(domain.getStatus()).toBe('active');
  });

  it('should map domain to entity', () => {
    const userAccount = {
      getId: () => 'test-uuid',
      getEmail: () => 'test@example.com',
      getStatus: () => 'active',
      createdAt: new Date('2025-01-01'),
      updatedAt: new Date('2025-01-02'),
    };

    const entity = mapper.toEntity(userAccount as any);

    expect(entity.id).toBe('test-uuid');
    expect(entity.email).toBe('test@example.com');
    expect(entity.status).toBe('active');
  });
});
