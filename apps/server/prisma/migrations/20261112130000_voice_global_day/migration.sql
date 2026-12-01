-- CreateTable
CREATE TABLE "VoiceGlobalDay" (
    "day" DATE NOT NULL,
    "seconds" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VoiceGlobalDay_pkey" PRIMARY KEY ("day")
);
