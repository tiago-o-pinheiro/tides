export type HttpErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'UNKNOWN'
  | string

export interface HttpErrorPayload {
  code: HttpErrorCode
  message: string
  status: number
  body?: unknown
}

export class HttpError extends Error implements HttpErrorPayload {
  readonly code: HttpErrorCode
  readonly status: number
  readonly body?: unknown

  constructor(payload: HttpErrorPayload) {
    super(payload.message)
    this.name = 'HttpError'
    this.code = payload.code
    this.status = payload.status
    if (payload.body !== undefined) this.body = payload.body
  }
}

export const isHttpError = (value: unknown): value is HttpError => {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as { name?: unknown }).name === 'HttpError'
  )
}
