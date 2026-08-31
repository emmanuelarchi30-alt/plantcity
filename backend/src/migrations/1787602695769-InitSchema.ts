import { MigrationInterface, QueryRunner } from 'typeorm';
import * as bcrypt from 'bcrypt';

const LEADER_EMAIL = 'emmanuel@gmail.com';
const LEADER_PASSWORD = 'Emmanuel123!';
const LEADER_NAME = 'Emmanuel';
const DEMO_EMAIL = 'admin@example.com';
const DEMO_PASSWORD = 'admin123!';
const DEMO_NAME = 'Usuario de prueba';

export class InitSchema1787602695769 implements MigrationInterface {
  name = 'InitSchema1787602695769';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await queryRunner.query(
      `CREATE TYPE "public"."users_role_enum" AS ENUM('admin', 'user')`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(100) NOT NULL, "email" character varying(150) NOT NULL, "password" character varying(255) NOT NULL, "role" "public"."users_role_enum" NOT NULL DEFAULT 'user', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_users_email" UNIQUE ("email"), CONSTRAINT "PK_users" PRIMARY KEY ("id"))`,
    );

    await queryRunner.query(
      `CREATE TABLE "categories" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(100) NOT NULL, "description" character varying(255), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_categories_name" UNIQUE ("name"), CONSTRAINT "PK_categories" PRIMARY KEY ("id"))`,
    );

    await queryRunner.query(
      `CREATE TABLE "events" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(150) NOT NULL, "description" text, "date" TIMESTAMP NOT NULL, "location" character varying(200) NOT NULL, "price" numeric(10,2) NOT NULL, "capacity" integer NOT NULL DEFAULT '0', "category_id" uuid NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_events_name" UNIQUE ("name"), CONSTRAINT "PK_events" PRIMARY KEY ("id"))`,
    );

    await queryRunner.query(
      `CREATE TABLE "event_images" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "url" character varying(500) NOT NULL, "order" integer NOT NULL DEFAULT '0', "event_id" uuid NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_event_images" PRIMARY KEY ("id"))`,
    );

    await queryRunner.query(
      `CREATE TABLE "favorites" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "event_id" uuid NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_favorites_user_event" UNIQUE ("user_id", "event_id"), CONSTRAINT "PK_favorites" PRIMARY KEY ("id"))`,
    );

    await queryRunner.query(
      `ALTER TABLE "events" ADD CONSTRAINT "FK_events_category" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_images" ADD CONSTRAINT "FK_event_images_event" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "favorites" ADD CONSTRAINT "FK_favorites_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "favorites" ADD CONSTRAINT "FK_favorites_event" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    const leaderPassword = await bcrypt.hash(LEADER_PASSWORD, 10);
    const demoPassword = await bcrypt.hash(DEMO_PASSWORD, 10);

    await queryRunner.query(
      `INSERT INTO "users" ("name", "email", "password", "role") VALUES ($1, $2, $3, 'admin')`,
      [LEADER_NAME, LEADER_EMAIL, leaderPassword],
    );

    await queryRunner.query(
      `INSERT INTO "users" ("name", "email", "password", "role") VALUES ($1, $2, $3, 'user')`,
      [DEMO_NAME, DEMO_EMAIL, demoPassword],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "favorites" DROP CONSTRAINT "FK_favorites_event"`,
    );
    await queryRunner.query(
      `ALTER TABLE "favorites" DROP CONSTRAINT "FK_favorites_user"`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_images" DROP CONSTRAINT "FK_event_images_event"`,
    );
    await queryRunner.query(
      `ALTER TABLE "events" DROP CONSTRAINT "FK_events_category"`,
    );
    await queryRunner.query(`DROP TABLE "favorites"`);
    await queryRunner.query(`DROP TABLE "event_images"`);
    await queryRunner.query(`DROP TABLE "events"`);
    await queryRunner.query(`DROP TABLE "categories"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
  }
}
