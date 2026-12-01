-- AlterTable
ALTER TABLE "VoiceGlobalDay" DROP COLUMN "inFlight";

-- AlterTable
ALTER TABLE "VoiceUsageDay" DROP COLUMN "inFlight",
ADD COLUMN "inFlightSince" TIMESTAMPTZ(3);

-- CreateTable
CREATE TABLE "VoiceLease" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "day" DATE NOT NULL,
    "reservedSeconds" INTEGER NOT NULL,
    "admittedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "settledAt" TIMESTAMPTZ(3),

    CONSTRAINT "VoiceLease_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VoiceLease_day_idx" ON "VoiceLease"("day");

-- CreateIndex
CREATE INDEX "VoiceLease_settledAt_admittedAt_idx" ON "VoiceLease"("settledAt", "admittedAt");
