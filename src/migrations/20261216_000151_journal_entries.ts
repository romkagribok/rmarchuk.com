import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_journal_entries_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__journal_entries_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "journal_entries" (
    "id" serial PRIMARY KEY NOT NULL,
    "title" varchar,
    "slug" varchar,
    "published_at" timestamp(3) with time zone,
    "body" jsonb,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "_status" "enum_journal_entries_status" DEFAULT 'draft'
  );

  CREATE TABLE "_journal_entries_v" (
    "id" serial PRIMARY KEY NOT NULL,
    "parent_id" integer,
    "version_title" varchar,
    "version_slug" varchar,
    "version_published_at" timestamp(3) with time zone,
    "version_body" jsonb,
    "version_updated_at" timestamp(3) with time zone,
    "version_created_at" timestamp(3) with time zone,
    "version__status" "enum__journal_entries_v_version_status" DEFAULT 'draft',
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "latest" boolean
  );

  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "journal_entries_id" integer;
  ALTER TABLE "_journal_entries_v" ADD CONSTRAINT "_journal_entries_v_parent_id_journal_entries_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."journal_entries"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "journal_entries_slug_idx" ON "journal_entries" USING btree ("slug");
  CREATE INDEX "journal_entries_updated_at_idx" ON "journal_entries" USING btree ("updated_at");
  CREATE INDEX "journal_entries_created_at_idx" ON "journal_entries" USING btree ("created_at");
  CREATE INDEX "journal_entries__status_idx" ON "journal_entries" USING btree ("_status");
  CREATE INDEX "_journal_entries_v_parent_idx" ON "_journal_entries_v" USING btree ("parent_id");
  CREATE INDEX "_journal_entries_v_version_version_slug_idx" ON "_journal_entries_v" USING btree ("version_slug");
  CREATE INDEX "_journal_entries_v_version_version_updated_at_idx" ON "_journal_entries_v" USING btree ("version_updated_at");
  CREATE INDEX "_journal_entries_v_version_version_created_at_idx" ON "_journal_entries_v" USING btree ("version_created_at");
  CREATE INDEX "_journal_entries_v_version_version__status_idx" ON "_journal_entries_v" USING btree ("version__status");
  CREATE INDEX "_journal_entries_v_created_at_idx" ON "_journal_entries_v" USING btree ("created_at");
  CREATE INDEX "_journal_entries_v_updated_at_idx" ON "_journal_entries_v" USING btree ("updated_at");
  CREATE INDEX "_journal_entries_v_latest_idx" ON "_journal_entries_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_journal_entries_fk" FOREIGN KEY ("journal_entries_id") REFERENCES "public"."journal_entries"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_journal_entries_id_idx" ON "payload_locked_documents_rels" USING btree ("journal_entries_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_journal_entries_fk";
  ALTER TABLE "journal_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_journal_entries_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "journal_entries" CASCADE;
  DROP TABLE "_journal_entries_v" CASCADE;
  DROP INDEX "payload_locked_documents_rels_journal_entries_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "journal_entries_id";
  DROP TYPE "public"."enum_journal_entries_status";
  DROP TYPE "public"."enum__journal_entries_v_version_status";`)
}
