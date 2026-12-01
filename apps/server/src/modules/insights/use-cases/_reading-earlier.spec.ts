import { describe, expect, it } from 'vitest'
import { keptWhenWordsOf, localDayKeyInZone } from './_reading-earlier'

const MADRID = 'Europe/Madrid'

describe('[localDayKeyInZone]', () => {
  it('Given half past midnight in Madrid on 1 November, should be 1 November though UTC is still 31 October', () => {
    const kept = new Date('2026-10-31T23:30:00.000Z')
    expect(kept.toISOString().slice(0, 10)).toBe('2026-10-31')
    expect(localDayKeyInZone(kept, MADRID)).toBe('2026-11-01')
  })

  it('Given just before local midnight, should stay on the same local day', () => {
    expect(localDayKeyInZone(new Date('2026-11-01T22:59:00.000Z'), MADRID)).toBe('2026-11-01')
    expect(localDayKeyInZone(new Date('2026-11-01T23:00:00.000Z'), MADRID)).toBe('2026-11-02')
  })

  it('Given no zone or an unknown one, should fall back to the UTC day', () => {
    expect(localDayKeyInZone(new Date('2026-10-31T23:30:00.000Z'), undefined)).toBe('2026-10-31')
    expect(localDayKeyInZone(new Date('2026-10-31T23:30:00.000Z'), 'Not/AZone')).toBe('2026-10-31')
  })
})

describe('[keptWhenWordsOf]', () => {
  it('Given a thread kept 1 November at 00:30 in Madrid and a reading on 2 November, should say yesterday, not the day before', () => {
    const keptKey = localDayKeyInZone(new Date('2026-10-31T23:30:00.000Z'), MADRID)
    expect(keptWhenWordsOf(keptKey, '2026-11-02', 'es')).toBe('ayer')
    expect(keptWhenWordsOf(keptKey, '2026-11-02', 'en')).toBe('yesterday')
  })

  it('Given a thread kept the same local day, should say today', () => {
    expect(keptWhenWordsOf('2026-11-02', '2026-11-02', 'es')).toBe('hoy')
    expect(keptWhenWordsOf('2026-11-02', '2026-11-02', 'pt-br')).toBe('hoje')
  })

  it('Given a kept day after the reading day, should not go negative', () => {
    expect(keptWhenWordsOf('2026-11-03', '2026-11-02', 'es')).toBe('hoy')
  })
})
