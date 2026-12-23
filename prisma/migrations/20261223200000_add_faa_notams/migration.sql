-- CreateEnum
CREATE TYPE "NotamSource" AS ENUM ('simbrief', 'faa');

-- CreateEnum
CREATE TYPE "NotamClassification" AS ENUM ('international', 'domestic', 'fdc');

-- CreateEnum
CREATE TYPE "NotamFeedStep" AS ENUM ('changes', 'international', 'domestic', 'fdc');

-- AlterTable
ALTER TABLE "airport" ADD COLUMN     "notamsAttemptedAt" TIMESTAMP(3),
ADD COLUMN     "notamsLoadedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "airport_notam" ADD COLUMN     "classification" "NotamClassification",
ADD COLUMN     "isEndEstimated" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "schedule" TEXT,
ADD COLUMN     "source" "NotamSource" NOT NULL DEFAULT 'simbrief';

-- CreateTable
CREATE TABLE "notam_feed_progress" (
    "step" "NotamFeedStep" NOT NULL,
    "attemptedAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),
    "readUpTo" TIMESTAMP(3),
    "missedAt" TIMESTAMP(3),

    CONSTRAINT "notam_feed_progress_pkey" PRIMARY KEY ("step")
);
