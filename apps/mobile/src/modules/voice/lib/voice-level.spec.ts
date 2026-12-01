import { describe, expect, it } from 'vitest'
import { createMeteringLevel } from './voice-level'

const settled = (floorDb: number) => {
  const meter = createMeteringLevel()
  for (let index = 0; index < 400; index += 1) meter.next(floorDb, 50)
  return meter
}

describe('[createMeteringLevel]', () => {
  it.each([
    [-44, 0],
    [-35, 0.3],
    [-29, 0.5],
    [-20, 0.8],
    [-14, 1],
  ])('Given a quiet room at -50 dB and speech at %d dB, should read %d', (decibels, expected) => {
    expect(settled(-50).next(decibels, 50)).toBeCloseTo(expected, 1)
  })

  it('Given room noise at -50 dB, should read silence', () => {
    expect(settled(-50).next(-50, 50)).toBe(0)
  })

  it('Given steady noise at -40 dB for a while, should learn it as the floor and read it as silence', () => {
    const meter = createMeteringLevel()
    for (let index = 0; index < 600; index += 1) meter.next(-40, 50)
    expect(meter.next(-40, 50)).toBe(0)
    expect(meter.next(-14, 50)).toBeGreaterThan(0.5)
  })

  it('Given the first reading already loud, should start the floor high and let it fall at the first gap', () => {
    const meter = createMeteringLevel()
    expect(meter.next(-20, 50)).toBeLessThan(0.45)
    for (let index = 0; index < 4; index += 1) meter.next(-55, 50)
    expect(meter.next(-20, 50)).toBeGreaterThan(0.6)
  })

  it('Given the floor, should never creep faster than 2 dB a second', () => {
    const meter = settled(-60)
    const quiet = meter.next(-30, 50)
    for (let index = 0; index < 20; index += 1) meter.next(-30, 50)
    expect(meter.next(-30, 50)).toBeLessThan(quiet)
    expect(meter.next(-30, 50)).toBeGreaterThan(0.2)
  })

  it('Given up to three missing readings, should hold the last level, then drop to zero', () => {
    const meter = settled(-50)
    const spoken = meter.next(-20, 50)
    expect(meter.next(-160, 50)).toBe(spoken)
    expect(meter.next(-160, 50)).toBe(spoken)
    expect(meter.next(-160, 50)).toBe(spoken)
    expect(meter.next(-160, 50)).toBe(0)
  })

  it.each([Number.NaN, Number.POSITIVE_INFINITY, undefined, null])('Given %s before any reading, should stay at silence', (value) => {
    expect(createMeteringLevel().next(value as number | null | undefined, 50)).toBe(0)
  })

  it('Given a valid reading after a dropout, should resume reading normally', () => {
    const meter = settled(-50)
    meter.next(-160, 50)
    expect(meter.next(-29, 50)).toBeCloseTo(0.5, 1)
  })
})

const levelAt = (decibels: number, floor: number): number => {
  const low = floor + 6
  const high = Math.min(low + 30, -6)
  return Math.min(Math.max((decibels - low) / (high - low), 0), 1)
}

const established = (floorDb: number) => {
  const meter = createMeteringLevel()
  meter.next(floorDb, 50)
  return meter
}

describe('[createMeteringLevel] the noise floor', () => {
  it('Given readings above the floor, should let it rise by exactly 2 dB a second', () => {
    const meter = established(-60)
    let level = 0
    for (let sample = 0; sample < 10; sample += 1) level = meter.next(-40, 50)

    expect(level).toBeCloseTo(levelAt(-40, -59), 9)
  })

  it('Given a different step, should scale the rise with the elapsed time', () => {
    const meter = established(-60)

    expect(meter.next(-40, 1000)).toBeCloseTo(levelAt(-40, -58), 9)
  })

  it('Given a reading below the floor, should drop it by half the gap in one sample', () => {
    const meter = established(-50)
    meter.next(-60, 50)

    expect(meter.next(-30, 50)).toBeCloseTo(levelAt(-30, -54.9), 9)
  })

  it('Given a first reading below the lowest accepted floor, should clamp the floor at -70 dB', () => {
    const meter = established(-90)

    expect(meter.next(-60, 50)).toBeCloseTo(levelAt(-60, -69.9), 9)
  })

  it('Given a first reading above the highest accepted floor, should clamp the floor at -35 dB and keep it there in a loud room', () => {
    const meter = established(-20)
    let level = 0
    for (let sample = 0; sample < 2000; sample += 1) level = meter.next(-20, 50)

    expect(level).toBeCloseTo(levelAt(-20, -35), 9)
  })

  it('Given a quiet floor and then a noisy room, should read the noise as speech at first and learn it as silence in about ten seconds', () => {
    const meter = established(-60)
    let level = 0
    for (let sample = 0; sample < 20; sample += 1) level = meter.next(-40, 50)
    expect(level).toBeCloseTo(levelAt(-40, -58), 9)
    for (let sample = 20; sample < 100; sample += 1) level = meter.next(-40, 50)
    expect(level).toBeCloseTo(levelAt(-40, -50), 9)
    for (let sample = 100; sample < 200; sample += 1) level = meter.next(-40, 50)
    expect(level).toBe(0)
  })

  it('Given speech over the learned noise, should still reach the upper half', () => {
    const meter = established(-60)
    for (let sample = 0; sample < 400; sample += 1) meter.next(-40, 50)

    expect(meter.next(-14, 50)).toBeGreaterThan(0.5)
  })
})

describe('[createMeteringLevel] no data', () => {
  it('Given -100 dB, should treat it as no data and hold the last level, but treat -99.9 dB as a real reading', () => {
    const meter = established(-50)
    const spoken = meter.next(-20, 50)

    expect(meter.next(-100, 50)).toBe(spoken)
    expect(meter.next(-99.9, 50)).toBe(0)
  })

  it('Given three misses in a row, should hold and the fourth should drop to zero, and a valid reading should reset the count', () => {
    const meter = established(-50)
    const spoken = meter.next(-20, 50)
    meter.next(-160, 50)
    meter.next(-160, 50)
    expect(meter.next(-20, 50)).toBeGreaterThan(0)
    expect(meter.next(-160, 50)).toBeGreaterThan(0)
    expect(meter.next(-160, 50)).toBeGreaterThan(0)
    expect(meter.next(-160, 50)).toBeGreaterThan(0)
    expect(meter.next(-160, 50)).toBe(0)
    expect(spoken).toBeGreaterThan(0)
  })

  it('Given misses, should leave the floor untouched', () => {
    const meter = established(-60)
    for (let sample = 0; sample < 50; sample += 1) meter.next(-160, 1000)

    expect(meter.next(-40, 50)).toBeCloseTo(levelAt(-40, -59.9), 9)
  })
})
