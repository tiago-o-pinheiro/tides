-- CreateTable
CREATE TABLE "GlimpseEvent" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "surface" TEXT NOT NULL,
    "shownAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GlimpseEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GlimpseEvent_userId_surface_shownAt_idx" ON "GlimpseEvent"("userId", "surface", "shownAt" DESC);

-- AddForeignKey
ALTER TABLE "GlimpseEvent" ADD CONSTRAINT "GlimpseEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
