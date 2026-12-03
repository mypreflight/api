-- CreateEnum
CREATE TYPE "GroundHandlingService" AS ENUM ('boarding', 'deboarding');

-- CreateEnum
CREATE TYPE "GroundHandlingState" AS ENUM ('requested', 'performing', 'completed', 'bypassed');

-- CreateTable
CREATE TABLE "flight_ground_handling" (
    "id" UUID NOT NULL,
    "flightId" UUID NOT NULL,
    "service" "GroundHandlingService" NOT NULL,
    "state" "GroundHandlingState" NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "lastSeenAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),
    "passengers" JSONB,
    "bagsPercent" INTEGER,
    "holds" JSONB NOT NULL DEFAULT '[]',

    CONSTRAINT "flight_ground_handling_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "flight_ground_handling_flightId_service_key" ON "flight_ground_handling"("flightId", "service");

-- AddForeignKey
ALTER TABLE "flight_ground_handling" ADD CONSTRAINT "flight_ground_handling_flightId_fkey" FOREIGN KEY ("flightId") REFERENCES "flight"("id") ON DELETE CASCADE ON UPDATE CASCADE;

