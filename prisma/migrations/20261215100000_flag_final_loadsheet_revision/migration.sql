-- AlterTable
ALTER TABLE "flight_loadsheet" ADD COLUMN "finalisedAt" TIMESTAMP(3);

-- Number final loadsheets after their flight's preliminary revisions
UPDATE "flight_loadsheet" AS "final"
SET "revision" = "numbered"."revision",
    "finalisedAt" = "final"."issuedAt"
FROM (
  SELECT "candidate"."id",
         COALESCE((
           SELECT MAX("preliminary"."revision")
           FROM "flight_loadsheet" AS "preliminary"
           WHERE "preliminary"."flightId" = "candidate"."flightId"
             AND "preliminary"."kind" = 'preliminary'
         ), 0) + ROW_NUMBER() OVER (
           PARTITION BY "candidate"."flightId"
           ORDER BY "candidate"."issuedAt", "candidate"."id"
         ) AS "revision"
  FROM "flight_loadsheet" AS "candidate"
  WHERE "candidate"."kind" = 'final'
) AS "numbered"
WHERE "final"."id" = "numbered"."id";

-- DropIndex
DROP INDEX "flight_loadsheet_flightId_kind_revision_key";

-- AlterTable
ALTER TABLE "flight_loadsheet" DROP COLUMN "kind";

-- DropEnum
DROP TYPE "LoadsheetKind";

-- CreateIndex
CREATE UNIQUE INDEX "flight_loadsheet_flightId_revision_key" ON "flight_loadsheet"("flightId", "revision");

-- CreateIndex
CREATE UNIQUE INDEX "flight_loadsheet_final_key" ON "flight_loadsheet"("flightId") WHERE ("finalisedAt" IS NOT NULL);
