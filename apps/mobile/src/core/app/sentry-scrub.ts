import type { Breadcrumb, ErrorEvent } from '@sentry/react-native'
import { redactPrivateRouteIds } from '@tides/helpers'

const PRIVATE_FIELDS: ReadonlySet<string> = new Set(['text', 'reflection', 'dream'])
const BODY_FIELDS: ReadonlySet<string> = new Set([
  'body',
  'data',
  'request_body',
  'requestbody',
  'response_body',
  'responsebody',
])

const stripFields = (value: unknown, dropped: ReadonlySet<string>, seen: WeakSet<object>): unknown => {
  if (value === null || typeof value !== 'object') return value
  if (seen.has(value)) return undefined
  seen.add(value)
  if (Array.isArray(value)) return value.map((item) => stripFields(item, dropped, seen))
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !dropped.has(key.toLowerCase()))
      .map(([key, item]) => [key, stripFields(item, dropped, seen)]),
  )
}

const withoutPrivateFields = <T>(value: T): T =>
  stripFields(value, PRIVATE_FIELDS, new WeakSet()) as T

const OPAQUE_TOKEN_FIELDS: ReadonlySet<string> = new Set(['cursor'])
const REDACTED = '[redacted]'

const redactPrivatePaths = (value: unknown, seen: WeakSet<object>): unknown => {
  if (typeof value === 'string') return redactPrivateRouteIds(value)
  if (value === null || typeof value !== 'object') return value
  if (seen.has(value)) return undefined
  seen.add(value)
  if (Array.isArray(value)) return value.map((item) => redactPrivatePaths(item, seen))
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      OPAQUE_TOKEN_FIELDS.has(key.toLowerCase()) ? REDACTED : redactPrivatePaths(item, seen),
    ]),
  )
}

const isHttpBreadcrumb = (breadcrumb: Breadcrumb): boolean =>
  breadcrumb.category === 'xhr' || breadcrumb.category === 'fetch' || breadcrumb.type === 'http'

export const scrubBreadcrumb = (breadcrumb: Breadcrumb): Breadcrumb | null => {
  if (breadcrumb.category === 'console') return null
  const message =
    breadcrumb.message === undefined ? {} : { message: redactPrivateRouteIds(breadcrumb.message) }
  if (breadcrumb.data === undefined) return { ...breadcrumb, ...message }
  const dropped = isHttpBreadcrumb(breadcrumb)
    ? new Set([...PRIVATE_FIELDS, ...BODY_FIELDS])
    : PRIVATE_FIELDS
  return {
    ...breadcrumb,
    ...message,
    data: redactPrivatePaths(
      stripFields(breadcrumb.data, dropped, new WeakSet()),
      new WeakSet(),
    ) as NonNullable<Breadcrumb['data']>,
  }
}

export const scrubEvent = (event: ErrorEvent): ErrorEvent => {
  const { request, breadcrumbs, ...rest } = event
  const scrubbed = withoutPrivateFields(rest) as ErrorEvent
  if (request !== undefined) {
    const { data: _requestData, ...requestRest } = request
    scrubbed.request = redactPrivatePaths(
      withoutPrivateFields(requestRest),
      new WeakSet(),
    ) as NonNullable<ErrorEvent['request']>
  }
  if (breadcrumbs !== undefined) {
    scrubbed.breadcrumbs = breadcrumbs
      .map(scrubBreadcrumb)
      .filter((breadcrumb): breadcrumb is Breadcrumb => breadcrumb !== null)
  }
  return scrubbed
}
