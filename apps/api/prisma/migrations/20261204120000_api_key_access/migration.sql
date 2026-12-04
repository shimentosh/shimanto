-- CreateEnum
CREATE TYPE "ApiKeyAccess" AS ENUM ('FULL', 'SUPPORT', 'READ');

-- AlterTable: existing keys keep doing everything they did.
ALTER TABLE "ApiKey" ADD COLUMN "access" "ApiKeyAccess" NOT NULL DEFAULT 'FULL';
