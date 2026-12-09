-- CreateEnum
CREATE TYPE "FlightCancellationReason" AS ENUM ('simulator_crashed', 'wrong_plan_imported', 'plan_needs_changes', 'change_of_plans', 'weather', 'aircraft_problem', 'mypreflight_problem', 'trying_out', 'other', 'not_boarded_within_24_hours', 'left_unfinished');

-- CreateEnum
CREATE TYPE "FlightCanceller" AS ENUM ('pilot', 'operations', 'system');

-- CreateTable
CREATE TABLE "flight_cancellation" (
    "id" UUID NOT NULL,
    "flightId" UUID NOT NULL,
    "reason" "FlightCancellationReason" NOT NULL,
    "note" TEXT,
    "statusAtCancellation" TEXT NOT NULL,
    "cancelledBy" "FlightCanceller" NOT NULL,
    "cancellerId" UUID,
    "cancelledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "replacementFlightId" UUID,

    CONSTRAINT "flight_cancellation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "flight_cancellation_flightId_key" ON "flight_cancellation"("flightId");

-- CreateIndex
CREATE UNIQUE INDEX "flight_cancellation_replacementFlightId_key" ON "flight_cancellation"("replacementFlightId");

-- AddForeignKey
ALTER TABLE "flight_cancellation" ADD CONSTRAINT "flight_cancellation_flightId_fkey" FOREIGN KEY ("flightId") REFERENCES "flight"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flight_cancellation" ADD CONSTRAINT "flight_cancellation_cancellerId_fkey" FOREIGN KEY ("cancellerId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flight_cancellation" ADD CONSTRAINT "flight_cancellation_replacementFlightId_fkey" FOREIGN KEY ("replacementFlightId") REFERENCES "flight"("id") ON DELETE SET NULL ON UPDATE CASCADE;
