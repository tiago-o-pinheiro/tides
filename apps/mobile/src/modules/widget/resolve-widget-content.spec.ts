import { describe, expect, it, vi } from 'vitest'
import { getSky } from '@tides/astro'
import { resolveWidgetContent } from './resolve-widget-content'
import { WIDGET_PAYLOAD_VERSION, type WidgetDay, type WidgetPayload } from './payload.types'

const NOW = new Date('2026-08-07T10:00:00.000Z')

const dayFixture = (overrides: Partial<WidgetDay> = {}): WidgetDay => ({
  dayKey: '2026-08-07',
  skyNoteText: 'A thin moon in Pisces, softer ground than yesterday.',
  anticipationText: 'Tomorrow leans toward Aries.',
  phaseName: 'Waxing Crescent',
  moonSignName: 'Pisces',
  illumination: 0.23,
  waxing: true,
  ...overrides,
})

const payloadFixture = (overrides: Partial<WidgetPayload> = {}): WidgetPayload => ({
  version: WIDGET_PAYLOAD_VERSION,
  locale: 'en',
  timeZone: 'UTC',
  days: [dayFixture()],
  today: null,
  ...overrides,
})

describe('[resolveWidgetContent]', () => {
  it('Given a null payload, should degrade to textless with no glow but still draw the real moon for right now', () => {
    const content = resolveWidgetContent({ payload: null, renderDayKey: '2026-08-07', localHour: 10, now: NOW })

    const realSky = getSky(NOW)
    expect(content.moon).toEqual({ known: true, illumination: realSky.moonPhase.illumination, waxing: realSky.moonPhase.waxing })
    expect(content.text).toBeNull()
    expect(content.glowMoodIdx).toBeNull()
  })

  it('Given a payload with no day matching the render-time dayKey, should degrade to textless but still draw the real moon rather than an empty ring', () => {
    const payload = payloadFixture({ days: [dayFixture({ dayKey: '2026-08-01' })] })

    const content = resolveWidgetContent({ payload, renderDayKey: '2026-08-07', localHour: 10, now: NOW })

    const realSky = getSky(NOW)
    expect(content.moon).toEqual({ known: true, illumination: realSky.moonPhase.illumination, waxing: realSky.moonPhase.waxing })
    expect(content.text).toBeNull()
  })

  it('Given getSky reports itself degraded for the no-matching-day path, should fall back to the unknown ring rather than trust a fabricated reading', async () => {
    vi.resetModules()
    vi.doMock('@tides/astro', async () => {
      const actual = await vi.importActual<typeof import('@tides/astro')>('@tides/astro')
      return { ...actual, getSky: () => ({ moonPhase: { phase: 'full', illumination: 1, age: 0, waxing: false }, sun: {}, moon: {}, degraded: true }) }
    })

    const { resolveWidgetContent: resolveWithDegradedSky } = await import('./resolve-widget-content')
    const content = resolveWithDegradedSky({ payload: null, renderDayKey: '2026-08-07', localHour: 10, now: NOW })

    expect(content.moon).toEqual({ known: false })

    vi.doUnmock('@tides/astro')
    vi.resetModules()
  })

  it('Given getSky throws for the no-matching-day path, should fall back to the unknown ring rather than let the render fail', async () => {
    vi.resetModules()
    vi.doMock('@tides/astro', async () => {
      const actual = await vi.importActual<typeof import('@tides/astro')>('@tides/astro')
      return { ...actual, getSky: () => { throw new Error('ephemeris unavailable') } }
    })

    const { resolveWidgetContent: resolveWithThrowingSky } = await import('./resolve-widget-content')
    const content = resolveWithThrowingSky({ payload: null, renderDayKey: '2026-08-07', localHour: 10, now: NOW })

    expect(content.moon).toEqual({ known: false })

    vi.doUnmock('@tides/astro')
    vi.resetModules()
  })

  it('Given a matching day before the anticipation hour and no held entry, should surface today\'s note with a known moon and no glow', () => {
    const payload = payloadFixture()

    const content = resolveWidgetContent({ payload, renderDayKey: '2026-08-07', localHour: 10, now: NOW })

    expect(content.moon).toEqual({ known: true, illumination: 0.23, waxing: true })
    expect(content.text).toEqual({
      phaseName: 'Waxing Crescent',
      whisper: 'A thin moon in Pisces, softer ground than yesterday.',
    })
    expect(content.glowMoodIdx).toBeNull()
  })

  it('Given today held for the render-time dayKey, should light the glow with that mood and swap to the anticipation note even before 20:00', () => {
    const payload = payloadFixture({ today: { dayKey: '2026-08-07', moodIdx: 3 } })

    const content = resolveWidgetContent({ payload, renderDayKey: '2026-08-07', localHour: 10, now: NOW })

    expect(content.glowMoodIdx).toBe(3)
    expect(content.text?.whisper).toBe('Tomorrow leans toward Aries.')
  })

  it("Given today's held entry belongs to yesterday's dayKey, should never light the glow on the render-time day (the staleness guard)", () => {
    const payload = payloadFixture({ today: { dayKey: '2026-08-06', moodIdx: 3 } })

    const content = resolveWidgetContent({ payload, renderDayKey: '2026-08-07', localHour: 10, now: NOW })

    expect(content.glowMoodIdx).toBeNull()
  })

  it('Given localHour has crossed the anticipation hour and no entry is held, should swap to the anticipation note', () => {
    const payload = payloadFixture()

    const content = resolveWidgetContent({ payload, renderDayKey: '2026-08-07', localHour: 20, now: NOW })

    expect(content.text?.whisper).toBe('Tomorrow leans toward Aries.')
  })

  it('Given localHour has crossed the anticipation hour but no anticipation note exists, should fall back to today\'s note', () => {
    const payload = payloadFixture({ days: [dayFixture({ anticipationText: null })] })

    const content = resolveWidgetContent({ payload, renderDayKey: '2026-08-07', localHour: 20, now: NOW })

    expect(content.text?.whisper).toBe("A thin moon in Pisces, softer ground than yesterday.")
  })

  it('Given illumination is null for the matching day, should represent the moon as unknown rather than fabricating a value', () => {
    const payload = payloadFixture({ days: [dayFixture({ illumination: null, waxing: null })] })

    const content = resolveWidgetContent({ payload, renderDayKey: '2026-08-07', localHour: 10, now: NOW })

    expect(content.moon).toEqual({ known: false })
  })

  it('Given both the today and anticipation notes are null for a day with a known moon, should still report the moon as known and the text as null', () => {
    const payload = payloadFixture({
      days: [dayFixture({ skyNoteText: null, anticipationText: null })],
    })

    const content = resolveWidgetContent({ payload, renderDayKey: '2026-08-07', localHour: 10, now: NOW })

    expect(content.moon).toEqual({ known: true, illumination: 0.23, waxing: true })
    expect(content.text).toBeNull()
  })

  it('Given a payload from a build that still wrote the retired short whispers, should read the day and ignore them rather than fail', () => {
    const payload = payloadFixture({
      days: [
        {
          ...dayFixture(),
          skyNoteShortText: 'A thin moon in Pisces.',
          anticipationShortText: 'Tomorrow leans to Aries.',
        } as WidgetDay,
      ],
    })

    const content = resolveWidgetContent({ payload, renderDayKey: '2026-08-07', localHour: 10, now: NOW })

    expect(content.text).toEqual({
      phaseName: 'Waxing Crescent',
      whisper: 'A thin moon in Pisces, softer ground than yesterday.',
    })
  })

  it('Given a payload written from a southern latitude, should carry the hemisphere through to the renderer', () => {
    const payload = payloadFixture({ southern: true })

    expect(
      resolveWidgetContent({ payload, renderDayKey: '2026-08-07', localHour: 10, now: NOW }).southern,
    ).toBe(true)
  })

  it('Given a payload written before the hemisphere existed, should read northern — exactly what every shipped client already draws', () => {
    expect(
      resolveWidgetContent({
        payload: payloadFixture(),
        renderDayKey: '2026-08-07',
        localHour: 10,
        now: NOW,
      }).southern,
    ).toBe(false)
    expect(
      resolveWidgetContent({ payload: null, renderDayKey: '2026-08-07', localHour: 10, now: NOW })
        .southern,
    ).toBe(false)
  })
})
