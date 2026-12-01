-- AlterTable
ALTER TABLE "SubscriptionAudit" ADD COLUMN "eventAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "SubscriptionAudit_userId_eventAt_idx" ON "SubscriptionAudit"("userId", "eventAt" DESC);
