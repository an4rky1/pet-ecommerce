import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsersTable1713950000000 implements MigrationInterface {
  name = 'CreateUsersTable1713950000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "email" character varying NOT NULL,
        "name" character varying NOT NULL,
        "avatar" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_users_email" UNIQUE ("email"),
        CONSTRAINT "PK_users_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "profiles" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "bio" text NOT NULL DEFAULT '',
        "website" character varying NOT NULL DEFAULT '',
        "location" character varying NOT NULL DEFAULT '',
        "avatar" character varying,
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_profiles_userId" UNIQUE ("userId"),
        CONSTRAINT "PK_profiles_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "user_settings" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "emailNotifications" boolean NOT NULL DEFAULT true,
        "twoFactorEnabled" boolean NOT NULL DEFAULT false,
        "language" character varying NOT NULL DEFAULT 'en',
        "timezone" character varying NOT NULL DEFAULT 'UTC',
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_user_settings_userId" UNIQUE ("userId"),
        CONSTRAINT "PK_user_settings_id" PRIMARY KEY ("id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "user_settings"');
    await queryRunner.query('DROP TABLE "profiles"');
    await queryRunner.query('DROP TABLE "users"');
  }
}
