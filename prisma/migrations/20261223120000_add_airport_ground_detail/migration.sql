-- CreateTable
CREATE TABLE "airport_ground_detail" (
    "airportId" UUID NOT NULL,
    "pulledAt" TIMESTAMP(3) NOT NULL,
    "detail" BYTEA NOT NULL,

    CONSTRAINT "airport_ground_detail_pkey" PRIMARY KEY ("airportId")
);

-- AddForeignKey
ALTER TABLE "airport_ground_detail" ADD CONSTRAINT "airport_ground_detail_airportId_fkey" FOREIGN KEY ("airportId") REFERENCES "airport"("id") ON DELETE CASCADE ON UPDATE CASCADE;
