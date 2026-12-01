import { StatusCodes } from 'http-status-codes'
import { dayKeyToEpochDay, epochDayToDayKey } from '@tides/awareness-engine'
import { Models } from '@tides/models'
import { DomainError } from '../../core/errors/domain-error'

const LOCAL_DAY_PATTERN = new RegExp(Models.AWARENESS_LOCAL_DAY_PATTERN)
const MS_PER_DAY = 86_400_000
const MAX_DAYS_FROM_UTC_TODAY = 1

const invalidLocalDay = (): DomainError =>
  new DomainError({
    code: 'INVALID_LOCAL_DAY',
    message: 'localDay must be a real date within a day of today.',
    statusCode: StatusCodes.BAD_REQUEST,
  })

export const assertLocalDay = (localDay: string, now: Date = new Date()): void => {
  if (!LOCAL_DAY_PATTERN.test(localDay)) throw invalidLocalDay()
  const epochDay = dayKeyToEpochDay(localDay)
  if (!Number.isFinite(epochDay) || epochDayToDayKey(epochDay) !== localDay) throw invalidLocalDay()
  const utcToday = Math.floor(now.getTime() / MS_PER_DAY)
  if (Math.abs(epochDay - utcToday) > MAX_DAYS_FROM_UTC_TODAY) throw invalidLocalDay()
}
