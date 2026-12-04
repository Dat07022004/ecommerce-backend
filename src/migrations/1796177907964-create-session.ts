import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSession1796177907964 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "session" (
        "id" uuid NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "user_id" uuid NOT NULL,
        "token" text NOT NULL,
        "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL,
        "ip_address" text,
        "user_agent" text,
        CONSTRAINT "UQ_232f8e85d7633bd6ddfad421696" UNIQUE ("token"),
        CONSTRAINT "PK_f55da76ac1c3ac420f444d2ff11" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_30e98e8746699fb9af235410af" ON "session" ("user_id")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_2223e981900a413ce4ce6386f9" ON "session" ("expires_at")
    `);
    await queryRunner.query(`
      ALTER TABLE "session"
        ADD CONSTRAINT "FK_30e98e8746699fb9af235410aff"
          FOREIGN KEY ("user_id")
          REFERENCES "user"("id")
          ON DELETE CASCADE ON UPDATE NO ACTION
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "session"');
  }
}
