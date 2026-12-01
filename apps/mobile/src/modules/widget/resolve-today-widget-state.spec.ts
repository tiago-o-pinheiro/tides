import { describe, expect, it, vi } from 'vitest'
import { resolveTodayWidgetState } from './resolve-today-widget-state'
import {
  WIDGET_PAYLOAD_VERSION,
  type WidgetDay,
  type WidgetPayload,
  type WidgetToday,
} from './payload.types'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))


const emptyDay = (dayKey: string): WidgetDay => ({
  dayKey,
  skyNoteText: null,
  anticipationText: null,
  phaseName: null,
  moonSignName: null,
  illumination: null,
  waxing: null,
})

const payloadWith = (today: WidgetToday): WidgetPayload => ({
  version: WIDGET_PAYLOAD_VERSION,
  locale: 'es',
  timeZone: 'Europe/Madrid',
  days: [emptyDay('2026-08-09')],
  today,
})

const TODAY = '2026-08-09'

describe('[resolveTodayWidgetState]', () => {
  it('Given an entry saved for the render day, should resolve held with its mood, word slot and intensity', () => {
    const state = resolveTodayWidgetState({
      payload: payloadWith({ dayKey: TODAY, moodIdx: 3, moodSlot: 1, intensity: 5 }),
      renderDayKey: TODAY,
    })

    expect(state).toEqual({ held: true, moodIdx: 3, moodSlot: 1, intensityFraction: 1 })
  })

  it('Given no payload at all (signed out, or the very first launch), should resolve unheld rather than report a problem', () => {
    expect(resolveTodayWidgetState({ payload: null, renderDayKey: TODAY })).toEqual({ held: false })
  })

  it('Given a payload whose today is null (offline, or a failed fetch), should resolve unheld', () => {
    expect(resolveTodayWidgetState({ payload: payloadWith(null), renderDayKey: TODAY })).toEqual({
      held: false,
    })
  })

  it("Given yesterday's entry and a render after local midnight, should resolve unheld — the day rolling over is what retires the word", () => {
    const state = resolveTodayWidgetState({
      payload: payloadWith({ dayKey: '2026-08-08', moodIdx: 3, moodSlot: 1, intensity: 3 }),
      renderDayKey: TODAY,
    })

    expect(state).toEqual({ held: false })
  })

  it('Given a moodIdx outside the palette, should resolve unheld rather than draw an uncoloured orb', () => {
    const state = resolveTodayWidgetState({
      payload: payloadWith({ dayKey: TODAY, moodIdx: 9 }),
      renderDayKey: TODAY,
    })

    expect(state).toEqual({ held: false })
  })

  it('Given a payload written by an older app version (moodIdx, no moodSlot, no intensity), should stay held with an unknown word — degrading to unheld would erase an entry the user did make', () => {
    const state = resolveTodayWidgetState({
      payload: payloadWith({ dayKey: TODAY, moodIdx: 2 }),
      renderDayKey: TODAY,
    })

    expect(state).toEqual({ held: true, moodIdx: 2, moodSlot: null, intensityFraction: null })
  })

  it('Given the lowest and highest intensities, should normalise to 0 and 1, and the midpoint to 0.5', () => {
    const fractionFor = (intensity: number): number | null => {
      const state = resolveTodayWidgetState({
        payload: payloadWith({ dayKey: TODAY, moodIdx: 2, moodSlot: 2, intensity }),
        renderDayKey: TODAY,
      })
      return state.held ? state.intensityFraction : null
    }

    expect(fractionFor(1)).toBe(0)
    expect(fractionFor(3)).toBe(0.5)
    expect(fractionFor(5)).toBe(1)
  })

  it('Given an intensity outside 1–5, should clamp rather than produce an orb outside the designed size range', () => {
    const state = resolveTodayWidgetState({
      payload: payloadWith({ dayKey: TODAY, moodIdx: 2, moodSlot: 2, intensity: 42 }),
      renderDayKey: TODAY,
    })

    expect(state.held && state.intensityFraction).toBe(1)
  })

  it('Given a moodSlot outside 0–4, should read the word as unknown rather than index past the catalogue', () => {
    const state = resolveTodayWidgetState({
      payload: payloadWith({ dayKey: TODAY, moodIdx: 2, moodSlot: 7 }),
      renderDayKey: TODAY,
    })

    expect(state.held && state.moodSlot).toBeNull()
  })
})
