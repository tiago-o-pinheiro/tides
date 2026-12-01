import type { Tier } from '@tides/insights'

const PLANET_KEYS = [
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
] as const

const TRANSIT_PLANET_KEYS = PLANET_KEYS.filter((key) => key !== 'moon')

const ASPECT_TYPES = ['conjunction', 'sextile', 'square', 'trine', 'opposition'] as const

const ANGLE_KEYS = ['asc', 'mc', 'dsc', 'ic'] as const

const ZODIAC_SIGNS = [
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

const MERCURY_STATIONS = [
  'pre-shadow',
  'stationing-rx',
  'mid-rx',
  'stationing-direct',
  'post-shadow',
] as const

const TIERS = ['full', 'half', 'minimal'] as const
const PHASES = ['applying', 'separating'] as const
const LUNATION_KINDS = ['new', 'full'] as const

const HARD_TRANSIT_CAP = 5
const WEEKLY_TRANSIT_ORB = 3
const LUNATION_HIT_ORB = 3

const TIER_RANK: Record<Tier, number> = { minimal: 1, half: 2, full: 3 }

const inSet = (value: unknown, set: readonly string[]): boolean =>
  typeof value === 'string' && set.includes(value)

const parseIso = (value: unknown): number | null => {
  if (typeof value !== 'string') return null
  const t = Date.parse(value)
  return Number.isNaN(t) ? null : t
}

export type DigestValidation = { ok: true } | { ok: false; violations: string[] }

/**
 * Cheap structural + astrological sanity gate run BEFORE any OpenAI spend. A
 * client-posted digest that fails here is not rejected — the caller recomputes
 * the digest server-side. This only has to be fast and honest, not exhaustive.
 *
 * When `authoritativeTier` is supplied (derived server-side from real birth
 * data), an over-claim (declared > authoritative) is rejected outright. The
 * per-field gates then enforce against the MIN of declared and authoritative —
 * the tier the model will actually be instructed with — so a digest that
 * under-claims its label cannot smuggle in higher-tier-only fields (angle or
 * house targets, or transits at minimal). Invalid digests route to the
 * server-side recompute.
 */
export const validateHoroscopeDigest = (
  raw: unknown,
  authoritativeTier?: Tier,
): DigestValidation => {
  const violations: string[] = []
  const fail = (msg: string): void => {
    violations.push(msg)
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, violations: ['digest is not an object'] }
  }
  const digest = raw as Record<string, unknown>

  if (!inSet(digest['tier'], TIERS)) fail('invalid tier')
  const tier = digest['tier'] as string | undefined
  const declaredTier = inSet(tier, TIERS) ? (tier as Tier) : undefined

  if (authoritativeTier !== undefined && declaredTier !== undefined) {
    if (TIER_RANK[declaredTier] > TIER_RANK[authoritativeTier]) {
      fail(`declared tier "${declaredTier}" over-claims authoritative "${authoritativeTier}"`)
    }
  }

  const enforceTier: Tier | undefined =
    authoritativeTier !== undefined && declaredTier !== undefined
      ? TIER_RANK[declaredTier] < TIER_RANK[authoritativeTier]
        ? declaredTier
        : authoritativeTier
      : (authoritativeTier ?? declaredTier)

  const weekStart = parseIso(digest['weekStart'])
  const weekEnd = parseIso(digest['weekEnd'])
  if (weekStart === null) fail('weekStart not a valid ISO date')
  if (weekEnd === null) fail('weekEnd not a valid ISO date')
  if (weekStart !== null && weekEnd !== null && weekEnd <= weekStart) {
    fail('weekEnd not after weekStart')
  }

  const sunSeason = digest['sunSeason']
  if (
    !sunSeason ||
    typeof sunSeason !== 'object' ||
    !inSet((sunSeason as Record<string, unknown>)['sign'], ZODIAC_SIGNS)
  ) {
    fail('invalid sunSeason.sign')
  }

  const transits = digest['transits']
  if (!Array.isArray(transits)) {
    fail('transits is not an array')
  } else {
    if (transits.length > HARD_TRANSIT_CAP) fail('transits exceed hard cap of 5')
    if (enforceTier === 'minimal' && transits.length > 0) {
      fail('minimal tier must carry no transits')
    }
    transits.forEach((t, i) => {
      if (!t || typeof t !== 'object' || Array.isArray(t)) {
        fail(`transit[${i}] not an object`)
        return
      }
      const tr = t as Record<string, unknown>
      if (!inSet(tr['transitPlanet'], TRANSIT_PLANET_KEYS)) {
        fail(`transit[${i}].transitPlanet invalid`)
      }
      if (!inSet(tr['aspectType'], ASPECT_TYPES)) fail(`transit[${i}].aspectType invalid`)
      if (!inSet(tr['phase'], PHASES)) fail(`transit[${i}].phase invalid`)
      if (typeof tr['peaksThisWeek'] !== 'boolean') fail(`transit[${i}].peaksThisWeek invalid`)
      if (typeof tr['themeToken'] !== 'string') fail(`transit[${i}].themeToken invalid`)

      const tightness = tr['tightness']
      if (typeof tightness !== 'number' || tightness < 0 || tightness > WEEKLY_TRANSIT_ORB) {
        fail(`transit[${i}].tightness out of bounds`)
      }

      const target = tr['natalTarget']
      if (!target || typeof target !== 'object' || Array.isArray(target)) {
        fail(`transit[${i}].natalTarget invalid`)
      } else {
        const tg = target as Record<string, unknown>
        const kind = tg['kind']
        const key = tg['key']
        if (kind === 'planet') {
          if (!inSet(key, PLANET_KEYS)) fail(`transit[${i}].natalTarget.key invalid planet`)
        } else if (kind === 'angle') {
          if (!inSet(key, ANGLE_KEYS)) fail(`transit[${i}].natalTarget.key invalid angle`)
          if (enforceTier !== 'full') fail(`transit[${i}] tier must not target an angle outside full`)
        } else {
          fail(`transit[${i}].natalTarget.kind invalid`)
        }
      }

      const exact = tr['exactDate']
      if (exact !== null && exact !== undefined) {
        const t2 = parseIso(exact)
        if (t2 === null) {
          fail(`transit[${i}].exactDate not ISO`)
        } else if (weekStart !== null && weekEnd !== null && (t2 < weekStart || t2 > weekEnd)) {
          fail(`transit[${i}].exactDate outside the week`)
        }
      }

      const house = tr['house']
      if (house !== undefined) {
        if (enforceTier !== 'full') fail(`transit[${i}].house present outside full tier`)
        if (typeof house !== 'number' || !Number.isInteger(house) || house < 1 || house > 12) {
          fail(`transit[${i}].house out of range`)
        }
      }
    })
  }

  const lunation = digest['lunation']
  if (lunation !== null && lunation !== undefined) {
    if (typeof lunation !== 'object' || Array.isArray(lunation)) {
      fail('lunation not an object')
    } else {
      const l = lunation as Record<string, unknown>
      if (!inSet(l['kind'], LUNATION_KINDS)) fail('lunation.kind invalid')
      if (typeof l['isEclipse'] !== 'boolean') fail('lunation.isEclipse invalid')
      if (!inSet(l['sign'], ZODIAC_SIGNS)) fail('lunation.sign invalid')
      const lex = parseIso(l['exactDate'])
      if (lex === null) fail('lunation.exactDate not ISO')
      const hits = l['hitsNatal']
      if (hits !== undefined && hits !== null) {
        if (typeof hits !== 'object' || Array.isArray(hits)) {
          fail('lunation.hitsNatal invalid')
        } else {
          const hitObj = hits as Record<string, unknown>
          const orb = hitObj['orb']
          if (typeof orb !== 'number' || orb < 0 || orb > LUNATION_HIT_ORB) {
            fail('lunation.hitsNatal.orb out of bounds')
          }
          const hitTarget = hitObj['target']
          if (inSet(hitTarget, ANGLE_KEYS)) {
            if (enforceTier !== 'full') {
              fail('lunation.hitsNatal targets an angle outside full tier')
            }
          } else if (!inSet(hitTarget, PLANET_KEYS)) {
            fail('lunation.hitsNatal.target invalid')
          }
        }
      }
    }
  }

  const mercury = digest['mercuryStation']
  if (mercury !== null && mercury !== undefined) {
    if (
      typeof mercury !== 'object' ||
      Array.isArray(mercury) ||
      !inSet((mercury as Record<string, unknown>)['phase'], MERCURY_STATIONS)
    ) {
      fail('mercuryStation.phase invalid')
    }
  }

  const cusp = digest['cuspUncertainBodies']
  if (!Array.isArray(cusp) || cusp.some((k) => !inSet(k, PLANET_KEYS))) {
    fail('cuspUncertainBodies invalid')
  }

  return violations.length === 0
    ? { ok: true }
    : { ok: false, violations }
}
