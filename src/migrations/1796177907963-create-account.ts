import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAccount1796177907963 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "account" (
        "id" uuid NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "user_id" uuid NOT NULL,
        "account_id" text NOT NULL,
        "provider" text NOT NULL,
        "access_token" text,
        "refresh_token" text,
        "access_token_expires_at" TIMESTAMP WITH TIME ZONE,
        "refresh_token_expires_at" TIMESTAMP WITH TIME ZONE,
        "scope" text,
        "id_token" text,
        "password" text,
        CONSTRAINT "PK_54115ee388cdb6d86bb4bf5b2ea" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_2b1e52eedbdb0ae2ff033e47aa" ON "account" ("provider", "account_id")
    `);
    await queryRunner.query(`
      ALTER TABLE "account"
        ADD CONSTRAINT "FK_efef1e5fdbe318a379c06678c51"
          FOREIGN KEY ("user_id")
          REFERENCES "user"("id")
          ON DELETE CASCADE ON UPDATE NO ACTION
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "account"');
  }
}
