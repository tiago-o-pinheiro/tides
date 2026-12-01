-- AlterTable
ALTER TABLE "InsightItem" ADD COLUMN     "civilDayKey" TEXT,
ADD COLUMN     "templateId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "InsightItem_userId_locale_civilDayKey_templateId_key" ON "InsightItem"("userId", "locale", "civilDayKey", "templateId");
