import { getSky } from '@tides/astro'


const CARDINAL_PHASES = ['new', 'firstQuarter', 'full', 'thirdQuarter'] as const
type CardinalPhase = (typeof CARDINAL_PHASES)[number]

const SYNODIC_MONTH_DAYS = 29.530589

const LOOKAHEAD_DAYS = 40
const LOOKAHEAD_MS = LOOKAHEAD_DAYS * 86_400_000

const BRACKET_STEP_MS = 3 * 86_400_000

// getSky() builds a full horoscope per sample (~150-200ms/call); 14 steps
// over a 3-day bracket still resolves to ~16s worst case, well under the
// second-level precision scheduling actually needs (see shiftIntoMorning).
const BISECT_ITERATIONS = 14

export type MoonPhaseTransition = {
  phase: CardinalPhase
  at: Date
}

const phaseAngleAt = (date: Date): number => {
  const age = getSky(date).moonPhase.age
  return (age / SYNODIC_MONTH_DAYS) * 360
}

const unwrapAngle = (a0: number, aT: number): number => {
  let a = aT
  while (a < a0) a += 360
  return a
}

const yieldToJS = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0))

const findNextCardinalTransition = async (from: Date): Promise<MoonPhaseTransition | null> => {
  const a0 = phaseAngleAt(from)
  await yieldToJS()
  const targetRaw =
    a0 < 90 ? 90 :
    a0 < 180 ? 180 :
    a0 < 270 ? 270 :
    360
  const targetName: CardinalPhase =
    targetRaw === 90 ? 'firstQuarter' :
    targetRaw === 180 ? 'full' :
    targetRaw === 270 ? 'thirdQuarter' :
    'new'

  let lo = from
  let hi = new Date(from.getTime() + BRACKET_STEP_MS)
  const horizon = new Date(from.getTime() + LOOKAHEAD_MS)
  while (hi <= horizon) {
    const unwrappedHi = unwrapAngle(a0, phaseAngleAt(hi))
    await yieldToJS()
    if (unwrappedHi >= targetRaw) break
    lo = hi
    hi = new Date(hi.getTime() + BRACKET_STEP_MS)
  }
  if (hi > horizon) return null

  for (let i = 0; i < BISECT_ITERATIONS; i += 1) {
    const midMs = (lo.getTime() + hi.getTime()) / 2
    const mid = new Date(midMs)
    const unwrappedMid = unwrapAngle(a0, phaseAngleAt(mid))
    await yieldToJS()
    if (unwrappedMid >= targetRaw) hi = mid
    else lo = mid
  }
  return { phase: targetName, at: hi }
}

export const nextMoonPhaseTransitions = async (
  now: Date,
  count: number,
): Promise<MoonPhaseTransition[]> => {
  const out: MoonPhaseTransition[] = []
  let cursor = now
  for (let i = 0; i < count; i += 1) {
    const found = await findNextCardinalTransition(cursor)
    if (!found) break
    out.push(found)
    cursor = new Date(found.at.getTime() + 1000)
  }
  return out
}
