-- CreateEnum
CREATE TYPE "FuelImpactKind" AS ENUM ('level_minus_6000', 'level_minus_4000', 'level_minus_2000', 'level_plus_2000', 'level_plus_4000', 'level_plus_6000', 'cost_index_higher', 'cost_index_lower', 'zero_fuel_weight_plus_1000', 'zero_fuel_weight_minus_1000');

-- AlterTable
ALTER TABLE "flight_etops_point" ADD COLUMN     "diversionAltitude" INTEGER,
ADD COLUMN     "diversionSeconds" INTEGER,
ADD COLUMN     "fuelCritical" INTEGER,
ADD COLUMN     "fuelDiversionBurn" INTEGER,
ADD COLUMN     "fuelEstimatedOnBoard" INTEGER,
ADD COLUMN     "fuelMinimumOnBoard" INTEGER;

-- CreateTable
CREATE TABLE "flight_fuel_plan" (
    "flightId" UUID NOT NULL,
    "costIndex" INTEGER,
    "initialAltitude" INTEGER,
    "stepClimbs" JSONB NOT NULL DEFAULT '[]',
    "averageWindComponent" INTEGER,
    "routeDistanceNm" INTEGER,
    "airDistanceNm" INTEGER,

    CONSTRAINT "flight_fuel_plan_pkey" PRIMARY KEY ("flightId")
);

-- CreateTable
CREATE TABLE "flight_alternate_leg" (
    "id" UUID NOT NULL,
    "flightId" UUID NOT NULL,
    "airportId" UUID NOT NULL,
    "ordinal" INTEGER NOT NULL,
    "distanceNm" INTEGER,
    "airDistanceNm" INTEGER,
    "cruiseAltitude" INTEGER,
    "timeSeconds" INTEGER,
    "burnKg" INTEGER,
    "averageWindComponent" INTEGER,

    CONSTRAINT "flight_alternate_leg_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flight_fuel_impact" (
    "id" UUID NOT NULL,
    "flightId" UUID NOT NULL,
    "kind" "FuelImpactKind" NOT NULL,
    "timeSeconds" INTEGER,
    "timeDifferenceSeconds" INTEGER,
    "tripBurnKg" INTEGER,
    "burnDifferenceKg" INTEGER,
    "rampFuelKg" INTEGER,
    "initialAltitude" INTEGER,
    "costIndex" INTEGER,

    CONSTRAINT "flight_fuel_impact_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "flight_alternate_leg_flightId_ordinal_key" ON "flight_alternate_leg"("flightId", "ordinal");

-- CreateIndex
CREATE UNIQUE INDEX "flight_fuel_impact_flightId_kind_key" ON "flight_fuel_impact"("flightId", "kind");

-- AddForeignKey
ALTER TABLE "flight_fuel_plan" ADD CONSTRAINT "flight_fuel_plan_flightId_fkey" FOREIGN KEY ("flightId") REFERENCES "flight"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flight_alternate_leg" ADD CONSTRAINT "flight_alternate_leg_flightId_fkey" FOREIGN KEY ("flightId") REFERENCES "flight_fuel_plan"("flightId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flight_alternate_leg" ADD CONSTRAINT "flight_alternate_leg_airportId_fkey" FOREIGN KEY ("airportId") REFERENCES "airport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flight_fuel_impact" ADD CONSTRAINT "flight_fuel_impact_flightId_fkey" FOREIGN KEY ("flightId") REFERENCES "flight_fuel_plan"("flightId") ON DELETE CASCADE ON UPDATE CASCADE;
