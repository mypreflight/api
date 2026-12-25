-- CreateEnum
CREATE TYPE "AerodromeType" AS ENUM ('international_hub', 'commercial', 'local', 'business');

-- AlterTable
ALTER TABLE "airport" ADD COLUMN     "aerodromeType" "AerodromeType",
ADD COLUMN     "annualPassengers" INTEGER,
ADD COLUMN     "annualPassengersSource" TEXT,
ADD COLUMN     "annualPassengersYear" INTEGER;
