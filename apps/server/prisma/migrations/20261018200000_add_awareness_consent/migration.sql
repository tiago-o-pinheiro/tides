-- AlterTable
ALTER TABLE "User" ADD COLUMN     "awarenessConsentGrantedAt" TIMESTAMP(3),
ADD COLUMN     "awarenessConsentLocale" TEXT,
ADD COLUMN     "awarenessConsentVersion" TEXT,
ADD COLUMN     "awarenessConsentWithdrawnAt" TIMESTAMP(3),
ADD COLUMN     "awarenessIntroShownAt" TIMESTAMP(3),
ADD COLUMN     "termsAcceptedAt" TIMESTAMP(3),
ADD COLUMN     "termsAcceptedVersion" TEXT,
ADD COLUMN     "termsDeclinedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "User_termsDeclinedAt_idx" ON "User"("termsDeclinedAt");

