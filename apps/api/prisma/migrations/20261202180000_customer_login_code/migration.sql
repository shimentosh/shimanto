-- Sign in with a 6-digit code emailed to the customer.
ALTER TYPE "CustomerTokenPurpose" ADD VALUE 'LOGIN_CODE';

-- AlterTable
ALTER TABLE "CustomerToken" ADD COLUMN "attempts" INTEGER NOT NULL DEFAULT 0;
