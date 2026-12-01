-- CreateTable
CREATE TABLE "QuestionSetResponse" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "outcome" TEXT NOT NULL,
    "itemSetVersion" TEXT NOT NULL,
    "consentVersion" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuestionSetResponse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "QuestionSetResponse_userId_createdAt_idx" ON "QuestionSetResponse"("userId", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "QuestionSetResponse" ADD CONSTRAINT "QuestionSetResponse_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
