-- CreateTable
CREATE TABLE "AwarenessState" (
    "userId" TEXT NOT NULL,
    "associationsRunDay" TEXT,
    "echoesDay" TEXT,
    "echoesKey" TEXT,
    "previousEchoesKey" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AwarenessState_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "AwarenessState" ADD CONSTRAINT "AwarenessState_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

