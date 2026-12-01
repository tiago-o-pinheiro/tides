import { describe, expect, it } from 'vitest'
import type { Breadcrumb, ErrorEvent } from '@sentry/react-native'
import { scrubBreadcrumb, scrubEvent } from './sentry-scrub'

const DREAM = 'every door in the house opens onto the sea'

describe('[scrubBreadcrumb]', () => {
  it('Given a console breadcrumb, should drop it whole — a log line can carry anything', () => {
    expect(scrubBreadcrumb({ category: 'console', message: DREAM })).toBeNull()
  })

  it('Given a network breadcrumb, should strip any request or response body', () => {
    const breadcrumb: Breadcrumb = {
      category: 'xhr',
      data: { method: 'POST', url: '/api/dreams', status_code: 201, body: { text: DREAM }, request_body: DREAM },
    }

    const scrubbed = scrubBreadcrumb(breadcrumb)

    expect(scrubbed?.data).toEqual({ method: 'POST', url: '/api/dreams', status_code: 201 })
    expect(JSON.stringify(scrubbed)).not.toContain(DREAM)
  })

  it('Given a dream edit request, should redact its ID in the URL and message', () => {
    const scrubbed = scrubBreadcrumb({
      category: 'xhr',
      message: 'PATCH /api/dreams/dream-123',
      data: { url: 'https://api.test/api/dreams/dream-123?day=2026-10-15' },
    })

    expect(scrubbed?.message).toBe('PATCH /api/dreams/:id')
    expect(scrubbed?.data?.url).toBe('https://api.test/api/dreams/:id?day=2026-10-15')
    expect(JSON.stringify(scrubbed)).not.toContain('dream-123')
  })

  it('Given a navigation breadcrumb, should keep it', () => {
    const breadcrumb: Breadcrumb = { category: 'navigation', data: { from: 'today', to: 'journey' } }

    expect(scrubBreadcrumb(breadcrumb)).toEqual(breadcrumb)
  })
})

describe('[scrubBreadcrumb] essay ids', () => {
  it('Given a request to keep or decline an essay, should keep the route and drop the essay’s name', () => {
    const scrubbed = scrubBreadcrumb({
      category: 'xhr',
      data: { method: 'PUT', url: 'https://api.test/api/essays/the-room-after-rain/pin', status_code: 200 },
    })

    expect(scrubbed?.data?.url).toBe('https://api.test/api/essays/:id/pin')
    expect(JSON.stringify(scrubbed)).not.toContain('the-room-after-rain')
  })

  it('Given a fetch breadcrumb whose message carries the path, should redact it too', () => {
    const scrubbed = scrubBreadcrumb({
      category: 'fetch',
      message: 'DELETE /essays/noticing-now/dismiss',
      data: { url: '/essays/noticing-now/dismiss' },
    })

    expect(JSON.stringify(scrubbed)).not.toContain('noticing-now')
    expect(scrubbed?.message).toBe('DELETE /essays/:id/dismiss')
  })

  it('Given a breadcrumb with no data, should still redact its message', () => {
    expect(scrubBreadcrumb({ category: 'xhr', message: 'PUT /essays/a-b/pin' })?.message).toBe(
      'PUT /essays/:id/pin',
    )
  })

  it('Given other routes, including the essay catalog and states, should leave their urls alone', () => {
    for (const url of ['/api/essays?locale=en', '/api/essays/state', '/api/dreams']) {
      expect(scrubBreadcrumb({ category: 'xhr', data: { url } })?.data?.url).toBe(url)
    }
  })

  it('Given a navigation breadcrumb that names no essay path, should keep it whole', () => {
    const breadcrumb: Breadcrumb = { category: 'navigation', data: { from: 'a', to: 'b' } }

    expect(scrubBreadcrumb(breadcrumb)).toEqual(breadcrumb)
  })
})

describe('[scrubEvent] essay ids', () => {
  it('Given an event whose request and breadcrumbs name an essay, should leave no trace of it', () => {
    const event: ErrorEvent = {
      type: undefined,
      request: { url: 'https://api.test/api/essays/the-room-after-rain/dismiss', method: 'PUT' },
      breadcrumbs: [{ category: 'xhr', data: { url: '/essays/the-room-after-rain/pin' } }],
    }

    const scrubbed = scrubEvent(event)

    expect(JSON.stringify(scrubbed)).not.toContain('the-room-after-rain')
    expect(scrubbed.request?.url).toBe('https://api.test/api/essays/:id/dismiss')
  })
})

const CURSOR = Buffer.from(JSON.stringify({ userId: 'u1', createdAt: '2026-10-01' })).toString('base64url')

describe('[scrub] paging cursors', () => {
  it('Given a breadcrumb url, message and params carrying a cursor, should redact it and keep other params', () => {
    const scrubbed = scrubBreadcrumb({
      category: 'xhr',
      message: `GET /api/dreams?limit=20&cursor=${CURSOR}`,
      data: { url: `https://api.test/api/dreams?cursor=${CURSOR}&limit=20`, params: { cursor: CURSOR, limit: 20 } },
    })

    expect(JSON.stringify(scrubbed)).not.toContain(CURSOR)
    expect(scrubbed?.message).toBe('GET /api/dreams?limit=20&cursor=[redacted]')
    expect(scrubbed?.data?.url).toBe('https://api.test/api/dreams?cursor=[redacted]&limit=20')
    expect(scrubbed?.data?.params).toEqual({ cursor: '[redacted]', limit: 20 })
  })

  it('Given an event whose request url and query string carry a cursor, should redact both', () => {
    const scrubbed = scrubEvent({
      type: undefined,
      request: {
        url: `https://api.test/api/labels/l1/days?cursor=${CURSOR}`,
        query_string: `locale=en&cursor=${CURSOR}`,
      },
      breadcrumbs: [{ category: 'fetch', data: { url: `/api/diary?cursor=${CURSOR}` } }],
    })

    expect(JSON.stringify(scrubbed)).not.toContain(CURSOR)
    expect(scrubbed.request?.url).toBe('https://api.test/api/labels/l1/days?cursor=[redacted]')
    expect(scrubbed.request?.query_string).toBe('locale=en&cursor=[redacted]')
  })
})

describe('[scrubEvent]', () => {
  it('Given a dream edit request, should redact the ID from the event URL', () => {
    const scrubbed = scrubEvent({ type: undefined, request: { url: '/api/dreams/dream-123' } })

    expect(scrubbed.request?.url).toBe('/api/dreams/:id')
  })

  it('Given an event with request data, should drop the data and keep the rest of the request', () => {
    const event: ErrorEvent = {
      type: undefined,
      request: { url: '/api/dreams', method: 'POST', data: { text: DREAM } },
    }

    const scrubbed = scrubEvent(event)

    expect(scrubbed.request).toEqual({ url: '/api/dreams', method: 'POST' })
  })

  it('Given text, reflection or dream fields anywhere in the event, should remove them', () => {
    const event: ErrorEvent = {
      type: undefined,
      extra: { draft: { text: DREAM, moodSlot: 3 }, reflection: DREAM, nested: [{ Dream: DREAM }] },
      contexts: { entry: { reflection: DREAM, id: 'entry-1' } },
    }

    const scrubbed = scrubEvent(event)

    expect(JSON.stringify(scrubbed)).not.toContain(DREAM)
    expect(scrubbed.extra).toEqual({ draft: { moodSlot: 3 }, nested: [{}] })
    expect(scrubbed.contexts).toEqual({ entry: { id: 'entry-1' } })
  })

  it('Given breadcrumbs riding on the event, should scrub them by the same rule', () => {
    const event: ErrorEvent = {
      type: undefined,
      breadcrumbs: [
        { category: 'console', message: DREAM },
        { category: 'fetch', data: { url: '/api/dreams', body: DREAM } },
      ],
    }

    const scrubbed = scrubEvent(event)

    expect(scrubbed.breadcrumbs).toEqual([{ category: 'fetch', data: { url: '/api/dreams' } }])
  })

  it('Given an exception, should leave its stack and message for debugging', () => {
    const event: ErrorEvent = {
      type: undefined,
      exception: { values: [{ type: 'TypeError', value: 'x is undefined' }] },
    }

    expect(scrubEvent(event).exception).toEqual(event.exception)
  })
})
