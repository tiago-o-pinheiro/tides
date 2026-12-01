import { describe, expect, it } from 'vitest'
import { redactPrivateRouteIds } from './redact-private-route-ids'

describe('[redactPrivateRouteIds]', () => {
  it('Given a pin or dismiss path, should replace the essay id and keep the action', () => {
    expect(redactPrivateRouteIds('/essays/the-room-after-rain/pin')).toBe('/essays/:id/pin')
    expect(redactPrivateRouteIds('/essays/the-room-after-rain/dismiss')).toBe('/essays/:id/dismiss')
  })

  it('Given an api prefix, a host or a query string, should redact only the id', () => {
    expect(redactPrivateRouteIds('https://x.test/api/essays/noticing-now/pin?withhold=week')).toBe(
      'https://x.test/api/essays/:id/pin?withhold=week',
    )
  })

  it('Given the catalog and state routes, should leave them alone', () => {
    expect(redactPrivateRouteIds('/essays?locale=en')).toBe('/essays?locale=en')
    expect(redactPrivateRouteIds('/essays/state')).toBe('/essays/state')
  })

  it('Given a dream edit path, should replace the dream id and keep its query', () => {
    expect(redactPrivateRouteIds('PATCH https://x.test/api/dreams/dream-123?day=2026-10-15')).toBe(
      'PATCH https://x.test/api/dreams/:id?day=2026-10-15',
    )
  })

  it('Given collection or unrelated routes, should leave them alone', () => {
    expect(redactPrivateRouteIds('/dreams?day=2026-10-15')).toBe('/dreams?day=2026-10-15')
    expect(redactPrivateRouteIds('/entries/essays-note')).toBe('/entries/essays-note')
  })

  it('Given a text that holds two such paths, should redact both', () => {
    expect(redactPrivateRouteIds('PUT /essays/a-b/pin then DELETE /essays/c-d/dismiss')).toBe(
      'PUT /essays/:id/pin then DELETE /essays/:id/dismiss',
    )
  })

  it('Given a paging cursor in a query string, should redact its value and keep other params', () => {
    expect(
      redactPrivateRouteIds('GET https://x.test/api/dreams?limit=20&cursor=eyJ1c2VySWQiOiJ1MSJ9&locale=en'),
    ).toBe('GET https://x.test/api/dreams?limit=20&cursor=[redacted]&locale=en')
    expect(redactPrivateRouteIds('/labels/l1/days?cursor=abc_-')).toBe('/labels/l1/days?cursor=[redacted]')
    expect(redactPrivateRouteIds('limit=5&cursor=abc')).toBe('limit=5&cursor=[redacted]')
  })

  it('Given a param that merely ends in cursor, should leave it alone', () => {
    expect(redactPrivateRouteIds('/x?mycursor=abc')).toBe('/x?mycursor=abc')
  })
})
