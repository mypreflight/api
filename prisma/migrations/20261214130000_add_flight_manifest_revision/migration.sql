-- AlterTable
ALTER TABLE "flight" ADD COLUMN     "manifestRevision" INTEGER NOT NULL DEFAULT 0;

UPDATE "flight" SET "manifestRevision" = 1 WHERE "cabinLayout" IS NOT NULL;
