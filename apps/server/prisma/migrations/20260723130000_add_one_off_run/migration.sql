-- CreateTable
CREATE TABLE "OneOffRun" (
    "id" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "OneOffRun_pkey" PRIMARY KEY ("id")
);
