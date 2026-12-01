-- CreateTable
CREATE TABLE "SubscriptionAudit" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "rawEventType" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "store" TEXT NOT NULL,
    "periodType" TEXT,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SubscriptionAudit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SubscriptionAudit_eventId_key" ON "SubscriptionAudit"("eventId");

-- CreateIndex
CREATE INDEX "SubscriptionAudit_userId_createdAt_idx" ON "SubscriptionAudit"("userId", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "SubscriptionAudit" ADD CONSTRAINT "SubscriptionAudit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
