import tzLookup from 'tz-lookup'
import { dateTimePartsInZone } from '../../insights/use-cases/insight-date-math'

export const captureLocalHourAt = (
  capturedAt: Date,
  placeLat: number | null,
  placeLng: number | null,
): number | null => {
  if (placeLat === null || placeLng === null || Number.isNaN(capturedAt.getTime())) return null
  try {
    const { hour } = dateTimePartsInZone(capturedAt, tzLookup(placeLat, placeLng))
    return Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : null
  } catch {
    return null
  }
}
