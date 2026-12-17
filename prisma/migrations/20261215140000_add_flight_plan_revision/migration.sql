-- CreateEnum
CREATE TYPE "FlightPlanRevisionStatus" AS ENUM ('imported', 'pending', 'accepted', 'rejected', 'superseded', 'expired');

-- AlterTable
ALTER TABLE "flight_loadsheet" ADD COLUMN     "flightPlanRevisionId" UUID;

-- CreateTable
CREATE TABLE "flight_plan_revision" (
    "id" UUID NOT NULL,
    "flightId" UUID NOT NULL,
    "simbriefRequestId" INTEGER NOT NULL,
    "release" INTEGER,
    "generatedAt" TIMESTAMP(3),
    "status" "FlightPlanRevisionStatus" NOT NULL,
    "facts" JSONB NOT NULL,
    "plan" JSONB,
    "routeMapData" JSONB,
    "foundAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decidedAt" TIMESTAMP(3),
    "decidedById" UUID,
    "decidedByScope" "FlightEventScope",

    CONSTRAINT "flight_plan_revision_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "flight_plan_revision_flightId_foundAt_idx" ON "flight_plan_revision"("flightId", "foundAt");

-- CreateIndex
CREATE UNIQUE INDEX "flight_plan_revision_flightId_simbriefRequestId_key" ON "flight_plan_revision"("flightId", "simbriefRequestId");

-- CreateIndex
CREATE UNIQUE INDEX "flight_plan_revision_pending_key" ON "flight_plan_revision"("flightId") WHERE ("status" = 'pending');

-- AddForeignKey
ALTER TABLE "flight_loadsheet" ADD CONSTRAINT "flight_loadsheet_flightPlanRevisionId_fkey" FOREIGN KEY ("flightPlanRevisionId") REFERENCES "flight_plan_revision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flight_plan_revision" ADD CONSTRAINT "flight_plan_revision_flightId_fkey" FOREIGN KEY ("flightId") REFERENCES "flight"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flight_plan_revision" ADD CONSTRAINT "flight_plan_revision_decidedById_fkey" FOREIGN KEY ("decidedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
