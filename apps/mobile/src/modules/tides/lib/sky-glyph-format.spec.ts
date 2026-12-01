import { describe, expect, it } from 'vitest'
import type { TranslateFn } from '../../language'
import {
  civilDaySliceIn,
  composeDateLineIn,
  formatDayMonthIn,
  readAspect,
  readNatalTargetPlanet,
  readPlanet,
  readSign,
} from './sky-glyph-format'

const t = ((key: string, replace?: Record<string, unknown>) =>
  replace ? `${key}|${JSON.stringify(replace)}` : key) as unknown as TranslateFn

describe('[readPlanet]', () => {
  it('Given each of the ten drawn planets, should resolve it', () => {
    for (const planet of [
      'sun',
      'moon',
      'mercury',
      'venus',
      'mars',
      'jupiter',
      'saturn',
      'uranus',
      'neptune',
      'pluto',
    ] as const) {
      expect(readPlanet(planet)).toBe(planet)
    }
  })

  it('Given a body with no glyph, should resolve to null', () => {
    expect(readPlanet('chiron')).toBeNull()
    expect(readPlanet('lilith')).toBeNull()
  })

  it('Given a non-string or empty value, should resolve to null', () => {
    expect(readPlanet(null)).toBeNull()
    expect(readPlanet(undefined)).toBeNull()
    expect(readPlanet('')).toBeNull()
    expect(readPlanet(7)).toBeNull()
  })

  it('Given a differently-cased name, should resolve to null rather than guess', () => {
    expect(readPlanet('Venus')).toBeNull()
  })
})

describe('[readSign]', () => {
  it('Given each of the twelve signs, should resolve it', () => {
    for (const sign of [
      'aries',
      'taurus',
      'gemini',
      'cancer',
      'leo',
      'virgo',
      'libra',
      'scorpio',
      'sagittarius',
      'capricorn',
      'aquarius',
      'pisces',
    ] as const) {
      expect(readSign(sign)).toBe(sign)
    }
  })

  it('Given a value that is not a sign, should resolve to null', () => {
    expect(readSign('ophiuchus')).toBeNull()
    expect(readSign(null)).toBeNull()
  })
})

describe('[readAspect]', () => {
  it('Given each of the five drawn aspects, should resolve it', () => {
    for (const aspect of [
      'conjunction',
      'opposition',
      'trine',
      'square',
      'sextile',
    ] as const) {
      expect(readAspect(aspect)).toBe(aspect)
    }
  })

  it('Given a minor aspect Tides does not draw, should resolve to null', () => {
    expect(readAspect('quintile')).toBeNull()
    expect(readAspect('semisextile')).toBeNull()
  })
})

describe('[readNatalTargetPlanet]', () => {
  it('Given a planet target, should resolve the planet', () => {
    expect(readNatalTargetPlanet({ kind: 'planet', key: 'moon' })).toBe('moon')
  })

  it('Given an angle target, should resolve to null because angles carry no planet glyph', () => {
    expect(readNatalTargetPlanet({ kind: 'angle', key: 'asc' })).toBeNull()
    expect(readNatalTargetPlanet({ kind: 'angle', key: 'mc' })).toBeNull()
  })

  it('Given a planet target whose body has no glyph, should resolve to null', () => {
    expect(readNatalTargetPlanet({ kind: 'planet', key: 'chiron' })).toBeNull()
  })

  it('Given a malformed target, should resolve to null', () => {
    expect(readNatalTargetPlanet(null)).toBeNull()
    expect(readNatalTargetPlanet('moon')).toBeNull()
    expect(readNatalTargetPlanet({})).toBeNull()
  })
})

describe('[formatDayMonthIn]', () => {
  it('Given an instant near UTC midnight, should name the day of the passed timeZone rather than UTC', () => {
    const instant = new Date('2026-08-14T23:30:00.000Z')
    expect(formatDayMonthIn(instant, 'en', 'Pacific/Kiritimati')).toBe('Aug 15')
    expect(formatDayMonthIn(instant, 'en', 'Etc/GMT+12')).toBe('Aug 14')
  })
})

describe('[civilDaySliceIn]', () => {
  it('Given two instants either side of UTC midnight that share a local calendar day, should return the same slice', () => {
    const beforeUtcMidnight = new Date('2026-08-14T23:00:00.000Z')
    const afterUtcMidnight = new Date('2026-08-15T01:00:00.000Z')
    expect(civilDaySliceIn(beforeUtcMidnight, 'Etc/GMT+12')).toBe(
      civilDaySliceIn(afterUtcMidnight, 'Etc/GMT+12'),
    )
  })

  it('Given the same instant, should return different slices for timezones on either side of it', () => {
    const instant = new Date('2026-08-14T23:30:00.000Z')
    expect(civilDaySliceIn(instant, 'Pacific/Kiritimati')).not.toBe(
      civilDaySliceIn(instant, 'Etc/GMT+12'),
    )
  })
})

describe('[composeDateLineIn]', () => {
  it('Given windowStart/windowEnd/exactAt that land on the same local calendar day, should collapse to one date rather than a window plus a closest-date breath', () => {
    const ctx = {
      windowStart: '2026-08-14T23:00:00.000Z',
      windowEnd: '2026-08-15T02:00:00.000Z',
      exactAt: '2026-08-15T01:00:00.000Z',
    }
    expect(composeDateLineIn(ctx, 'en', t, 'Etc/GMT+12')).toBe('Aug 14')
  })

  it('Given the same instants read in a timeZone where they land on different local calendar days, should render the window plus a closest-date breath', () => {
    const ctx = {
      windowStart: '2026-08-14T23:00:00.000Z',
      windowEnd: '2026-08-15T02:00:00.000Z',
      exactAt: '2026-08-15T01:00:00.000Z',
    }
    const result = composeDateLineIn(ctx, 'en', t, 'UTC')
    expect(result).not.toBeNull()
    expect(result).toContain('notice.frame.closest')
  })
})
