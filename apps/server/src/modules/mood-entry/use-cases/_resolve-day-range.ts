import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { todayUtcRange } from './_today-range'

export const MIN_SPAN_MS = 22 * 60 * 60 * 1000
export const MAX_SPAN_MS = 26 * 60 * 60 * 1000

export const MAX_CREATE_WINDOW_PAST_MS = 7 * 24 * 60 * 60 * 1000
export const MAX_CREATE_WINDOW_FUTURE_MS = 26 * 60 * 60 * 1000

export type DayRangeInput = { from?: string; to?: string }

export const resolveDayRange = (
  query: DayRangeInput | undefined,
): { start: Date; end: Date } => {
  const { from, to } = query ?? {}
  if (!from || !to) return todayUtcRange()

  const start = new Date(from)
  const end = new Date(to)

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new DomainError({
      code: 'INVALID_DAY_RANGE',
      message: 'Invalid day range.',
      statusCode: StatusCodes.BAD_REQUEST,
    })
  }

  const span = end.getTime() - start.getTime()
  if (span <= 0 || span < MIN_SPAN_MS || span > MAX_SPAN_MS) {
    throw new DomainError({
      code: 'INVALID_DAY_RANGE',
      message: 'Invalid day range.',
      statusCode: StatusCodes.BAD_REQUEST,
    })
  }

  return { start, end }
}

export const assertCreateWindowBounds = (
  range: { start: Date; end: Date },
  capturedAt: Date,
  now: Date = new Date(),
): void => {
  if (range.start.getTime() < now.getTime() - MAX_CREATE_WINDOW_PAST_MS) {
    throw new DomainError({
      code: 'DAY_RANGE_OUT_OF_BOUNDS',
      message: 'Day range is too far in the past.',
      statusCode: StatusCodes.BAD_REQUEST,
    })
  }
  if (range.end.getTime() > now.getTime() + MAX_CREATE_WINDOW_FUTURE_MS) {
    throw new DomainError({
      code: 'DAY_RANGE_OUT_OF_BOUNDS',
      message: 'Day range is too far in the future.',
      statusCode: StatusCodes.BAD_REQUEST,
    })
  }
  const captured = capturedAt.getTime()
  if (
    Number.isNaN(captured) ||
    captured < range.start.getTime() ||
    captured >= range.end.getTime()
  ) {
    throw new DomainError({
      code: 'CAPTURED_AT_OUTSIDE_RANGE',
      message: 'capturedAt must fall within the day range.',
      statusCode: StatusCodes.BAD_REQUEST,
    })
  }
}

export const dayKeyFromRange = (range: {
  start: Date
  end: Date
}): string => {
  const midpoint = new Date((range.start.getTime() + range.end.getTime()) / 2)
  return midpoint.toISOString().slice(0, 10)
}

export const utcOffsetSecondsOfDayRange = (range: { start: Date; end: Date }): number =>
  Math.round((Date.parse(`${dayKeyFromRange(range)}T00:00:00.000Z`) - range.start.getTime()) / 1000)
