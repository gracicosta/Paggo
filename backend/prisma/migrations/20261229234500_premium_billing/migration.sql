-- AlterTable
ALTER TABLE "users"
  ADD COLUMN "mp_preapproval_id" TEXT,
  ADD COLUMN "premium_renews_at" TIMESTAMP(3),
  ADD COLUMN "premium_auto_renew" BOOLEAN NOT NULL DEFAULT false;
