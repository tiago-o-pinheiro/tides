import { getSky, type SkyNoteFamily } from '@tides/astro'
import {
  resolveActiveSkyNote,
  type DailySkyNote,
} from '../tides/hooks/daily-sky-note.lib'
import type { WidgetDay, WidgetPayload } from './payload.types'

export type WidgetMoon = { known: true; illumination: number; waxing: boolean } | { known: false }

export type WidgetTextContent = {
  phaseName: string | null
  whisper: string
} | null

export type WidgetContent = {
  moon: WidgetMoon
  text: WidgetTextContent
  glowMoodIdx: number | null
  southern: boolean
}

export type ResolveWidgetContentInput = {
  payload: WidgetPayload | null
  renderDayKey: string
  localHour: number
  now: Date
}

const ANTICIPATION_SLOT = 'anticipation'

const toDailySkyNote = (
  text: string | null,
  slot: string,
  family: SkyNoteFamily | null | undefined,
): DailySkyNote | null =>
  text === null ? null : { eventKey: slot, text, family: family ?? null }

const computeRealMoon = (now: Date): WidgetMoon => {
  try {
    const sky = getSky(now)
    if (sky.degraded) return { known: false }
    return { known: true, illumination: sky.moonPhase.illumination, waxing: sky.moonPhase.waxing }
  } catch {
    return { known: false }
  }
}

const activeWhisper = (day: WidgetDay, held: boolean, localHour: number): WidgetTextContent => {
  const active = resolveActiveSkyNote(
    held,
    localHour,
    toDailySkyNote(day.skyNoteText, 'today', day.skyNoteFamily),
    toDailySkyNote(day.anticipationText, ANTICIPATION_SLOT, day.anticipationFamily),
  )
  if (active === null) return null

  return { phaseName: day.phaseName, whisper: active.text }
}

export const resolveWidgetContent = ({
  payload,
  renderDayKey,
  localHour,
  now,
}: ResolveWidgetContentInput): WidgetContent => {
  const southern = payload?.southern ?? false
  const day = payload?.days.find((candidate) => candidate.dayKey === renderDayKey) ?? null
  if (day === null) {
    return { moon: computeRealMoon(now), text: null, glowMoodIdx: null, southern }
  }

  const moon: WidgetMoon =
    day.illumination !== null && day.waxing !== null
      ? { known: true, illumination: day.illumination, waxing: day.waxing }
      : { known: false }

  const today = payload?.today ?? null
  const held = today !== null && today.dayKey === renderDayKey

  return {
    moon,
    text: activeWhisper(day, held, localHour),
    glowMoodIdx: held ? today.moodIdx : null,
    southern,
  }
}
