import { describe, expect, it } from 'vitest'
import { clientRow, clientsFixture } from '../../core/admin.fixtures'
import { behindText, buildRows, platformCount } from './build-rows'

describe('[build rows]', () => {
  it('Given sightings per platform, should give one row per build, newest first, with the unreported last', () => {
    const clients = clientsFixture([
      clientRow('android', '1.1.0', 3),
      clientRow('ios', '1.2.0', 8),
      clientRow('android', '1.2.0', 22),
      clientRow('unknown', null, 4),
      clientRow('android', null, 1),
    ])
    const rows = buildRows(clients)
    expect(rows.map((row) => [row.version, row.ios, row.android, row.unknownPlatform, row.people, row.behind])).toEqual([
      ['1.2.0', 8, 22, 0, 30, 0],
      ['1.1.0', 0, 3, 0, 3, 1],
      [null, 0, 1, 4, 5, null],
    ])
    expect(rows.map((row) => row.tone)).toEqual(['data-1', 'bar-2', 'data-5'])
    expect(platformCount(clients, 'ios')).toBe(8)
  })

  it('Given no unreported phones, should still keep the unreported row, at zero', () => {
    const rows = buildRows(clientsFixture([clientRow('ios', '1.2.0', 2)]))
    expect(rows.at(-1)).toMatchObject({ key: 'not-reported', people: 0 })
  })

  it('Given how far behind a build is, should say it in words', () => {
    expect(behindText(0)).toBe('Newest')
    expect(behindText(1)).toBe('One release back')
    expect(behindText(2)).toBe('Two releases back')
  })
})
