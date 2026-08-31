import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCategoryImageUrl1750000000001 implements MigrationInterface {
  name = 'AddCategoryImageUrl1750000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "image_url" character varying(500)`,
    );

    await queryRunner.query(
      `UPDATE "categories"
       SET "image_url" = CASE
         WHEN lower(name) = 'conciertos' THEN 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80'
         WHEN lower(name) = 'talleres' THEN 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80'
         WHEN lower(name) = 'deportes' THEN 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=80'
         WHEN lower(name) = 'teatro y artes' THEN 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80'
         WHEN lower(name) = 'tecnología' THEN 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80'
         WHEN lower(name) = 'gastronomía' THEN 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80'
         ELSE 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80'
       END
       WHERE "image_url" IS NULL OR "image_url" = ''`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "categories" DROP COLUMN IF EXISTS "image_url"`);
  }
}
