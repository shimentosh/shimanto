-- AlterTable
ALTER TABLE "ProductReview" ADD COLUMN     "source" TEXT,
ALTER COLUMN "customerId" DROP NOT NULL;

