import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateAuthTables1713950000001 implements MigrationInterface {
  name = 'CreateAuthTables1713950000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'user_accounts',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'email', type: 'varchar', isUnique: true },
          { name: 'password_hash', type: 'varchar', isNullable: true },
          { name: 'status', type: 'varchar', default: "'active'" },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'oauth_accounts',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'user_id', type: 'uuid' },
          { name: 'provider', type: 'varchar' },
          { name: 'provider_id', type: 'varchar' },
          { name: 'email', type: 'varchar', isNullable: true },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'oauth_accounts',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedTableName: 'user_accounts',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'sessions',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'user_id', type: 'uuid' },
          { name: 'refresh_token_hash', type: 'varchar' },
          { name: 'device_info', type: 'jsonb', isNullable: true },
          { name: 'ip_info', type: 'jsonb', isNullable: true },
          { name: 'expires_at', type: 'timestamp' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'last_activity_at', type: 'timestamp', isNullable: true },
          { name: 'is_revoked', type: 'boolean', default: false },
          { name: 'revoked_reason', type: 'varchar', isNullable: true },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'sessions',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedTableName: 'user_accounts',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createIndex(
      'oauth_accounts',
      { columnNames: ['provider', 'provider_id'], isUnique: true },
    );

    await queryRunner.createIndex(
      'sessions',
      { columnNames: ['user_id'] },
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('sessions', true);
    await queryRunner.dropTable('oauth_accounts', true);
    await queryRunner.dropTable('user_accounts', true);
  }
}
