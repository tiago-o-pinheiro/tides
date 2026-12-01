-- AlterTable
ALTER TABLE "UserMemoryFact" ADD COLUMN     "extractionVersion" TEXT;

-- CreateTable
CREATE TABLE "UserLabel" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "display" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserLabel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LabelMention" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "labelId" TEXT NOT NULL,
    "moodEntryId" TEXT NOT NULL,
    "mention" TEXT NOT NULL,
    "span" TEXT NOT NULL,
    "capturedAt" TIMESTAMP(3) NOT NULL,
    "removedAt" TIMESTAMP(3),
    "staleAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LabelMention_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ThreadChoice" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "moodEntryId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "chosenAt" TIMESTAMP(3),
    "declinedAt" TIMESTAMP(3),
    "droppedAt" TIMESTAMP(3),
    "resumedAt" TIMESTAMP(3),
    "resumedInEntryId" TEXT,
    "activeFor" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ThreadChoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EntryReply" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "moodEntryId" TEXT NOT NULL,
    "turn" INTEGER NOT NULL,
    "clientTurnId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "answer" TEXT,
    "answerSource" TEXT,
    "safetyFlag" BOOLEAN NOT NULL DEFAULT false,
    "locale" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "answeredAt" TIMESTAMP(3),

    CONSTRAINT "EntryReply_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserLabel_userId_kind_lastSeenAt_idx" ON "UserLabel"("userId", "kind", "lastSeenAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "UserLabel_userId_kind_key_key" ON "UserLabel"("userId", "kind", "key");

-- CreateIndex
CREATE INDEX "LabelMention_labelId_capturedAt_id_idx" ON "LabelMention"("labelId", "capturedAt" DESC, "id");

-- CreateIndex
CREATE UNIQUE INDEX "LabelMention_moodEntryId_labelId_key" ON "LabelMention"("moodEntryId", "labelId");

-- CreateIndex
CREATE UNIQUE INDEX "ThreadChoice_moodEntryId_key" ON "ThreadChoice"("moodEntryId");

-- CreateIndex
CREATE UNIQUE INDEX "ThreadChoice_activeFor_key" ON "ThreadChoice"("activeFor");

-- CreateIndex
CREATE INDEX "ThreadChoice_userId_chosenAt_idx" ON "ThreadChoice"("userId", "chosenAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "EntryReply_moodEntryId_turn_key" ON "EntryReply"("moodEntryId", "turn");

-- CreateIndex
CREATE UNIQUE INDEX "EntryReply_userId_clientTurnId_key" ON "EntryReply"("userId", "clientTurnId");

-- AddForeignKey
ALTER TABLE "UserLabel" ADD CONSTRAINT "UserLabel_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabelMention" ADD CONSTRAINT "LabelMention_labelId_fkey" FOREIGN KEY ("labelId") REFERENCES "UserLabel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabelMention" ADD CONSTRAINT "LabelMention_moodEntryId_fkey" FOREIGN KEY ("moodEntryId") REFERENCES "MoodEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabelMention" ADD CONSTRAINT "LabelMention_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThreadChoice" ADD CONSTRAINT "ThreadChoice_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThreadChoice" ADD CONSTRAINT "ThreadChoice_moodEntryId_fkey" FOREIGN KEY ("moodEntryId") REFERENCES "MoodEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntryReply" ADD CONSTRAINT "EntryReply_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntryReply" ADD CONSTRAINT "EntryReply_moodEntryId_fkey" FOREIGN KEY ("moodEntryId") REFERENCES "MoodEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

