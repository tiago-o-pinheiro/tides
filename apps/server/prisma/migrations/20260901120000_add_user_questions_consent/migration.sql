-- AlterTable
ALTER TABLE "User" ADD COLUMN     "questionsConsentAt" TIMESTAMP(3),
ADD COLUMN     "questionsConsentDecision" TEXT,
ADD COLUMN     "questionsConsentVersion" TEXT;
