-- AlterTable
ALTER TABLE "MoodEntry" ADD COLUMN     "astroSnapshot" JSONB;

-- CreateTable
CREATE TABLE "InsightItem" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "moodEntryId" TEXT,
    "cadence" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "contextJson" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InsightItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "InsightItem_userId_createdAt_idx" ON "InsightItem"("userId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "InsightItem_userId_cadence_createdAt_idx" ON "InsightItem"("userId", "cadence", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "InsightItem_moodEntryId_idx" ON "InsightItem"("moodEntryId");

-- AddForeignKey
ALTER TABLE "InsightItem" ADD CONSTRAINT "InsightItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InsightItem" ADD CONSTRAINT "InsightItem_moodEntryId_fkey" FOREIGN KEY ("moodEntryId") REFERENCES "MoodEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
