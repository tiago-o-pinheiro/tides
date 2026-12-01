-- CreateTable
CREATE TABLE "UserMemoryFact" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "moodEntryId" TEXT NOT NULL,
    "keywords" JSONB NOT NULL,
    "moodSignal" TEXT,
    "themes" JSONB NOT NULL,
    "openThread" JSONB,
    "lens" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserMemoryFact_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserMemoryFact_moodEntryId_key" ON "UserMemoryFact"("moodEntryId");

-- CreateIndex
CREATE INDEX "UserMemoryFact_userId_createdAt_idx" ON "UserMemoryFact"("userId", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "UserMemoryFact" ADD CONSTRAINT "UserMemoryFact_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMemoryFact" ADD CONSTRAINT "UserMemoryFact_moodEntryId_fkey" FOREIGN KEY ("moodEntryId") REFERENCES "MoodEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
