ALTER TABLE "DreamEntry"
  ADD COLUMN "safetyFlag" BOOLEAN,
  ADD COLUMN "screenedAt" TIMESTAMP(3),
  ADD COLUMN "screenedTextHash" TEXT,
  ADD COLUMN "labelledTextHash" TEXT,
  ADD COLUMN "memoryPromptVersion" TEXT,
  ADD COLUMN "memoryVersions" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX "DreamEntry_userId_capturedAt_id_idx" ON "DreamEntry"("userId", "capturedAt" DESC, "id");

CREATE TABLE "DreamLabelMention" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "labelId" TEXT NOT NULL,
  "dreamEntryId" TEXT NOT NULL,
  "mention" TEXT NOT NULL,
  "span" TEXT NOT NULL,
  "capturedAt" TIMESTAMP(3) NOT NULL,
  "removedAt" TIMESTAMP(3),
  "staleAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DreamLabelMention_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "DreamLabelMention_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "DreamLabelMention_labelId_fkey" FOREIGN KEY ("labelId") REFERENCES "UserLabel"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "DreamLabelMention_dreamEntryId_fkey" FOREIGN KEY ("dreamEntryId") REFERENCES "DreamEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "DreamLabelMention_dreamEntryId_labelId_key" ON "DreamLabelMention"("dreamEntryId", "labelId");
CREATE INDEX "DreamLabelMention_labelId_capturedAt_id_idx" ON "DreamLabelMention"("labelId", "capturedAt" DESC, "id");
CREATE INDEX "DreamLabelMention_userId_dreamEntryId_idx" ON "DreamLabelMention"("userId", "dreamEntryId");
