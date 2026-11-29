-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "paymentMethods" TEXT[] DEFAULT ARRAY[]::TEXT[];
