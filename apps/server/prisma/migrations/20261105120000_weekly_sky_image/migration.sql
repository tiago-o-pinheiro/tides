-- CreateTable
CREATE TABLE "WeeklySkyImage" (
    "weekKey" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "image" BYTEA,
    "contentType" TEXT NOT NULL DEFAULT 'image/webp',
    "byteLength" INTEGER,
    "width" INTEGER,
    "height" INTEGER,
    "sha8" TEXT,
    "promptText" TEXT,
    "snapshotJson" JSONB,
    "model" TEXT,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3),
    "claimedAt" TIMESTAMP(3),
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readyAt" TIMESTAMP(3),

    CONSTRAINT "WeeklySkyImage_pkey" PRIMARY KEY ("weekKey")
);
