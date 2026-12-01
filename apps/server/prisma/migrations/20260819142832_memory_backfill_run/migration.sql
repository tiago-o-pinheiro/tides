-- CreateTable
CREATE TABLE "MemoryBackfillRun" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "trigger" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "claimedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "entriesSeen" INTEGER NOT NULL DEFAULT 0,
    "factsWritten" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "MemoryBackfillRun_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MemoryBackfillRun_completedAt_startedAt_idx" ON "MemoryBackfillRun"("completedAt", "startedAt");

-- CreateIndex
CREATE UNIQUE INDEX "MemoryBackfillRun_userId_trigger_key" ON "MemoryBackfillRun"("userId", "trigger");

-- AddForeignKey
ALTER TABLE "MemoryBackfillRun" ADD CONSTRAINT "MemoryBackfillRun_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
