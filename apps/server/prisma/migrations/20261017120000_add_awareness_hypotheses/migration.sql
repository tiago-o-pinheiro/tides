-- CreateTable
CREATE TABLE "AwarenessHypothesis" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "statementKey" TEXT NOT NULL,
    "params" JSONB NOT NULL,
    "basedOn" JSONB NOT NULL,
    "confidence" JSONB NOT NULL,
    "support" DOUBLE PRECISION NOT NULL,
    "supportDay" TEXT NOT NULL,
    "unseenActiveDays" INTEGER NOT NULL,
    "contradictions" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "validFrom" TIMESTAMP(3) NOT NULL,
    "invalidAt" TIMESTAMP(3),
    "recordedAt" TIMESTAMP(3) NOT NULL,
    "expiredAt" TIMESTAMP(3),
    "lastSeenAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AwarenessHypothesis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AwarenessEvidence" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "hypothesisId" TEXT NOT NULL,
    "evidenceId" TEXT NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AwarenessEvidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AwarenessClaim" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "hypothesisKey" TEXT NOT NULL,
    "verdict" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AwarenessClaim_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AwarenessHypothesis_userId_key_idx" ON "AwarenessHypothesis"("userId", "key");

-- CreateIndex
CREATE UNIQUE INDEX "AwarenessHypothesis_userId_recordId_key" ON "AwarenessHypothesis"("userId", "recordId");

-- CreateIndex
CREATE INDEX "AwarenessEvidence_userId_evidenceId_idx" ON "AwarenessEvidence"("userId", "evidenceId");

-- CreateIndex
CREATE UNIQUE INDEX "AwarenessEvidence_hypothesisId_evidenceId_key" ON "AwarenessEvidence"("hypothesisId", "evidenceId");

-- CreateIndex
CREATE INDEX "AwarenessClaim_userId_hypothesisKey_at_idx" ON "AwarenessClaim"("userId", "hypothesisKey", "at");

-- AddForeignKey
ALTER TABLE "AwarenessHypothesis" ADD CONSTRAINT "AwarenessHypothesis_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AwarenessEvidence" ADD CONSTRAINT "AwarenessEvidence_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AwarenessEvidence" ADD CONSTRAINT "AwarenessEvidence_hypothesisId_fkey" FOREIGN KEY ("hypothesisId") REFERENCES "AwarenessHypothesis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AwarenessClaim" ADD CONSTRAINT "AwarenessClaim_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

