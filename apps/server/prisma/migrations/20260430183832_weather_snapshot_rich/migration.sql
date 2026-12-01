/*
  Warnings:

  - You are about to drop the column `weather` on the `MoodEntry` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "MoodEntry" DROP COLUMN "weather";

-- CreateTable
CREATE TABLE "WeatherSnapshot" (
    "id" TEXT NOT NULL,
    "moodEntryId" TEXT NOT NULL,
    "temperatureC" DOUBLE PRECISION,
    "apparentTemperatureC" DOUBLE PRECISION,
    "weatherCode" INTEGER,
    "cloudCoverPct" INTEGER,
    "precipitationMm" DOUBLE PRECISION,
    "humidityPct" INTEGER,
    "pressureHpa" DOUBLE PRECISION,
    "windSpeedMs" DOUBLE PRECISION,
    "isDay" BOOLEAN,
    "uvIndexMax" DOUBLE PRECISION,
    "sunriseAt" TIMESTAMP(3),
    "sunsetAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WeatherSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WeatherSnapshot_moodEntryId_key" ON "WeatherSnapshot"("moodEntryId");

-- AddForeignKey
ALTER TABLE "WeatherSnapshot" ADD CONSTRAINT "WeatherSnapshot_moodEntryId_fkey" FOREIGN KEY ("moodEntryId") REFERENCES "MoodEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
