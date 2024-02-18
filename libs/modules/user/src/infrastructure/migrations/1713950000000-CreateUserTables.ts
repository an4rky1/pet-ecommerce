import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class CreateUserTables1713950000000 implements MigrationInterface {
  name = 'CreateUserTables1713950000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'email', type: 'varchar', isUnique: true },
          { name: 'is_active', type: 'boolean', default: true },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'profiles',
        columns: [
          { name: 'user_id', type: 'uuid', isPrimary: true },
          { name: 'display_name', type: 'varchar' },
          { name: 'avatar_url', type: 'varchar', isNullable: true },
          { name: 'bio', type: 'text', default: "''" },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'profiles',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'user_settings',
        columns: [
          { name: 'user_id', type: 'uuid', isPrimary: true },
          { name: 'theme', type: 'varchar', default: "'light'" },
          { name: 'language', type: 'varchar', default: "'en'" },
          { name: 'notifications_enabled', type: 'boolean', default: true },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'user_settings',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createIndex('users', { columnNames: ['email'], isUnique: true });
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('user_settings', true);
    await queryRunner.dropTable('profiles', true);
    await queryRunner.dropTable('users', true);
  }
}
