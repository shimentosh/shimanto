-- License keys from the license server (Vibemonk's partner API), issued once an order is paid.

-- AlterEnum
ALTER TYPE "DeliveryType" ADD VALUE 'LICENSE';

-- AlterTable
ALTER TABLE "Product" ADD COLUMN "deliverLicense" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "licenseProduct" TEXT,
ADD COLUMN "licenseUpdateMonths" INTEGER;

-- AlterTable
ALTER TABLE "Delivery" ADD COLUMN "licenseRef" TEXT,
ADD COLUMN "licenseKeySealed" TEXT,
ADD COLUMN "licenseLast4" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Delivery_licenseRef_key" ON "Delivery"("licenseRef");
