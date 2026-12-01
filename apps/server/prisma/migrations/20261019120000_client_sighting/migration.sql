-- CreateTable
CREATE TABLE "ClientSighting" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "appVersion" TEXT NOT NULL,
    "firstSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientSighting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ClientSighting_lastSeenAt_idx" ON "ClientSighting"("lastSeenAt");

-- CreateIndex
CREATE UNIQUE INDEX "ClientSighting_userId_platform_appVersion_key" ON "ClientSighting"("userId", "platform", "appVersion");

-- AddForeignKey
ALTER TABLE "ClientSighting" ADD CONSTRAINT "ClientSighting_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

