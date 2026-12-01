import { isHttpError } from '@tides/http-client'

export const isUnreachable = (error: unknown): boolean => isHttpError(error) && error.status === 0

export const loadFailureReason = (error: unknown): string =>
  isUnreachable(error) ? "The server couldn't be reached." : 'The server answered with an error.'
