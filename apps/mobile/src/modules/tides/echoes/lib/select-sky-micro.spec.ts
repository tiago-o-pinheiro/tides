import { describe, expect, it } from 'vitest'
import type { TranslationKey } from '@tides/translations'
import { selectSkyMicro } from './select-sky-micro'

const t = (key: TranslationKey, replace?: Record<string, string>): string =>
  replace === undefined
    ? key.toUpperCase()
    : `${key.toUpperCase()}:${Object.values(replace).join(',')}`

describe('[selectSkyMicro]', () => {
  it('Given no exact instant, should return null', () => {
    expect(selectSkyMicro(null, new Date('2026-03-01T00:00:00.000Z'), t)).toBeNull()
  })

  it('Given an exact instant within the week, should return a lowercase weekday word', () => {
    const now = new Date('2026-03-01T00:00:00.000Z')
    const exactAt = new Date('2026-03-02T00:00:00.000Z').toISOString()
    const micro = selectSkyMicro(exactAt, now, t)
    expect(micro).not.toBeNull()
    expect(micro?.replace(/\d+$/, '').trim()).toBe(micro?.replace(/\d+$/, '').trim().toLowerCase())
  })

  it('Given an exact instant within the week, should name the day it falls on as well as the weekday', () => {
    const now = new Date('2026-03-01T12:00:00.000Z')
    const exactAt = new Date('2026-03-04T12:00:00.000Z').toISOString()

    expect(selectSkyMicro(exactAt, now, t)).toBe(
      `${t('journey.date.weekday.long.3').toLowerCase()} ${new Date(exactAt).getDate()}`,
    )
  })

  it('Given an exact instant more than six days out, should name its month rather than an ambiguous weekday', () => {
    const now = new Date('2026-03-01T00:00:00.000Z')
    const exact = new Date('2026-03-20T12:00:00.000Z')

    expect(selectSkyMicro(exact.toISOString(), now, t)).toBe(
      `NOTICE.SKY.DATE.ON.FAR:${exact.getDate()},YOU.NATAL.SKY.MONTH.${exact.getMonth()}`,
    )
  })

  it('Given an exact instant more than a year out, should return null rather than name an ambiguous month', () => {
    const now = new Date('2026-03-01T00:00:00.000Z')
    const exactAt = new Date('2027-06-20T00:00:00.000Z').toISOString()
    expect(selectSkyMicro(exactAt, now, t)).toBeNull()
  })

  it('Given a malformed instant, should return null rather than throw', () => {
    expect(selectSkyMicro('not-a-date', new Date(), t)).toBeNull()
  })
})
