import { describe, expect, it } from 'vitest'
import { captureLocalHourAt } from './_capture-local-hour'

const MADRID = { lat: 40.4168, lng: -3.7038 }
const SAO_PAULO = { lat: -23.55, lng: -46.63 }

describe('[captureLocalHourAt]', () => {
  it('Given a place, should return the hour at the capture instant in the place zone', () => {
    const instant = new Date('2026-11-12T23:30:00.000Z')

    expect(captureLocalHourAt(instant, MADRID.lat, MADRID.lng)).toBe(0)
    expect(captureLocalHourAt(instant, SAO_PAULO.lat, SAO_PAULO.lng)).toBe(20)
  })

  it('Given the same instant either side of a DST change, should follow the zone offset in force then', () => {
    expect(captureLocalHourAt(new Date('2026-03-28T22:30:00.000Z'), MADRID.lat, MADRID.lng)).toBe(23)
    expect(captureLocalHourAt(new Date('2026-03-29T22:30:00.000Z'), MADRID.lat, MADRID.lng)).toBe(0)
    expect(captureLocalHourAt(new Date('2026-10-24T22:30:00.000Z'), MADRID.lat, MADRID.lng)).toBe(0)
    expect(captureLocalHourAt(new Date('2026-10-25T22:30:00.000Z'), MADRID.lat, MADRID.lng)).toBe(23)
  })

  it('Given midnight in the zone, should return 0 and not 24', () => {
    expect(captureLocalHourAt(new Date('2026-11-12T00:10:00.000Z'), 51.5, -0.12)).toBe(0)
  })

  it('Given no place, should return null', () => {
    const instant = new Date('2026-11-12T12:00:00.000Z')

    expect(captureLocalHourAt(instant, null, null)).toBeNull()
    expect(captureLocalHourAt(instant, MADRID.lat, null)).toBeNull()
  })

  it('Given coordinates no zone covers, should return null', () => {
    const instant = new Date('2026-11-12T12:00:00.000Z')

    expect(captureLocalHourAt(instant, 123, 456)).toBeNull()
    expect(captureLocalHourAt(instant, Number.NaN, 0)).toBeNull()
  })

  it('Given an invalid instant, should return null', () => {
    expect(captureLocalHourAt(new Date('nope'), MADRID.lat, MADRID.lng)).toBeNull()
  })
})
