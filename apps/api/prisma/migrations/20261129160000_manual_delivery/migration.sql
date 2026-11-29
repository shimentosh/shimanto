-- AlterEnum
ALTER TYPE "DeliveryType" ADD VALUE 'MANUAL';

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "deliverManual" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "manualNote" TEXT;
