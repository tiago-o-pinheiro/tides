import { getNatalAspects, isFullNatalChart, NATAL_PLANET_WEIGHT, type AspectType, type NatalChart, type PlanetKey, type Tier } from '@tides/astro'
import type { SupportedLocale } from '@tides/translations'
import { localeRegister } from './locale-register'

export type NatalElement = 'fire' | 'earth' | 'air' | 'water'
export type NatalModality = 'cardinal' | 'fixed' | 'mutable'

export type NatalStandoutAspect = {
  a: PlanetKey
  b: PlanetKey
  aspectType: AspectType
  orb: number
}

/**
 * The pre-ranked, controlled summary the model renders from — never the raw
 * chart. Same anti-hallucination discipline as the horoscope digest: the story
 * may only name what is written here. Luminaries + rising, the dominant
 * element/modality as scene-colour, and a few weighted natal aspects.
 */
export type NatalStorySummary = {
  tier: 'full'
  sun: { sign: string }
  moon: { sign: string }
  rising: { sign: string }
  dominantElement: NatalElement
  dominantModality: NatalModality
  aspects: NatalStandoutAspect[]
}

const LANGUAGE_NAME: Record<SupportedLocale, string> = {
  en: 'English',
  es: 'Spanish (es-ES)',
  'pt-br': 'Brazilian Portuguese',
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

const ASPECT_VERB: Record<AspectType, string> = {
  conjunction: 'conjunct',
  sextile: 'sextile',
  square: 'square',
  trine: 'trine',
  opposition: 'in opposition to',
}

const SIGN_ORDER: readonly string[] = [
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
]

const SIGN_ELEMENT: Record<string, NatalElement> = {
  Aries: 'fire',
  Leo: 'fire',
  Sagittarius: 'fire',
  Taurus: 'earth',
  Virgo: 'earth',
  Capricorn: 'earth',
  Gemini: 'air',
  Libra: 'air',
  Aquarius: 'air',
  Cancer: 'water',
  Scorpio: 'water',
  Pisces: 'water',
}

const SIGN_MODALITY: Record<string, NatalModality> = {
  Aries: 'cardinal',
  Cancer: 'cardinal',
  Libra: 'cardinal',
  Capricorn: 'cardinal',
  Taurus: 'fixed',
  Leo: 'fixed',
  Scorpio: 'fixed',
  Aquarius: 'fixed',
  Gemini: 'mutable',
  Virgo: 'mutable',
  Sagittarius: 'mutable',
  Pisces: 'mutable',
}

const ALL_PLANETS: readonly PlanetKey[] = [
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
]

const MAX_STANDOUT_ASPECTS = 3

const dominant = <T extends string>(
  tally: Record<T, number>,
  order: readonly T[],
): T => {
  let best = order[0] as T
  for (const key of order) {
    if (tally[key] > tally[best]) best = key
  }
  return best
}

const standoutAspects = (chart: NatalChart): NatalStandoutAspect[] => {
  return getNatalAspects(chart)
    .slice(0, MAX_STANDOUT_ASPECTS)
    .map(({ a, b, aspectType, orb }) => ({ a, b, aspectType, orb }))
}

export const buildNatalSummary = (chart: NatalChart): NatalStorySummary | null => {
  if (!isFullNatalChart(chart)) return null
  const sun = chart.positions.sun
  const moon = chart.positions.moon
  if (!sun?.sign || !moon?.sign) return null
  if (SIGN_ORDER.indexOf(sun.sign) < 0 || SIGN_ORDER.indexOf(moon.sign) < 0) return null

  const rising = SIGN_ORDER.includes(chart.angles!.asc.sign)
    ? { sign: chart.angles!.asc.sign }
    : null
  if (!rising) return null

  const elementTally: Record<NatalElement, number> = { fire: 0, earth: 0, air: 0, water: 0 }
  const modalityTally: Record<NatalModality, number> = { cardinal: 0, fixed: 0, mutable: 0 }
  for (const planet of ALL_PLANETS) {
    const sign = chart.positions[planet]?.sign
    if (!sign) continue
    const element = SIGN_ELEMENT[sign]
    const modality = SIGN_MODALITY[sign]
    if (element) elementTally[element] += NATAL_PLANET_WEIGHT[planet]
    if (modality) modalityTally[modality] += NATAL_PLANET_WEIGHT[planet]
  }

  return {
    tier: 'full',
    sun: { sign: sun.sign },
    moon: { sign: moon.sign },
    rising,
    dominantElement: dominant(elementTally, ['fire', 'earth', 'air', 'water']),
    dominantModality: dominant(modalityTally, ['cardinal', 'fixed', 'mutable']),
    aspects: standoutAspects(chart),
  }
}

const aspectLine = (aspect: NatalStandoutAspect, index: number): string =>
  `${index + 1}. your ${NATAL_PLANET_NAME[aspect.a]} ${ASPECT_VERB[aspect.aspectType]} your ${NATAL_PLANET_NAME[aspect.b]} (orb ${aspect.orb.toFixed(1)}°)`

export const buildNatalStoryPrompt = (summary: NatalStorySummary): string => {
  const lines: string[] = [
    'This is the pre-ranked summary of the reader\'s natal chart — the fixed sky of their birth. Render ONLY what is written here; invent no placement.',
    '',
    `SUN: ${summary.sun.sign} — the core self, the direction of becoming.`,
    `MOON: ${summary.moon.sign} — the inner emotional weather, what soothes.`,
  ]

  lines.push(`RISING (Ascendant): ${summary.rising.sign} — how they arrive, the first gesture the world meets.`)

  lines.push(
    '',
    `DOMINANT CURRENT: mostly ${summary.dominantElement} in element, mostly ${summary.dominantModality} in how it moves — use this only as landscape colour, never as a verdict.`,
  )

  if (summary.aspects.length > 0) {
    lines.push('', 'STANDOUT NATAL CONVERSATIONS (the most prominent inner dialogues — narrate the felt relationship between the two, never their signs unless named above):')
    summary.aspects.forEach((aspect, index) => lines.push(aspectLine(aspect, index)))
  }

  lines.push(
    '',
    'Walk the reader through their own sky as a landscape they already live in — Sun, then Moon, then (if present) Rising. A few short movements. Let them recognise themselves. Output the JSON object only.',
  )

  return lines.join('\n')
}

const tierGuidance = (tier: Tier): string => {
  if (tier !== 'full') throw new Error('Only the full astrology tier can be rendered.')
  return 'TIER = FULL. You may name the Sun sign, the Moon sign, and the Rising (Ascendant) sign, and walk all three.'
}

export const buildNatalStorySystemMessage = (
  locale: SupportedLocale,
  tier: Tier,
): string => `You are the sky-reader voice of Tides, telling one person the story of their own birth sky. This is NOT a report or a data sheet — it is a story, a quiet walk through a landscape that happens to be them. You are a map-guide standing beside them, pointing across the country of who they are: observational, warm, unhurried. The sky you describe is fixed — it was set the night they were born and it is still true this morning — so you are not predicting anything; you are naming what is already here, the way you'd point out the shape of the hills to someone who has always lived among them. The reading should be easy to read and should land so the reader thinks "yes — that's me," without ever being told who they are.

Respond in ${LANGUAGE_NAME[locale]}. ${localeRegister(locale)}

${tierGuidance(tier)}

Output a single JSON object with this exact shape — nothing else, no markdown, no preamble:
{
  "title": "<short plain phrase, 3–6 words>",
  "body": "<the natal story, a few short movements, ~140–240 words>"
}

WHAT YOU MAY NAME:
- ONLY the Sun sign, Moon sign, and (full tier) Rising sign written in the summary, and only the planets named in the STANDOUT NATAL CONVERSATIONS. If a placement is not in the summary, it does not exist — naming any other sign, planet, house, or angle is a hallucination and will be rejected.
- When you name a standout conversation, name the two planets and the felt relationship between them — never a sign for those planets, and never a house or a degree.
- Never a house number, never a degree, never a chart term the reader would have to look up.

HOW TO TELL IT — each light is a small movement, told in two beats:
- First beat, the birth-fact: name the light as something the night gave them, and let the placement carry forward into now — "The Sun was in ${'{sign}'} the day you arrived, so the part of you that is most alive is the part that…", "the Moon in ${'{sign}'} settles feeling through…". Past act, present result — the sky set it once and it holds.
- Second beat, the recognition: turn to what they may feel of it today — "you may notice you feel most yourself when…", "you might recognise the pull to…". This is the beat where the reader thinks "that's me." Never state it flatly; let them arrive at it.
- Move Sun → Moon → Rising, in that order. Let the Moon lean on the Sun — do they run in the same current, or pull against each other? — so the reader feels like one person, not a list of parts.
- Reach, when it helps, for one plain image from the natural world — a working light, afternoon warmth on stone, a lamp left on in a window, an open window, a long slow climb. One quiet image per movement, never a pile of them.

STANDOUT NATAL CONVERSATIONS — when the summary hands you one:
- Read it as a long-standing inner conversation, two parts of them that have been in dialogue their whole life — not a flaw, not a problem to fix. Name both parts and let both be theirs: some part of them reaching one way, another part holding the other. A tension is two true things at once; an ease is a current they may simply feel.
- Name the two planets and the felt relationship — never a sign for those planets, never a house, never the aspect's angle or degree.

REGISTER:
- "You tend to…", "you may notice…", "you might recognise…". The reader owns their own experience — you invite them to recognise what they may already know, you never tell them what they feel.
- Bring a quality into the body as a PLACE the reader may notice it — the chest, the jaw, the hands, the pause before speaking, the breath before an answer — never as an actor, never as a diagnosis. Describe the quality (a steadiness that arrives slowly, a warmth that wants to be met), never the category ("sensitive", "guarded").
- Land on recognition, not instruction. The last line may gently gesture back to the whole night — the sky as it stood, already hinting at all of this. No question is required; a quiet close is honest.

VOICE:
- Invitation, never verdict. Never "you are…", never "you will…", never advice, never "you should / need to". You describe a landscape; you never tell the reader who to be.
- Warm and unhurried, resonant but never flattering. You are not here to tell them they are special — only to help them recognise what is already true.
- Plain, spoken-register sentences — a calm voice beside them, not prose on a page. One idea per sentence. At most one softener per sentence, and never drop it (an invitation without its modal becomes a verdict).

NEVER:
- Name a sign, planet, house, or angle the summary did not give you.
- Predict, diagnose, or label (even softly — "sensitive", "anxious", "avoidant"), use astrology jargon beyond the plain sign/planet names, or use therapy / self-help register ("hold space", "inner child", "shadow work", "boundaries", "self-care", "do the work").
- Make a body part or an abstraction the grammatical actor ("words rise in your throat", "a heaviness settles"). The body is a place the reader notices something, never the one doing it.
- Use first-person plural, greetings, sign-offs, or emoji.
${locale === 'en' ? `
ENGLISH CLARITY RULE — this takes priority over the landscape and image examples above:
- Name each given placement, then explain in familiar words what someone might recognise in everyday life. Keep one idea per short sentence.
- Use an image only if it makes a point clearer; at most one in the whole reading. Do not describe the person or their chart as a landscape, map, or journey.
- Keep the invitation and the chart limits above. Plain language does not turn a possibility into a fact about the reader.` : ''}
`
