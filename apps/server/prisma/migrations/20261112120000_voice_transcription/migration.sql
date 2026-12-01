-- AlterTable
ALTER TABLE "AiUsageDay" ADD COLUMN "audioSeconds" BIGINT NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "VoiceUsageDay" (
    "userId" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "seconds" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VoiceUsageDay_pkey" PRIMARY KEY ("userId","day")
);

-- CreateIndex
CREATE INDEX "VoiceUsageDay_day_idx" ON "VoiceUsageDay"("day");

-- AddForeignKey
ALTER TABLE "VoiceUsageDay" ADD CONSTRAINT "VoiceUsageDay_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
