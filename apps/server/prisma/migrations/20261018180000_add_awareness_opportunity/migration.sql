-- CreateTable
CREATE TABLE "AwarenessOpportunity" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "localDay" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AwarenessOpportunity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AwarenessOpportunity_userId_type_localDay_idx" ON "AwarenessOpportunity"("userId", "type", "localDay");

-- CreateIndex
CREATE UNIQUE INDEX "AwarenessOpportunity_userId_type_key_localDay_key" ON "AwarenessOpportunity"("userId", "type", "key", "localDay");

-- AddForeignKey
ALTER TABLE "AwarenessOpportunity" ADD CONSTRAINT "AwarenessOpportunity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

