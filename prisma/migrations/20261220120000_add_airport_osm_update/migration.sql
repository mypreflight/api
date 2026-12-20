-- CreateEnum
CREATE TYPE "OsmUpdateFailure" AS ENUM ('aerodrome_not_found', 'too_large', 'unavailable');

-- AlterTable
ALTER TABLE "airport" ADD COLUMN     "awaitsOsmUpdate" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "osmUpdateAttemptedAt" TIMESTAMP(3),
ADD COLUMN     "osmUpdateAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "osmUpdateFailure" "OsmUpdateFailure";
