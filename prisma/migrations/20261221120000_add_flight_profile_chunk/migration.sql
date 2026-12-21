-- CreateTable
CREATE TABLE "flight_profile_chunk" (
    "id" UUID NOT NULL,
    "flightId" UUID NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "transponderVersion" VARCHAR(32) NOT NULL,
    "simulator" VARCHAR(64) NOT NULL,
    "sampleCount" INTEGER NOT NULL,
    "samples" JSONB NOT NULL,
    "touchdowns" JSONB NOT NULL DEFAULT '[]',

    CONSTRAINT "flight_profile_chunk_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "flight_profile_chunk_flightId_startedAt_key" ON "flight_profile_chunk"("flightId", "startedAt");

-- AddForeignKey
ALTER TABLE "flight_profile_chunk" ADD CONSTRAINT "flight_profile_chunk_flightId_fkey" FOREIGN KEY ("flightId") REFERENCES "flight"("id") ON DELETE CASCADE ON UPDATE CASCADE;
