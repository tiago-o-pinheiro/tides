-- AlterTable
ALTER TABLE "User" ADD COLUMN     "emailVerifiedAt" TIMESTAMP(3),
ADD COLUMN     "passwordHash" TEXT,
ADD COLUMN     "passwordUpdatedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "EmailAuthToken" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmailAuthToken_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EmailAuthToken_userId_purpose_createdAt_idx" ON "EmailAuthToken"("userId", "purpose", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "EmailAuthToken_expiresAt_idx" ON "EmailAuthToken"("expiresAt");

-- AddForeignKey
ALTER TABLE "EmailAuthToken" ADD CONSTRAINT "EmailAuthToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
