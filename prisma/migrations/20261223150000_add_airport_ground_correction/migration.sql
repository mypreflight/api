-- CreateEnum
CREATE TYPE "GroundSection" AS ENUM ('taxiways', 'holdingPoints', 'standLines', 'aprons', 'buildings', 'jetBridges', 'controlTowers', 'approachLights', 'papis', 'windsocks', 'stopways', 'navaids', 'construction');

-- CreateTable
CREATE TABLE "airport_ground_correction" (
    "id" UUID NOT NULL,
    "airportId" UUID NOT NULL,
    "section" "GroundSection" NOT NULL,
    "elementId" VARCHAR(32) NOT NULL,
    "lines" JSONB NOT NULL,
    "importedLines" JSONB NOT NULL,
    "correctedAt" TIMESTAMP(3) NOT NULL,
    "correctedById" UUID,

    CONSTRAINT "airport_ground_correction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "airport_ground_correction_airportId_section_elementId_key" ON "airport_ground_correction"("airportId", "section", "elementId");

-- AddForeignKey
ALTER TABLE "airport_ground_correction" ADD CONSTRAINT "airport_ground_correction_airportId_fkey" FOREIGN KEY ("airportId") REFERENCES "airport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "airport_ground_correction" ADD CONSTRAINT "airport_ground_correction_correctedById_fkey" FOREIGN KEY ("correctedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
