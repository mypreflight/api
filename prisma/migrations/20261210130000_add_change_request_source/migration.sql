-- CreateEnum
CREATE TYPE "change_request_source" AS ENUM ('crew', 'gsx');

-- AlterTable
ALTER TABLE "change_request" ADD COLUMN     "source" "change_request_source" NOT NULL DEFAULT 'crew',
ALTER COLUMN "requestedById" DROP NOT NULL;
