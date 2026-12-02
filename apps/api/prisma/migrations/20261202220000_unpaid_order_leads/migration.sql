-- People who ordered and never paid are kept as leads (saved once per order by the payment sweep).
ALTER TYPE "LeadIntent" ADD VALUE 'UNPAID_ORDER';

-- AlterTable
ALTER TABLE "Order" ADD COLUMN "leadSavedAt" TIMESTAMP(3);
