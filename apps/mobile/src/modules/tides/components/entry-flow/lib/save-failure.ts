import { isHttpError } from '@tides/http-client'

export const isNetworkFailure = (error: unknown): boolean =>
  isHttpError(error) &&
  (error.code === 'NETWORK_ERROR' || error.code === 'TIMEOUT' || error.status === 0)

export const isTodayAlreadyExists = (error: unknown): boolean =>
  isHttpError(error) && error.code === 'TODAY_ALREADY_EXISTS'

export const isPastEntryLocked = (error: unknown): boolean =>
  isHttpError(error) && error.code === 'PAST_ENTRY_LOCKED'
