-- AlterTable
ALTER TABLE "User" ADD COLUMN     "dreamJournalEnabled" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "DreamEntry" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "localDayKey" TEXT NOT NULL,
    "capturedAt" TIMESTAMP(3) NOT NULL,
    "moodSlot" INTEGER NOT NULL,
    "descriptor" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DreamEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DreamEntry_userId_localDayKey_key" ON "DreamEntry"("userId", "localDayKey");

-- AddForeignKey
ALTER TABLE "DreamEntry" ADD CONSTRAINT "DreamEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

