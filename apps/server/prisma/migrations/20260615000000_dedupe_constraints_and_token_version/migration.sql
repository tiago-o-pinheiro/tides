-- AlterTable
ALTER TABLE "User" ADD COLUMN     "tokenVersion" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "MoodEntry" ADD COLUMN     "localDayKey" TEXT;

-- AlterTable
ALTER TABLE "InsightItem" ADD COLUMN     "weeklyWindowKey" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "MoodEntry_userId_localDayKey_key" ON "MoodEntry"("userId", "localDayKey");

-- CreateIndex
CREATE UNIQUE INDEX "InsightItem_userId_cadence_weeklyWindowKey_key" ON "InsightItem"("userId", "cadence", "weeklyWindowKey");
