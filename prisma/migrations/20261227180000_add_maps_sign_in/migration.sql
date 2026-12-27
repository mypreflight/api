-- AlterEnum
ALTER TYPE "session_client" ADD VALUE 'maps';

-- CreateTable
CREATE TABLE "maps_authorization" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "codeChallenge" VARCHAR(43) NOT NULL,
    "userId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "maps_authorization_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "maps_authorization_code_key" ON "maps_authorization"("code");

-- AddForeignKey
ALTER TABLE "maps_authorization" ADD CONSTRAINT "maps_authorization_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
