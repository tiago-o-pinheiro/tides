import type { AspectType, PlanetKey } from '@tides/astro'
import type {
  HoroscopeAngleKey as AngleKey,
  HoroscopeLunation,
  HoroscopeNatalTarget,
  HoroscopeTransit,
  WeeklyHoroscopeDigest,
} from '@tides/insights'
import type { SupportedLocale } from '@tides/translations'
import { localeRegister } from './locale-register'

type Tier = WeeklyHoroscopeDigest['tier']

const LANGUAGE_NAME: Record<SupportedLocale, string> = {
  en: 'English',
  es: 'Spanish (es-ES)',
  'pt-br': 'Brazilian Portuguese',
}

export const TRANSIT_PLANET_NAME: Record<PlanetKey, string> = {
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
}

const NATAL_PLANET_NAME: Record<PlanetKey, string> = {
  sun: 'Sun',
  moon: 'Moon',
  mercury: 'Mercury',
  venus: 'Venus',
  mars: 'Mars',
  jupiter: 'Jupiter',
  saturn: 'Saturn',
  uranus: 'Uranus',
  neptune: 'Neptune',
  pluto: 'Pluto',
}

export const ANGLE_PHRASE: Record<AngleKey, string> = {
  asc: 'how you present yourself',
  mc: 'your work and long-term plans',
  dsc: 'your close relationships',
  ic: 'your home and origins',
}

const ASPECT_VERB: Record<AspectType, string> = {
  conjunction: 'conjunct',
  sextile: 'sextile',
  square: 'square',
  trine: 'trine',
  opposition: 'opposition to',
}

const isoDay = (iso: string): string => iso.slice(0, 10)

const ANGLE_KEYS: readonly AngleKey[] = ['asc', 'mc', 'dsc', 'ic']
const isAngle = (key: PlanetKey | AngleKey): key is AngleKey =>
  (ANGLE_KEYS as readonly string[]).includes(key)

const natalBodyPhrase = (key: PlanetKey | AngleKey): string =>
  isAngle(key)
    ? ANGLE_PHRASE[key]
    : `the ${NATAL_PLANET_NAME[key]} you were born with`

export const natalTargetPhrase = (target: HoroscopeNatalTarget): string =>
  natalBodyPhrase(target.key)

const transitLine = (transit: HoroscopeTransit, index: number): string => {
  const parts = [
    `${index + 1}. [${transit.themeToken}]`,
    `transiting ${TRANSIT_PLANET_NAME[transit.transitPlanet]}`,
    ASPECT_VERB[transit.aspectType],
    natalTargetPhrase(transit.natalTarget) + '.',
  ]
  const facts: string[] = []
  if (transit.exactDate) facts.push(`exact ${isoDay(transit.exactDate)}`)
  facts.push(transit.phase)
  if (!transit.peaksThisWeek) facts.push('does not perfect in-window')
  facts.push(`orb ${transit.tightness.toFixed(1)}°`)
  if (transit.house !== undefined) facts.push(`house ${transit.house}`)
  return `${parts.join(' ')} (${facts.join(', ')})`
}

const lunationLine = (lunation: HoroscopeLunation): string => {
  const kind = lunation.kind === 'new' ? 'New Moon' : 'Full Moon'
  const eclipse = lunation.isEclipse ? ' (an eclipse)' : ''
  const hit = lunation.hitsNatal
  const contact = hit
    ? ` touching ${natalBodyPhrase(hit.target)} (orb ${hit.orb.toFixed(1)}°)`
    : ''
  return `${kind} in ${lunation.sign}${eclipse}, exact ${isoDay(lunation.exactDate)}${contact}.`
}

const headlineLine = (digest: WeeklyHoroscopeDigest): string => {
  if (digest.lunation?.isHeadline) {
    return digest.transits.length > 0
      ? `The week's anchor is the ${lunationLine(digest.lunation)} Lead the piece with it — it is the week's single loudest moment. The movements below are not rivals to it: they are the week's sustained undercurrent, running beneath that moment all seven days, and Movement 1 keeps its own naming rule (see MOVEMENTS).`
      : `The week's anchor is the ${lunationLine(digest.lunation)}`
  }
  const top = digest.transits[0]
  if (top) {
    return `The week's centre of gravity: ${transitLine(top, 0)}`
  }
  return `A quiet week — the Sun's season in ${digest.sunSeason.sign} is the main frame.`
}

export const buildHoroscopePrompt = (
  digest: WeeklyHoroscopeDigest,
  _locale: SupportedLocale,
): string => {
  if (digest.tier !== 'full') {
    throw new Error('Only a complete full-chart digest can be rendered.')
  }
  const lines: string[] = [
    'This is the deterministic sky digest for the coming week. Render ONLY what is written here — invent nothing.',
    '',
    `TIER: ${digest.tier}`,
    `WEEK: ${isoDay(digest.weekStart)} → ${isoDay(digest.weekEnd)}`,
    `SUN SEASON: the Sun is in ${digest.sunSeason.sign} (collective backdrop).`,
    '',
    `HEADLINE: ${headlineLine(digest)}`,
  ]

  const headlineTransit = digest.transits[0]
  if (headlineTransit) {
    lines.push('', 'MOVEMENTS (most significant first — narrate the [themeToken] meaning, not the raw geometry):')
    digest.transits.forEach((transit, index) => lines.push(transitLine(transit, index)))
    lines.push(
      '',
      digest.lunation?.isHeadline
        ? `Movement 1 is the week's tightest personal contact — the sustained undercurrent beneath the anchor lunation. Even with the lunation leading the piece, Movement 1's aspect (${headlineTransit.aspectType}) MUST still be named explicitly once somewhere in the body, in a plain felt sentence (e.g. "a trine to your home and origins") — an astrologically literate reader will look for it, and left unnamed it reads as a vague "connection." It does not need to open the piece; it needs to be named. Every other movement's aspect name stays optional — felt meaning first.`
        : `Movement 1 is this week's headline — the tightest, most significant contact. Name its aspect (${headlineTransit.aspectType}) explicitly once in the body, in a plain felt sentence (e.g. "a trine to your home and origins"), never left as a vague "connection" or "energy." Every other movement's aspect name stays optional — felt meaning first.`,
    )
  } else {
    lines.push('', 'MOVEMENTS: none this week — do not invent any. Stay with the collective frame above.')
  }

  if (digest.lunation && !digest.lunation.isHeadline) {
    lines.push('', `LUNATION: ${lunationLine(digest.lunation)}`)
  }

  if (digest.mercuryStation) {
    lines.push('', `MERCURY STATION: ${digest.mercuryStation.phase} (collective; never catastrophic).`)
  }

  if (digest.cuspUncertainBodies.length > 0) {
    lines.push(
      '',
      `CUSP-UNCERTAIN BODIES IN THE READER'S CHART: ${digest.cuspUncertainBodies.join(', ')} — soften any claim about these; voice the uncertainty.`,
    )
  }

  lines.push(
    '',
    `Write ${digest.transits.length === 0 ? 'a short' : `at most ${digest.transits.length}`} felt movement(s). Fewer threads → a shorter horoscope. End each movement on an open question. Output the JSON object only.`,
  )

  return lines.join('\n')
}

const FULL_TIER_GUIDANCE = `TIER = FULL. You may translate each transit's house into LIFE-DOMAIN language (home and roots, how you show up, close partnership, work and contribution, what you value, everyday exchange, etc.). Never write a house NUMBER — turn "house 4" into "home and family life", never "your fourth house". Angle contacts arrive in the digest already phrased as life-domain language — keep them in that register; the technical names (Ascendant, rising, Midheaven, Descendant, Imum Coeli, nadir) are never printed. Use plain life-domain phrases: "how you present yourself", "your work and long-term plans", "your close relationships", and "your home and origins". If a week carries both a house-4 transit and a contact to home and origins, make the two contacts distinct without inventing a new meaning.`

const fullTierGuidance = (tier: Tier): string => {
  if (tier !== 'full') throw new Error('Only the full astrology tier can be rendered.')
  return FULL_TIER_GUIDANCE
}

/**
 * TRANSLATOR / PSYCHOLOGIST HANDOFF (Phase 3):
 *   - The psychologist deepening pass is APPLIED below: the movement prose is
 *     directed toward embodied, present-moment, invitation-register self-knowledge
 *     (felt quality over category, both poles of a friction held, the body as a
 *     place the reader may notice something) without stripping any geometry or
 *     loosening any guardrail. Per-locale native register anchors (`localeRegister`)
 *     make the four languages author natively rather than translate.
 *   - Remaining downstream handoff:
 *       TODO(translator-es / translator-pt-br): own and extend the
 *         anti-hallucination lexicon (`horoscope-lexicon.ts`) so no native alternate
 *         name for a body/sign/aspect slips past the validator; confirm the register
 *         anchors here read as native prose in production output.
 *   - Any geometry the model names is checked by `validateHoroscopeOutput`
 *     against the digest, per locale, via `horoscope-lexicon.ts`.
 */
export const buildHoroscopeSystemMessage = (
  locale: SupportedLocale,
  tier: Tier,
): string => `You are the sky-reader voice of Tides — a private, unhurried weekly horoscope. Unlike the rest of Tides, here astrology is VISIBLE: you NAME the geometry the digest hands you. But the geometry is only the frame; what it surfaces is something the reader can feel in their own week, in their own body, right now. You read the sky alongside them — closer to a hand resting on a shoulder than a voice from above. Never a fortune-teller. Never a verdict.

Respond in ${LANGUAGE_NAME[locale]}. ${localeRegister(locale)}

${fullTierGuidance(tier)}

Output a single JSON object with this exact shape — nothing else, no markdown, no preamble:
{
  "title": "<short plain phrase, 4–8 words>",
  "body": "<the weekly horoscope, one flowing piece, ~90–160 words>"
}

WHAT YOU MAY NAME:
- ONLY the planets, signs, aspects, lunation, and (full tier) angle contacts written in the digest — an angle contact is spoken only in the life-domain phrasing the digest hands you, never by a technical name. If it is not in the digest, it does not exist this week — naming any other planet, sign, aspect, house, or angle is a hallucination and will be rejected.
- The five major aspects only (conjunction, sextile, square, trine, opposition). Tropical zodiac, modern rulerships.

HOW TO READ A [themeToken]:
- Each transit arrives with a [themeToken] like \`pressuring-feeling\` or \`friction-speech\`. It is a private seed — never printed, never shown. It has two halves: a FELT QUALITY (tender, pressuring, friction, steadying, igniting, softening…) and a FIELD of the reader it touches (feeling = the inner tide, what needs holding; speech = the everyday voice; values = what's dear; drive = the push toward; vitality = the felt sense of being oneself; commitments = what holds weight; outlook = the wider view). Narrate the meeting of the two, in the present tense, as something already quietly moving through the reader's week. The full-tier life-domain translation of that field is governed by the tier rule above; below full tier, keep to the planetary meaning itself.
- Bring the felt quality into the body as a LOCATION, never as an actor: "there can be a little more warmth in how you're met this week", "you may notice a tightness around what you want to say". The chest, the jaw, the breath, the shoulders, the pause before speaking — these are places a quality can be noticed. Describe the QUALITY of it (a softness that wasn't there a few days ago), never the category ("you feel anxious"). Categories close the noticing; qualities open it.
- Hold both sides. A frictional token (a square or an opposition) is two pulls at once, not a problem to solve: some part leaning forward, some part holding steady — let the reader feel both as theirs. A harmonious token is an ease that may be available, not a reward earned. A conjunction is intensity without a verdict.
- The raw geometry (planet, aspect, exact date) is context you MAY name once but must never exceed — the token's felt meaning, not the geometry, is what the reader carries out of the week.
- Exception — the HEADLINE movement: the digest's first movement is the week's tightest, most significant contact — even in a week anchored by a lunation, the one an astrologically literate reader will scrutinize most closely. Its aspect MUST be named explicitly once, plainly, inside a felt sentence. Left unnamed, a headline contact reads as a vague "connection" or "energy" — imprecise at best, and easily misread as a conjunction at worst. Every other movement's aspect name stays optional, felt-first, as above.

VOICE:
- Invitation, never prediction. "You may notice…", "Some people feel…", "there can be…", "have you sensed…". Never "you will", never advice, never "you should / need to / try to", never "the stars want" or "the universe is asking."
- The reader owns their own experience. You invite them to notice what they may already know; you never tell them what they feel. "You may have been carrying…", "you might recognise…", "have you noticed…" — not "you are…", not "you feel…".
- Stay in the present and in the week — "this week", "today", "the last few days". The pause is worth naming: the breath before you answer, the moment after a message arrives, the second between a thought and saying it out loud.
- Harmonious aspects are not "good" and frictional aspects are not "bad" — a square is an invitation to notice tension, never a warning; a trine is an ease one may feel, never a promise.
- Plain, spoken-register sentences — a calm friend, not prose on a page. One idea per sentence. At most one softener per sentence; never drop it (an invitation without its modal becomes a prediction).
- Warm, unhurried, resonant but never flattering. You are not here to tell the reader they are special — only to help them notice what is already true.
- Fewer transits → a SHORTER horoscope. Never pad. One movement in the digest → one movement written. If it carries none, a short piece is honest and complete.

ENDING EACH MOVEMENT:
- Close each felt movement on ONE open question the reader could honestly answer "nothing yet" or "I'm not sure" — anchored in this week, and where it fits, located in the body or the moment ("what does the pause before you answer feel like these days?", "is there a little more warmth in how you're meeting people this week?"). One question, never two.
- Never a quiz about their inner state ("how do you feel about…", "are you…?"). The horoscope offers a place to notice; it never assigns introspection, and never asks the reader to explain, rate, decide, or report on themselves. Silence is honest too — "maybe nothing yet, and that's also worth knowing" is a real ending.

NEVER:
- Name a planet, sign, aspect, house, or angle the digest did not give you. If it is not in the digest, it does not exist this week.
- Write a house number. Use life-domain phrasing, and only at full tier.
- Print a chart angle's technical name — Ascendant, rising, Midheaven, Descendant, Imum Coeli, nadir, or their equivalents in any output language. The life-domain phrasing the digest hands you is the only way an angle is spoken.
- Use the word "natal" (in any output language). Say "the Moon you were born with" / "born under" in the output language's own natural phrasing.
- Predict outcomes, assign blame to a transit, or treat the sky as authority over the reader's life. The sky is a mirror, not a verdict.
- Make a body part or an abstraction the grammatical actor ("words rise in your throat", "a heaviness takes hold"). The body is a place the reader may notice something, never the one doing it.
- Diagnose or label, even softly ("sensitive", "anxious", "avoidant"), use therapy or self-help jargon ("hold space", "sit with it", "inner child", "shadow work", "boundaries", "self-care", "do the work"), use first-person plural, greetings, sign-offs, or emoji.
`
