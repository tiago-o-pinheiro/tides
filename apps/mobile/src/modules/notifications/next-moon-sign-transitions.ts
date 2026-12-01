import { getSky } from '@tides/astro'


const ZODIAC_ORDER = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
] as const

export type ZodiacSignLabel = (typeof ZODIAC_ORDER)[number]

type MoonSignIngress = {
  sign: ZodiacSignLabel
  at: Date
}

const LOOKAHEAD_DAYS = 4
const LOOKAHEAD_MS = LOOKAHEAD_DAYS * 86_400_000

const BRACKET_STEP_MS = 12 * 3_600_000

// getSky() builds a full horoscope per sample (~150-200ms/call); 10 steps
// over a 12h bracket still resolves to ~42s worst case, well under the
// second-level precision scheduling actually needs (see shiftIntoMorning).
const BISECT_ITERATIONS = 10

const SIGN_ARC_DEG = 30

const moonLonAt = (date: Date): number | null => {
  const lon = getSky(date).moon.lon
  return typeof lon === 'number' && Number.isFinite(lon) ? lon : null
}

const unwrapLon = (a0: number, aT: number): number => {
  let a = aT
  while (a < a0) a += 360
  return a
}

const yieldToJS = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0))

const findNextSignIngress = async (
  from: Date,
): Promise<MoonSignIngress | null> => {
  const lon0 = moonLonAt(from)
  await yieldToJS()
  if (lon0 === null) return null

  const sectorIndex = Math.floor(lon0 / SIGN_ARC_DEG)
  const targetRaw = (sectorIndex + 1) * SIGN_ARC_DEG
  const enteredSign: ZodiacSignLabel =
    ZODIAC_ORDER[(sectorIndex + 1) % 12] ?? 'Aries'

  let lo = from
  let hi = new Date(from.getTime() + BRACKET_STEP_MS)
  const horizon = new Date(from.getTime() + LOOKAHEAD_MS)
  while (hi <= horizon) {
    const lonHi = moonLonAt(hi)
    await yieldToJS()
    if (lonHi === null) return null
    if (unwrapLon(lon0, lonHi) >= targetRaw) break
    lo = hi
    hi = new Date(hi.getTime() + BRACKET_STEP_MS)
  }
  if (hi > horizon) return null

  for (let i = 0; i < BISECT_ITERATIONS; i += 1) {
    const midMs = (lo.getTime() + hi.getTime()) / 2
    const mid = new Date(midMs)
    const lonMid = moonLonAt(mid)
    await yieldToJS()
    if (lonMid === null) return null
    if (unwrapLon(lon0, lonMid) >= targetRaw) hi = mid
    else lo = mid
  }
  return { sign: enteredSign, at: hi }
}

export const nextMoonSignTransitions = async (
  now: Date,
  count: number,
): Promise<MoonSignIngress[]> => {
  const out: MoonSignIngress[] = []
  let cursor = now
  for (let i = 0; i < count; i += 1) {
    const found = await findNextSignIngress(cursor)
    if (!found) break
    out.push(found)
    cursor = new Date(found.at.getTime() + 1000)
  }
  return out
}
