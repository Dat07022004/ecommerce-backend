import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUser1796177907962 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "public"."user_role_enum" AS ENUM('admin', 'customer', 'unregistered')
    `);
    await queryRunner.query(`
      CREATE TABLE "user" (
        "id" uuid NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "name" text NOT NULL,
        "email" text NOT NULL,
        "email_verified" boolean NOT NULL DEFAULT false,
        "image" text,
        "role" "public"."user_role_enum" NOT NULL DEFAULT 'customer',
        "phone" text,
        "birth_date" text,
        "gender" text,
        "deleted_at" TIMESTAMP WITH TIME ZONE,
        CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email"),
        CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id")
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "user"');
    await queryRunner.query('DROP TYPE "public"."user_role_enum"');
  }
}
