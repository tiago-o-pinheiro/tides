import type { FastifyBaseLogger } from 'fastify'
import type { AspectType, PlanetKey } from '@tides/astro'
import type {
  HoroscopeAngleKey,
  HoroscopeNatalTarget,
  WeeklyHoroscopeDigest,
} from '@tides/insights'
import type { SupportedLocale } from '@tides/translations'
import { callAi, isAiConfigured, type CallAiOptions } from './ai-client'
import { aiSettings } from './config'
import { RateLimitedError } from './errors'
import type { AiInsightResult } from './parse-ai-json'
import {
  ANGLE_PHRASE,
  buildHoroscopePrompt,
  buildHoroscopeSystemMessage,
  natalTargetPhrase,
  TRANSIT_PLANET_NAME,
} from './build-horoscope-prompt'
import { validateHoroscopeOutput } from './validate-horoscope-output'
import { buildCannedHoroscopeFallback } from './canned-horoscope-fallback'

export type GetHoroscopeInput = {
  digest: WeeklyHoroscopeDigest
  locale: SupportedLocale
}

export type HoroscopeRender = AiInsightResult & {
  source: 'ai' | 'canned'
}

const MAX_ATTEMPTS = 3

type ViolationKind =
  | 'MISSING_HEADLINE_ASPECT'
  | 'HALLUCINATED_GEOMETRY'
  | 'ANGLE_NAME_PRINTED'
  | 'OTHER'

const classifyViolation = (violation: string): ViolationKind => {
  if (violation.startsWith('headline transit aspect')) return 'MISSING_HEADLINE_ASPECT'
  if (violation.startsWith('angle name')) return 'ANGLE_NAME_PRINTED'
  if (violation.endsWith("is not present in this week's digest")) return 'HALLUCINATED_GEOMETRY'
  return 'OTHER'
}

export const ASPECT_NOUN: Record<SupportedLocale, Record<AspectType, string>> = {
  en: {
    conjunction: 'a conjunction',
    sextile: 'a sextile',
    square: 'a square',
    trine: 'a trine',
    opposition: 'an opposition',
  },
  es: {
    conjunction: 'una conjunción',
    sextile: 'un sextil',
    square: 'una cuadratura',
    trine: 'un trígono',
    opposition: 'una oposición',
  },
  'pt-br': {
    conjunction: 'uma conjunção',
    sextile: 'um sextil',
    square: 'uma quadratura',
    trine: 'um trígono',
    opposition: 'uma oposição',
  },
}

type AspectClass = 'FRICTION' | 'FLOW' | 'MEETING'

const ASPECT_CLASS: Record<AspectType, AspectClass> = {
  square: 'FRICTION',
  opposition: 'FRICTION',
  trine: 'FLOW',
  sextile: 'FLOW',
  conjunction: 'MEETING',
}

export const EXEMPLAR_TAIL: Record<SupportedLocale, Record<AspectClass, string>> = {
  en: {
    FRICTION:
      ' — you may want to move forward and wait at the same time. Have you noticed that this week?',
    FLOW: ' — some things may feel easier than usual. Has anything felt simpler this week?',
    MEETING:
      ' — these two themes may draw your attention at once. Have you noticed that in the last few days?',
  },
  es: {
    FRICTION:
      ' — quizá notes dos impulsos distintos: querer avanzar y querer esperar. ¿Te ha pasado esta semana?',
    FLOW: ' — quizá algunas cosas te resulten más fáciles de lo habitual. ¿Has notado algo así esta semana?',
    MEETING:
      ' — un encuentro que puede sentirse más intenso, sin que eso sea bueno ni malo. ¿Has notado algo así estos días?',
  },
  'pt-br': {
    FRICTION:
      ' — esses dois temas podem puxar você em direções diferentes. Você percebeu isso em algum momento da semana?',
    FLOW: ' — esses dois temas podem combinar com mais facilidade. Algo ficou mais simples nesta semana, ou ainda não?',
    MEETING:
      ' — esses dois temas podem chamar sua atenção ao mesmo tempo. Você notou alguma diferença nestes dias?',
  },
}

const EXEMPLAR_TRANSIT_PLANET: Record<SupportedLocale, Record<PlanetKey, string>> = {
  en: {
    sun: 'the Sun',
    moon: 'the Moon',
    mercury: 'Mercury',
    venus: 'Venus',
    mars: 'Mars',
    jupiter: 'Jupiter',
    saturn: 'Saturn',
    uranus: 'Uranus',
    neptune: 'Neptune',
    pluto: 'Pluto',
  },
  es: {
    sun: 'El Sol',
    moon: 'La Luna',
    mercury: 'Mercurio',
    venus: 'Venus',
    mars: 'Marte',
    jupiter: 'Júpiter',
    saturn: 'Saturno',
    uranus: 'Urano',
    neptune: 'Neptuno',
    pluto: 'Plutón',
  },
  'pt-br': {
    sun: 'O Sol',
    moon: 'A Lua',
    mercury: 'Mercúrio',
    venus: 'Vênus',
    mars: 'Marte',
    jupiter: 'Júpiter',
    saturn: 'Saturno',
    uranus: 'Urano',
    neptune: 'Netuno',
    pluto: 'Plutão',
  },
}

const EXEMPLAR_PLANET_TARGET: Record<SupportedLocale, Record<PlanetKey, string>> = {
  en: {
    sun: 'your Sun',
    moon: 'your Moon',
    mercury: 'your Mercury',
    venus: 'your Venus',
    mars: 'your Mars',
    jupiter: 'your Jupiter',
    saturn: 'your Saturn',
    uranus: 'your Uranus',
    neptune: 'your Neptune',
    pluto: 'your Pluto',
  },
  es: {
    sun: 'tu Sol',
    moon: 'tu Luna',
    mercury: 'tu Mercurio',
    venus: 'tu Venus',
    mars: 'tu Marte',
    jupiter: 'tu Júpiter',
    saturn: 'tu Saturno',
    uranus: 'tu Urano',
    neptune: 'tu Neptuno',
    pluto: 'tu Plutón',
  },
  'pt-br': {
    sun: 'o seu Sol',
    moon: 'a sua Lua',
    mercury: 'o seu Mercúrio',
    venus: 'a sua Vênus',
    mars: 'o seu Marte',
    jupiter: 'o seu Júpiter',
    saturn: 'o seu Saturno',
    uranus: 'o seu Urano',
    neptune: 'o seu Netuno',
    pluto: 'o seu Plutão',
  },
}

// Angle names are never printed in output, so the exemplar teaches the life-domain
// register instead. EN mirrors ANGLE_PHRASE (vetted, es + pt-br vetted 2026-07-21).
const EXEMPLAR_ANGLE_TARGET: Record<SupportedLocale, Record<HoroscopeAngleKey, string>> = {
  en: ANGLE_PHRASE,
  es: {
    asc: 'tu manera de relacionarte con el mundo',
    mc: 'lo que estás construyendo de cara a los demás',
    dsc: 'tus relaciones cercanas',
    ic: 'tu hogar y tus orígenes',
  },
  'pt-br': {
    asc: 'o jeito como você se apresenta',
    mc: 'a direção do seu trabalho e dos seus planos',
    dsc: 'as suas relações próximas',
    ic: 'o seu lar e as suas origens',
  },
}

const exemplarTargetPhrase = (
  locale: SupportedLocale,
  target: HoroscopeNatalTarget,
): string =>
  target.kind === 'angle'
    ? EXEMPLAR_ANGLE_TARGET[locale][target.key]
    : EXEMPLAR_PLANET_TARGET[locale][target.key]

const buildNamingExemplar = (
  digest: WeeklyHoroscopeDigest,
  locale: SupportedLocale,
): string => {
  const headline = digest.transits[0]
  if (!headline) return ''
  const planet = EXEMPLAR_TRANSIT_PLANET[locale][headline.transitPlanet]
  const aspectNoun = ASPECT_NOUN[locale][headline.aspectType]
  const target = exemplarTargetPhrase(locale, headline.natalTarget)
  const tail = EXEMPLAR_TAIL[locale][ASPECT_CLASS[headline.aspectType]]
  switch (locale) {
    case 'en':
      return `This week ${planet} forms ${aspectNoun} with ${target}${tail}`
    case 'es':
      return `${planet} forma ${aspectNoun} con ${target} esta semana${tail}`
    case 'pt-br':
      return `${planet} faz ${aspectNoun} com ${target} nesta semana${tail}`
  }
}

const strictCorrection = (violations: string[]): string =>
  `\n\nSTRICT CORRECTION — your previous draft named astrology this week does NOT contain (${violations.join('; ')}). Rewrite using ONLY the geometry listed above. Invent no planet, sign, aspect, house, or angle.`

const namingCorrection = (
  digest: WeeklyHoroscopeDigest,
  locale: SupportedLocale,
): string => {
  const headline = digest.transits[0]
  if (!headline) return ''
  const aspectNoun = ASPECT_NOUN[locale][headline.aspectType]
  const transitPlanet = TRANSIT_PLANET_NAME[headline.transitPlanet]
  const natalTarget = natalTargetPhrase(headline.natalTarget)
  const register = `Example of the register (a model for HOW to name, not WHAT — your geometry
this week is the digest's, use only that):
${buildNamingExemplar(digest, locale)}`
  return `\n\nCORRECTION — THE WEEK'S CENTRAL ASPECT WAS NEVER NAMED. Your previous draft
kept the right geometry but never said what kind of contact the headline
transit is. This is not a request for more astrology or more technical
language. It is a request for one word.

Rewrite so that the aspect noun "${aspectNoun}" appears, woven INSIDE the
sentence that already carries the felt meaning of ${transitPlanet} touching
${natalTarget} — not as a separate technical statement, not as a label, not
followed by degrees, orbs, or dates. One naming is enough; do not repeat it.
The feeling still leads the sentence; the aspect name rides inside it, the
way a person who loves the sky would mention it in passing.

${register}

Everything else stays as strict as before: use ONLY the planets, signs,
aspects, houses, and angles listed in the digest above. Add nothing.`
}

const HOROSCOPE_ANGLE_KEYS: readonly HoroscopeAngleKey[] = ['asc', 'mc', 'dsc', 'ic']

const isHoroscopeAngleKey = (key: PlanetKey | HoroscopeAngleKey): key is HoroscopeAngleKey =>
  (HOROSCOPE_ANGLE_KEYS as readonly string[]).includes(key)

const digestAnglePhrases = (digest: WeeklyHoroscopeDigest): string[] => {
  const phrases = new Set<string>()
  for (const transit of digest.transits) {
    if (transit.natalTarget.kind === 'angle') phrases.add(ANGLE_PHRASE[transit.natalTarget.key])
  }
  const hit = digest.lunation?.hitsNatal
  if (hit && isHoroscopeAngleKey(hit.target)) phrases.add(ANGLE_PHRASE[hit.target])
  return [...phrases]
}

const angleNameCorrection = (digest: WeeklyHoroscopeDigest): string => {
  const phrases = digestAnglePhrases(digest)
  const phraseLine =
    phrases.length > 0
      ? ` This week's angle contact is spoken only as ${phrases.map((phrase) => `"${phrase}"`).join(' and ')}.`
      : ''
  return `\n\nCORRECTION — A CHART ANGLE WAS CALLED BY ITS TECHNICAL NAME. Your
previous draft kept the right geometry but printed an angle's technical name
(Ascendant, rising sign, Midheaven, Descendant, Imum Coeli, nadir — in any
language). Keep the contact and its aspect exactly as they are; the only way
an angle is spoken is its life-domain phrasing, the way the digest above
already words it.${phraseLine} The technical name never appears in the output,
in any language.

Everything else stays as strict as before: use ONLY the geometry listed in
the digest above. Add nothing.`
}

const buildRetryCorrection = (
  violations: string[],
  digest: WeeklyHoroscopeDigest,
  locale: SupportedLocale,
): string => {
  const kinds = violations.map((violation) => ({
    violation,
    kind: classifyViolation(violation),
  }))
  const strictViolations = kinds
    .filter(({ kind }) => kind === 'HALLUCINATED_GEOMETRY' || kind === 'OTHER')
    .map(({ violation }) => violation)
  const hasMissingHeadline = kinds.some(({ kind }) => kind === 'MISSING_HEADLINE_ASPECT')
  const hasAngleName = kinds.some(({ kind }) => kind === 'ANGLE_NAME_PRINTED')

  let correction = ''
  if (strictViolations.length > 0) correction += strictCorrection(strictViolations)
  if (hasAngleName) correction += angleNameCorrection(digest)
  if (hasMissingHeadline) correction += namingCorrection(digest, locale)
  return correction
}

/**
 * Renders a validated weekly horoscope from a deterministic digest.
 *
 * Flow (mirrors `getInsight`, plus the anti-hallucination loop):
 *   - call the configured provider (the deep-effort model, json_object, temp
 *     0.6, COGS-logged under surface 'horoscope'), or fall straight to
 *     canned when AI is not configured;
 *   - validate the output against the digest per locale; on violation, append a
 *     stricter reminder and regenerate (bounded — up to MAX_ATTEMPTS total);
 *   - fall back to a canned collective horoscope if the provider returns null,
 *     errors non-fatally, or never produces a clean draft.
 *
 * `RateLimitedError` is rethrown (not swallowed) so the dispatch layer can apply
 * its existing retry/backoff — the same contract `getInsight` uses. Wiring the
 * dispatch trigger, endpoint, and encode is Phase 4; this stays callable and
 * unit-testable in isolation.
 */
export const getHoroscope = async (
  input: GetHoroscopeInput,
  log?: FastifyBaseLogger | undefined,
): Promise<HoroscopeRender> => {
  const { digest, locale } = input
  if (digest.tier !== 'full') {
    throw new Error('Only a complete full-chart digest can be rendered.')
  }
  const settings = aiSettings()
  if (!isAiConfigured(settings)) {
    log?.warn('[ai] horoscope falling back to canned collective (AI is not configured)')
    return { ...buildCannedHoroscopeFallback({ locale, digest }), source: 'canned' }
  }
  const { provider, timeoutMs } = settings

  const systemMessage = buildHoroscopeSystemMessage(locale, digest.tier)
  const baseUserMessage = buildHoroscopePrompt(digest, locale)
  let userMessage = baseUserMessage

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const signal = AbortSignal.timeout(timeoutMs)
    const aiOptions: CallAiOptions = log ? { surface: 'horoscope', log } : { surface: 'horoscope' }
    let result: AiInsightResult | null
    try {
      result = await callAi(systemMessage, userMessage, signal, aiOptions)
    } catch (err) {
      if (err instanceof RateLimitedError) {
        log?.warn(`[ai] ${provider} horoscope rate limited (429)`)
        throw err
      }
      const message = err instanceof Error ? err.message : String(err)
      log?.warn(`[ai] ${provider} horoscope error: ${message}`)
      break
    }

    if (!result) break

    const validation = validateHoroscopeOutput({ output: result, digest, locale })
    if (validation.ok) return { ...result, source: 'ai' }

    log?.warn(
      `[ai] horoscope validation failed (attempt ${attempt}/${MAX_ATTEMPTS}): ${validation.violations.length} violation(s)`,
    )
    userMessage = `${baseUserMessage}${buildRetryCorrection(validation.violations, digest, locale)}`
  }

  log?.warn('[ai] horoscope falling back to canned collective')
  return { ...buildCannedHoroscopeFallback({ locale, digest }), source: 'canned' }
}
