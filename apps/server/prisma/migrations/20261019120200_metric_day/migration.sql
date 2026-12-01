-- CreateTable
CREATE TABLE "MetricDay" (
    "day" DATE NOT NULL,
    "serverDau" INTEGER NOT NULL,
    "serverWau" INTEGER NOT NULL,
    "serverMau" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MetricDay_pkey" PRIMARY KEY ("day")
);

