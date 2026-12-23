-- CreateEnum
CREATE TYPE "AirportDataChangeKind" AS ENUM ('created', 'created_from_skylink', 'edited', 'crew_proposal', 'gsx_proposal', 'osm_review', 'osm_import', 'ground_detail_import');

-- AlterTable
ALTER TABLE "airport" ADD COLUMN "lastDataUpdate" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "airport_data_change" (
    "id" UUID NOT NULL,
    "airportId" UUID NOT NULL,
    "kind" "AirportDataChangeKind" NOT NULL,
    "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "changedById" UUID,
    "readerVersion" VARCHAR(32),
    "failure" "OsmUpdateFailure",
    "records" JSONB NOT NULL,

    CONSTRAINT "airport_data_change_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "airport_data_change_airportId_changedAt_idx" ON "airport_data_change"("airportId", "changedAt" DESC);

-- AddForeignKey
ALTER TABLE "airport_data_change" ADD CONSTRAINT "airport_data_change_airportId_fkey" FOREIGN KEY ("airportId") REFERENCES "airport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "airport_data_change" ADD CONSTRAINT "airport_data_change_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
