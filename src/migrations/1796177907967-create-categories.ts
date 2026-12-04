import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCategories1796177907967 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "categories" (
        "id" uuid NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "description" text,
        "image_key" text,
        "slug" character varying(100) NOT NULL,
        "parent_id" uuid,
        "is_active" boolean NOT NULL DEFAULT true,
        "display_order" integer NOT NULL DEFAULT '0',
        "deleted_at" TIMESTAMP WITH TIME ZONE,
        CONSTRAINT "UQ_420d9f679d41281f282f5bc7d09" UNIQUE ("slug"),
        CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_88cea2dc9c31951d06437879b4" ON "categories" ("parent_id")
    `);
    await queryRunner.query(`
      ALTER TABLE "categories"
        ADD CONSTRAINT "FK_88cea2dc9c31951d06437879b40"
          FOREIGN KEY ("parent_id")
          REFERENCES "categories"("id")
          ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "categories"');
  }
}
