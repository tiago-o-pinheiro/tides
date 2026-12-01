import { describe, expect, it } from 'vitest'
import { getCopy } from '../../get-copy'
import { getInsightTemplate } from '../../get-template'
import { aspectArchetypes } from '../aspect-archetypes'
import {
  transitAspectSunMoonConjunction,
  transitAspectSunMoonOpposition,
  transitAspectSunMoonSextile,
  transitAspectSunMoonSquare,
  transitAspectSunMoonTrine,
} from './sun-moon'
import {
  transitAspectSunVenusConjunction,
  transitAspectSunVenusOpposition,
  transitAspectSunVenusSextile,
  transitAspectSunVenusSquare,
  transitAspectSunVenusTrine,
} from './sun-venus'
import {
  transitAspectMoonSunConjunction,
  transitAspectMoonSunOpposition,
  transitAspectMoonSunSextile,
  transitAspectMoonSunSquare,
  transitAspectMoonSunTrine,
} from './moon-sun'
import {
  transitAspectMoonVenusConjunction,
  transitAspectMoonVenusOpposition,
  transitAspectMoonVenusSextile,
  transitAspectMoonVenusSquare,
  transitAspectMoonVenusTrine,
} from './moon-venus'
import {
  transitAspectVenusSunConjunction,
  transitAspectVenusSunOpposition,
  transitAspectVenusSunSextile,
  transitAspectVenusSunSquare,
  transitAspectVenusSunTrine,
} from './venus-sun'

const SUN_MERCURY_AXIS_APPLYING =
  "The Sun is nearing a strong angle with your Mercury this week. There may be more overlap or contrast between how you present yourself and what you say. You may speak more plainly than intended. What's been waiting to be said this week?"
const SUN_MERCURY_AXIS_SEPARATING =
  "The strong angle between the Sun and your Mercury has passed. You may still notice overlap or contrast between how you present yourself and what you say. You may notice where your words and your public self differed. What did you finally let yourself say this week?"
const SUN_MERCURY_TENSION_APPLYING =
  "The Sun is approaching a tense angle with your Mercury this week. It may be harder to balance how you present yourself and what you say. Your words may not come as easily as usual. What have you found harder to put into words this week?"
const SUN_MERCURY_TENSION_SEPARATING =
  "The tense angle between the Sun and your Mercury has passed. Any strain between how you present yourself and what you say may be easing. You may now find words for a recent mismatch. What feels clearer to you now than it did a few days ago?"
const SUN_MERCURY_FLOW_APPLYING =
  "The Sun is approaching an easy angle with your Mercury this week. How you present yourself and what you say may work together more easily. Your thoughts may be easier to express openly. What have you found easy to say lately that usually takes more effort?"
const SUN_MERCURY_FLOW_SEPARATING =
  "The easy angle between the Sun and your Mercury has passed. You may still notice that how you present yourself and what you say worked together. A recent conversation may still feel useful. What sentence from the last few days do you want to keep close?"

const SUN_VENUS_TENSION_APPLYING =
  "The Sun is approaching a tense angle with your Venus this week. It may be harder to balance how you present yourself and what you enjoy. You may notice a gap between what is offered and what you like. Has anything felt harder to enjoy than usual these days?"
const SUN_VENUS_TENSION_SEPARATING =
  "The tense angle between the Sun and your Venus has passed. Any strain between how you present yourself and what you enjoy may be easing. You may better understand why something felt less enjoyable. Has this difference left anything clearer about your own taste?"

const SUN_MARS_AXIS_APPLYING =
  "The Sun is nearing a strong angle with your Mars this week. There may be more overlap or contrast between how you present yourself and your urge to act. You may feel ready to make a move. Is there something you feel ready to do this week?"
const SUN_MARS_AXIS_SEPARATING =
  "The strong angle between the Sun and your Mars has passed. You may still notice overlap or contrast between how you present yourself and your urge to act. You may still feel the effect of a recent decision. Did you finally do anything this week that you'd been quietly ready to do for a while?"
const SUN_MARS_TENSION_APPLYING =
  "The Sun is approaching a tense angle with your Mars this week. It may be harder to balance how you present yourself and your urge to act. You may want to act but feel held back. Where have you felt pulled to act and held back at once these days?"
const SUN_MARS_TENSION_SEPARATING =
  "The tense angle between the Sun and your Mars has passed. Any strain between how you present yourself and your urge to act may be easing. You may feel less pressure to act. Has the pressure to act changed this week?"
const SUN_MARS_FLOW_APPLYING =
  "The Sun is approaching an easy angle with your Mars this week. How you present yourself and your urge to act may work together more easily. It may be easier to follow through on an intention. Has something been easier to start than you expected?"
const SUN_MARS_FLOW_SEPARATING =
  "The easy angle between the Sun and your Mars has passed. You may still notice that how you present yourself and your urge to act worked together. Something you started may continue with less effort. Did you do anything these past few days that didn't need talking yourself into?"

const SUN_ASC_AXIS_APPLYING =
  "The Sun is nearing a strong angle with your Ascendant this week. There may be more overlap or contrast between how you present yourself and the first impression you give. You may notice how people respond when you meet them. Has anyone responded to you differently than you expected this week?"
const SUN_ASC_AXIS_SEPARATING =
  "The strong angle between the Sun and your Ascendant has passed. You may still notice overlap or contrast between how you present yourself and the first impression you give. A recent first impression may still be on your mind. Did someone respond to you differently than you expected when you met?"
const SUN_ASC_TENSION_APPLYING =
  "The Sun is approaching a tense angle with your Ascendant this week. It may be harder to balance how you present yourself and the first impression you give. You may feel out of step with how others see you. Has it been harder to present yourself naturally this week?"
const SUN_ASC_TENSION_SEPARATING =
  "The tense angle between the Sun and your Ascendant has passed. Any strain between how you present yourself and the first impression you give may be easing. You may understand a recent awkward encounter better. Do you understand what felt awkward about a recent meeting?"
const SUN_ASC_FLOW_APPLYING =
  "The Sun is approaching an easy angle with your Ascendant this week. How you present yourself and the first impression you give may work together more easily. It may feel easier to present yourself naturally. Has it felt easier to be yourself when meeting people this week?"
const SUN_ASC_FLOW_SEPARATING =
  "The easy angle between the Sun and your Ascendant has passed. You may still notice that how you present yourself and the first impression you give worked together. You may remember a recent meeting where you felt at ease. What helped you feel comfortable?"

const SUN_MC_AXIS_APPLYING =
  "The Sun is nearing a strong angle with your Midheaven this week. There may be more overlap or contrast between how you present yourself and your work or public role. Your direction may draw more attention. Has anything about your direction, or what's grounding you, been getting more notice than usual lately?"
const SUN_MC_AXIS_SEPARATING =
  "The strong angle between the Sun and your Midheaven has passed. You may still notice overlap or contrast between how you present yourself and your work or public role. You may still be thinking about how others saw your work. Has your direction become clearer in the last few days?"
const SUN_MC_TENSION_APPLYING =
  "The Sun is approaching a tense angle with your Midheaven this week. It may be harder to balance how you present yourself and your work or public role. Your public role may not match what you want. Has your sense of direction felt harder to hold steady this week?"
const SUN_MC_TENSION_SEPARATING =
  "The tense angle between the Sun and your Midheaven has passed. Any strain between how you present yourself and your work or public role may be easing. A recent mismatch at work may be easier to understand. Has anything become clearer about what you actually want your work to mean?"
const SUN_MC_FLOW_APPLYING =
  "The Sun is approaching an easy angle with your Midheaven this week. How you present yourself and your work or public role may work together more easily. Your work may feel more in line with your goals. Has your work felt closer to what you want lately?"
const SUN_MC_FLOW_SEPARATING =
  "The easy angle between the Sun and your Midheaven has passed. You may still notice that how you present yourself and your work or public role worked together. A recent choice at work may still feel right. Has your work, these last few days, felt any closer to what you actually want it to be?"

describe('[catalog/aspect-archetypes] sun__mercury byte-exact (cells 1–6)', () => {
  it('Given sun__mercury.axis, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.sun__mercury?.axis?.applying?.en).toBe(SUN_MERCURY_AXIS_APPLYING)
    expect(aspectArchetypes.sun__mercury?.axis?.separating?.en).toBe(SUN_MERCURY_AXIS_SEPARATING)
  })

  it('Given sun__mercury.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.sun__mercury?.tension?.applying?.en).toBe(SUN_MERCURY_TENSION_APPLYING)
    expect(aspectArchetypes.sun__mercury?.tension?.separating?.en).toBe(SUN_MERCURY_TENSION_SEPARATING)
  })

  it('Given sun__mercury.flow, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.sun__mercury?.flow?.applying?.en).toBe(SUN_MERCURY_FLOW_APPLYING)
    expect(aspectArchetypes.sun__mercury?.flow?.separating?.en).toBe(SUN_MERCURY_FLOW_SEPARATING)
  })
})

describe('[catalog/aspect-archetypes] sun__venus tension byte-exact (cells 7–8)', () => {
  it('Given sun__venus.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.sun__venus?.tension?.applying?.en).toBe(SUN_VENUS_TENSION_APPLYING)
    expect(aspectArchetypes.sun__venus?.tension?.separating?.en).toBe(SUN_VENUS_TENSION_SEPARATING)
  })

  it('Given sun__venus axis and flow, archetype-level slots should be absent (bespoke owns them in Batch A)', () => {
    expect(aspectArchetypes.sun__venus?.axis).toBeUndefined()
    expect(aspectArchetypes.sun__venus?.flow).toBeUndefined()
  })
})

describe('[catalog/aspect-archetypes] sun__mars byte-exact (cells 9–14)', () => {
  it('Given sun__mars.axis, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.sun__mars?.axis?.applying?.en).toBe(SUN_MARS_AXIS_APPLYING)
    expect(aspectArchetypes.sun__mars?.axis?.separating?.en).toBe(SUN_MARS_AXIS_SEPARATING)
  })

  it('Given sun__mars.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.sun__mars?.tension?.applying?.en).toBe(SUN_MARS_TENSION_APPLYING)
    expect(aspectArchetypes.sun__mars?.tension?.separating?.en).toBe(SUN_MARS_TENSION_SEPARATING)
  })

  it('Given sun__mars.flow, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.sun__mars?.flow?.applying?.en).toBe(SUN_MARS_FLOW_APPLYING)
    expect(aspectArchetypes.sun__mars?.flow?.separating?.en).toBe(SUN_MARS_FLOW_SEPARATING)
  })
})

describe('[catalog/aspect-archetypes] sun__asc byte-exact (cells 15–20, Full only)', () => {
  it('Given sun__asc.axis, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.sun__asc?.axis?.applying?.en).toBe(SUN_ASC_AXIS_APPLYING)
    expect(aspectArchetypes.sun__asc?.axis?.separating?.en).toBe(SUN_ASC_AXIS_SEPARATING)
  })

  it('Given sun__asc.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.sun__asc?.tension?.applying?.en).toBe(SUN_ASC_TENSION_APPLYING)
    expect(aspectArchetypes.sun__asc?.tension?.separating?.en).toBe(SUN_ASC_TENSION_SEPARATING)
  })

  it('Given sun__asc.flow, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.sun__asc?.flow?.applying?.en).toBe(SUN_ASC_FLOW_APPLYING)
    expect(aspectArchetypes.sun__asc?.flow?.separating?.en).toBe(SUN_ASC_FLOW_SEPARATING)
  })
})

describe('[catalog/aspect-archetypes] sun__mc byte-exact (cells 21–26, Full only)', () => {
  it('Given sun__mc.axis, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.sun__mc?.axis?.applying?.en).toBe(SUN_MC_AXIS_APPLYING)
    expect(aspectArchetypes.sun__mc?.axis?.separating?.en).toBe(SUN_MC_AXIS_SEPARATING)
  })

  it('Given sun__mc.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.sun__mc?.tension?.applying?.en).toBe(SUN_MC_TENSION_APPLYING)
    expect(aspectArchetypes.sun__mc?.tension?.separating?.en).toBe(SUN_MC_TENSION_SEPARATING)
  })

  it('Given sun__mc.flow, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.sun__mc?.flow?.applying?.en).toBe(SUN_MC_FLOW_APPLYING)
    expect(aspectArchetypes.sun__mc?.flow?.separating?.en).toBe(SUN_MC_FLOW_SEPARATING)
  })
})

describe('[getCopy] sun__mercury archetype round-trip (Full tier)', () => {
  it('Given Sun → Mercury conjunction at full + applying, should return SUN_MERCURY_AXIS_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-sun-mercury-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(SUN_MERCURY_AXIS_APPLYING)
  })

  it('Given Sun → Mercury opposition at full + separating, should return SUN_MERCURY_AXIS_SEPARATING (axis sharing)', () => {
    const t = getInsightTemplate('transit-aspect-sun-mercury-opposition')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(SUN_MERCURY_AXIS_SEPARATING)
  })

  it('Given Sun → Mercury square at full + applying, should return SUN_MERCURY_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-sun-mercury-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(SUN_MERCURY_TENSION_APPLYING)
  })

  it('Given Sun → Mercury square at full + separating, should return SUN_MERCURY_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-sun-mercury-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(SUN_MERCURY_TENSION_SEPARATING)
  })

  it('Given Sun → Mercury sextile at full + applying, should return SUN_MERCURY_FLOW_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-sun-mercury-sextile')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(SUN_MERCURY_FLOW_APPLYING)
  })

  it('Given Sun → Mercury trine at full + separating, should return SUN_MERCURY_FLOW_SEPARATING (flow sharing)', () => {
    const t = getInsightTemplate('transit-aspect-sun-mercury-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(SUN_MERCURY_FLOW_SEPARATING)
  })
})

describe('[getCopy] sun__venus square archetype round-trip (Full tier)', () => {
  it('Given Sun → Venus square at full + applying, should return SUN_VENUS_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-sun-venus-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(SUN_VENUS_TENSION_APPLYING)
  })

  it('Given Sun → Venus square at full + separating, should return SUN_VENUS_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-sun-venus-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(SUN_VENUS_TENSION_SEPARATING)
  })

  it('Given the same Sun → Venus square at full + applying, should return SUN_VENUS_TENSION_APPLYING (Venus is a personal-planet target — full copy active)', () => {
    const t = getInsightTemplate('transit-aspect-sun-venus-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(SUN_VENUS_TENSION_APPLYING)
  })
})

describe('[getCopy] sun__mars archetype round-trip (Full tier)', () => {
  it('Given Sun → Mars conjunction at full + applying, should return SUN_MARS_AXIS_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-sun-mars-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(SUN_MARS_AXIS_APPLYING)
  })

  it('Given Sun → Mars opposition at full + separating, should return SUN_MARS_AXIS_SEPARATING (axis sharing)', () => {
    const t = getInsightTemplate('transit-aspect-sun-mars-opposition')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(SUN_MARS_AXIS_SEPARATING)
  })

  it('Given Sun → Mars square at full + applying, should return SUN_MARS_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-sun-mars-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(SUN_MARS_TENSION_APPLYING)
  })

  it('Given Sun → Mars square at full + separating, should return SUN_MARS_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-sun-mars-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(SUN_MARS_TENSION_SEPARATING)
  })

  it('Given Sun → Mars sextile at full + applying, should return SUN_MARS_FLOW_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-sun-mars-sextile')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(SUN_MARS_FLOW_APPLYING)
  })

  it('Given Sun → Mars trine at full + separating, should return SUN_MARS_FLOW_SEPARATING (flow sharing)', () => {
    const t = getInsightTemplate('transit-aspect-sun-mars-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(SUN_MARS_FLOW_SEPARATING)
  })
})

describe('[getCopy] sun__asc archetype round-trip (Full tier only)', () => {
  it('Given Sun → Asc conjunction at full + applying, should return SUN_ASC_AXIS_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-sun-asc-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(SUN_ASC_AXIS_APPLYING)
  })

  it('Given Sun → Asc opposition at full + separating, should return SUN_ASC_AXIS_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-sun-asc-opposition')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(SUN_ASC_AXIS_SEPARATING)
  })

  it('Given Sun → Asc square at full + applying, should return SUN_ASC_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-sun-asc-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(SUN_ASC_TENSION_APPLYING)
  })

  it('Given Sun → Asc square at full + separating, should return SUN_ASC_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-sun-asc-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(SUN_ASC_TENSION_SEPARATING)
  })

  it('Given Sun → Asc sextile at full + applying, should return SUN_ASC_FLOW_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-sun-asc-sextile')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(SUN_ASC_FLOW_APPLYING)
  })

  it('Given Sun → Asc trine at full + separating, should return SUN_ASC_FLOW_SEPARATING (flow sharing)', () => {
    const t = getInsightTemplate('transit-aspect-sun-asc-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(SUN_ASC_FLOW_SEPARATING)
  })
})

describe('[getCopy] sun__mc archetype round-trip (Full tier only)', () => {
  it('Given Sun → MC conjunction at full + applying, should return SUN_MC_AXIS_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-sun-mc-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(SUN_MC_AXIS_APPLYING)
  })

  it('Given Sun → MC opposition at full + separating, should return SUN_MC_AXIS_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-sun-mc-opposition')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(SUN_MC_AXIS_SEPARATING)
  })

  it('Given Sun → MC square at full + applying, should return SUN_MC_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-sun-mc-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(SUN_MC_TENSION_APPLYING)
  })

  it('Given Sun → MC square at full + separating, should return SUN_MC_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-sun-mc-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(SUN_MC_TENSION_SEPARATING)
  })

  it('Given Sun → MC sextile at full + applying, should return SUN_MC_FLOW_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-sun-mc-sextile')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(SUN_MC_FLOW_APPLYING)
  })

  it('Given Sun → MC trine at full + separating, should return SUN_MC_FLOW_SEPARATING (flow sharing)', () => {
    const t = getInsightTemplate('transit-aspect-sun-mc-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(SUN_MC_FLOW_SEPARATING)
  })
})

describe('[getCopy] historical lower tiers are rejected for sun angles', () => {
  const ASC_TEMPLATE_IDS = [
    'transit-aspect-sun-asc-conjunction',
    'transit-aspect-sun-asc-opposition',
    'transit-aspect-sun-asc-square',
    'transit-aspect-sun-asc-sextile',
    'transit-aspect-sun-asc-trine',
  ]

  const MC_TEMPLATE_IDS = [
    'transit-aspect-sun-mc-conjunction',
    'transit-aspect-sun-mc-opposition',
    'transit-aspect-sun-mc-square',
    'transit-aspect-sun-mc-sextile',
    'transit-aspect-sun-mc-trine',
  ]

  it('Given any Sun → Asc template at half + applying, getCopy should return undefined', () => {
    for (const id of ASC_TEMPLATE_IDS) {
      const t = getInsightTemplate(id)!
      expect(getCopy(t, 'half', 'en', { phase: 'applying' })).toBeUndefined()
    }
  })

  it('Given any Sun → Asc template at half + separating, getCopy should return undefined', () => {
    for (const id of ASC_TEMPLATE_IDS) {
      const t = getInsightTemplate(id)!
      expect(getCopy(t, 'half', 'en', { phase: 'separating' })).toBeUndefined()
    }
  })

  it('Given any Sun → MC template at half + applying, getCopy should return undefined', () => {
    for (const id of MC_TEMPLATE_IDS) {
      const t = getInsightTemplate(id)!
      expect(getCopy(t, 'half', 'en', { phase: 'applying' })).toBeUndefined()
    }
  })

  it('Given any Sun → MC template at half + separating, getCopy should return undefined', () => {
    for (const id of MC_TEMPLATE_IDS) {
      const t = getInsightTemplate(id)!
      expect(getCopy(t, 'half', 'en', { phase: 'separating' })).toBeUndefined()
    }
  })
})

describe('[getCopy] archetype family sharing — axis (conjunction == opposition per pair)', () => {
  it('Given Sun → Mercury, conjunction.applying === opposition.applying === axis archetype', () => {
    const conj = getCopy(getInsightTemplate('transit-aspect-sun-mercury-conjunction')!, 'full', 'en', { phase: 'applying' })
    const opp = getCopy(getInsightTemplate('transit-aspect-sun-mercury-opposition')!, 'full', 'en', { phase: 'applying' })
    expect(conj).toBe(SUN_MERCURY_AXIS_APPLYING)
    expect(opp).toBe(SUN_MERCURY_AXIS_APPLYING)
    expect(conj).toBe(opp)
  })

  it('Given Sun → Mars, conjunction.separating === opposition.separating === axis archetype', () => {
    const conj = getCopy(getInsightTemplate('transit-aspect-sun-mars-conjunction')!, 'full', 'en', { phase: 'separating' })
    const opp = getCopy(getInsightTemplate('transit-aspect-sun-mars-opposition')!, 'full', 'en', { phase: 'separating' })
    expect(conj).toBe(SUN_MARS_AXIS_SEPARATING)
    expect(opp).toBe(SUN_MARS_AXIS_SEPARATING)
    expect(conj).toBe(opp)
  })

  it('Given Sun → Asc, conjunction.applying === opposition.applying === axis archetype (Full tier)', () => {
    const conj = getCopy(getInsightTemplate('transit-aspect-sun-asc-conjunction')!, 'full', 'en', { phase: 'applying' })
    const opp = getCopy(getInsightTemplate('transit-aspect-sun-asc-opposition')!, 'full', 'en', { phase: 'applying' })
    expect(conj).toBe(SUN_ASC_AXIS_APPLYING)
    expect(opp).toBe(SUN_ASC_AXIS_APPLYING)
    expect(conj).toBe(opp)
  })

  it('Given Sun → MC, conjunction.separating === opposition.separating === axis archetype (Full tier)', () => {
    const conj = getCopy(getInsightTemplate('transit-aspect-sun-mc-conjunction')!, 'full', 'en', { phase: 'separating' })
    const opp = getCopy(getInsightTemplate('transit-aspect-sun-mc-opposition')!, 'full', 'en', { phase: 'separating' })
    expect(conj).toBe(SUN_MC_AXIS_SEPARATING)
    expect(opp).toBe(SUN_MC_AXIS_SEPARATING)
    expect(conj).toBe(opp)
  })
})

describe('[getCopy] archetype family sharing — flow (sextile == trine per pair)', () => {
  it('Given Sun → Mercury, sextile.applying === trine.applying === flow archetype', () => {
    const sex = getCopy(getInsightTemplate('transit-aspect-sun-mercury-sextile')!, 'full', 'en', { phase: 'applying' })
    const tri = getCopy(getInsightTemplate('transit-aspect-sun-mercury-trine')!, 'full', 'en', { phase: 'applying' })
    expect(sex).toBe(SUN_MERCURY_FLOW_APPLYING)
    expect(tri).toBe(SUN_MERCURY_FLOW_APPLYING)
    expect(sex).toBe(tri)
  })

  it('Given Sun → Mars, sextile.separating === trine.separating === flow archetype', () => {
    const sex = getCopy(getInsightTemplate('transit-aspect-sun-mars-sextile')!, 'full', 'en', { phase: 'separating' })
    const tri = getCopy(getInsightTemplate('transit-aspect-sun-mars-trine')!, 'full', 'en', { phase: 'separating' })
    expect(sex).toBe(SUN_MARS_FLOW_SEPARATING)
    expect(tri).toBe(SUN_MARS_FLOW_SEPARATING)
    expect(sex).toBe(tri)
  })
})

const B7_SUN_VENUS_AXIS_APPLYING_BESPOKE =
  "The Sun is approaching your Venus this week. How you present yourself may come together with what you value. Is there something you enjoy and want to share?"
const SUN_VENUS_OPPOSITION_SEPARATING_BESPOKE =
  "The Sun has passed an opposition to your Venus. A mismatch between what you showed and what you wanted may be easing. Are your preferences any clearer now?"
const B19_SUN_VENUS_FLOW_APPLYING_BESPOKE =
  "The Sun is approaching an easy angle with your Venus. It may become easier to show what you enjoy. Has anything pleasant caught your attention lately?"
const B20_SUN_VENUS_FLOW_SEPARATING_BESPOKE =
  "The Sun has passed an easy angle with your Venus. The moment of greatest ease in showing what you enjoy is behind you. What simple pleasure do you remember from the last few days?"

describe('[catalog/transit-aspect-to-natal] Batch A regression — Sun → Venus bespoke unchanged after Batch B wire', () => {
  it('Given Sun → Venus conjunction at full + applying, should still return B7 bespoke (not the archetype tension applying)', () => {
    const t = transitAspectSunVenusConjunction
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(B7_SUN_VENUS_AXIS_APPLYING_BESPOKE)
  })

  it('Given Sun → Venus opposition at full + separating, should return the opposition bespoke', () => {
    const t = transitAspectSunVenusOpposition
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(SUN_VENUS_OPPOSITION_SEPARATING_BESPOKE)
  })

  it('Given Sun → Venus sextile at full + applying, should still return B19 bespoke', () => {
    const t = transitAspectSunVenusSextile
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(B19_SUN_VENUS_FLOW_APPLYING_BESPOKE)
  })

  it('Given Sun → Venus trine at full + separating, should still return B20 bespoke (flow sharing within bespoke)', () => {
    const t = transitAspectSunVenusTrine
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(B20_SUN_VENUS_FLOW_SEPARATING_BESPOKE)
  })

  it('Given the Sun → Venus square template, the bespoke `copy` field should be empty (archetype takes over)', () => {
    expect(transitAspectSunVenusSquare.copy).toEqual({})
  })
})

const B1_SUN_MOON_AXIS_APPLYING_BESPOKE =
  "The Sun is approaching your Moon this week. How you present yourself and what you feel may come together. Have you noticed any change between what you do and what you feel?"
const B9_SUN_MOON_TENSION_APPLYING_BESPOKE =
  "The Sun is approaching a tense angle with your Moon. What you do may clash with what you feel, and that tension may grow. Have you noticed a mismatch this week?"
const B13_SUN_MOON_FLOW_APPLYING_BESPOKE =
  "The Sun is approaching an easy angle with your Moon. It may become easier to act in line with what you feel. Has anything felt simpler this week?"
const B1_SUN_MOON_OPPOSITION_APPLYING_BESPOKE =
  "The Sun is approaching an opposition to your Moon. How you present yourself may differ from what you feel. Is there a difference between the two today?"

describe('[catalog/transit-aspect-to-natal] Batch A regression — Sun → Moon bespoke unchanged at every aspect', () => {
  it('Given Sun → Moon conjunction at full + applying, should still return B1 bespoke', () => {
    const t = transitAspectSunMoonConjunction
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(B1_SUN_MOON_AXIS_APPLYING_BESPOKE)
  })

  it('Given Sun → Moon opposition at full + applying, should still return B1 bespoke (axis sharing)', () => {
    const t = transitAspectSunMoonOpposition
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(B1_SUN_MOON_OPPOSITION_APPLYING_BESPOKE)
  })

  it('Given Sun → Moon square at full + applying, should still return B9 bespoke (tension is unique to square)', () => {
    const t = transitAspectSunMoonSquare
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(B9_SUN_MOON_TENSION_APPLYING_BESPOKE)
  })

  it('Given Sun → Moon sextile at full + applying, should still return B13 bespoke', () => {
    const t = transitAspectSunMoonSextile
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(B13_SUN_MOON_FLOW_APPLYING_BESPOKE)
  })

  it('Given Sun → Moon trine at full + applying, should still return B13 bespoke (flow sharing)', () => {
    const t = transitAspectSunMoonTrine
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(B13_SUN_MOON_FLOW_APPLYING_BESPOKE)
  })

  it('Given the Sun → Moon pair, archetype data should NOT carry a sun__moon entry (bespoke owns every cell)', () => {
    expect(aspectArchetypes.sun__moon).toBeUndefined()
  })
})

describe('[getCopy] archetype PT-BR verbatim through the registry', () => {
  it('Given Sun → Mercury conjunction at full + applying in pt-br, should return the PT-BR string verbatim', () => {
    const t = getInsightTemplate('transit-aspect-sun-mercury-conjunction')!
    expect(getCopy(t, 'full', 'pt-br', { phase: 'applying' })).toBe(
      'O Sol se aproxima de um aspecto com seu Mercúrio. Talvez você perceba com mais clareza a relação entre sua forma de se mostrar e o que você diz. Nesta semana, o que você diz combina com a forma como se apresenta?',
    )
  })

  it('Given Sun → MC trine at full + separating in pt-br, should return the PT-BR string verbatim', () => {
    const t = getInsightTemplate('transit-aspect-sun-mc-trine')!
    expect(getCopy(t, 'full', 'pt-br', { phase: 'separating' })).toBe(
      'O ângulo harmonioso entre o Sol e seu Meio-Céu já passou. Talvez você ainda perceba mais facilidade entre sua forma de se mostrar e seu rumo no trabalho ou no mundo nesta semana. Houve algum momento em que seu esforço foi visto como gostaria?',
    )
  })
})

const MOON_SUN_TENSION_APPLYING =
  "The Moon is approaching a tense angle with your Sun today. It may be harder to balance how you feel and how you present yourself. Your feelings may not match how you appear. What have you found a little harder to settle into today?"
const MOON_SUN_TENSION_SEPARATING =
  "The tense angle between the Moon and your Sun has passed. Any strain between how you feel and how you present yourself may be easing. You may understand a recent mismatch better. What did you catch about yourself today that you weren't expecting?"

const MOON_MERCURY_AXIS_APPLYING =
  "The Moon is nearing a strong angle with your Mercury today. There may be more overlap or contrast between how you feel and what you say. You may say how you feel before planning to. Is there a feeling you want to put into words today?"
const MOON_MERCURY_AXIS_SEPARATING =
  "The strong angle between the Moon and your Mercury has passed. You may still notice overlap or contrast between how you feel and what you say. A recent comment may tell you something about your mood. What did you catch yourself saying earlier today?"
const MOON_MERCURY_TENSION_APPLYING =
  "The Moon is approaching a tense angle with your Mercury today. It may be harder to balance how you feel and what you say. You may need more time to find the right words. What's felt harder to put into words today?"
const MOON_MERCURY_TENSION_SEPARATING =
  "The tense angle between the Moon and your Mercury has passed. Any strain between how you feel and what you say may be easing. You may now find better words for a feeling. What feels clearer to you now than it did earlier today?"
const MOON_MERCURY_FLOW_APPLYING =
  "The Moon is approaching an easy angle with your Mercury today. How you feel and what you say may work together more easily. You may find the words for a feeling quickly. What's come easily to say today that usually takes more effort?"
const MOON_MERCURY_FLOW_SEPARATING =
  "The easy angle between the Moon and your Mercury has passed. You may still notice that how you feel and what you say worked together. Something you said earlier may still ring true. Is there something you said earlier that still feels true?"

const MOON_VENUS_AXIS_APPLYING =
  "The Moon is nearing a strong angle with your Venus today. There may be more overlap or contrast between how you feel and what you enjoy. You may notice what appeals to you emotionally. What's caught your eye today that you weren't quite expecting?"
const MOON_VENUS_AXIS_SEPARATING =
  "The strong angle between the Moon and your Venus has passed. You may still notice overlap or contrast between how you feel and what you enjoy. A small pleasure may still be on your mind. What did you notice as pleasing that you might otherwise have walked past?"
const MOON_VENUS_TENSION_APPLYING =
  "The Moon is approaching a tense angle with your Venus today. It may be harder to balance how you feel and what you enjoy. What feels comforting may not be what you want. What's felt harder to enjoy today?"
const MOON_VENUS_TENSION_SEPARATING =
  "The tense angle between the Moon and your Venus has passed. Any strain between how you feel and what you enjoy may be easing. You may now know better what you wanted to enjoy. What feels clearer now about what you actually wanted to enjoy today?"

const MOON_MARS_AXIS_APPLYING =
  "The Moon is nearing a strong angle with your Mars today. There may be more overlap or contrast between how you feel and your urge to act. A feeling may make you want to do something. Is there something you want to do today?"
const MOON_MARS_AXIS_SEPARATING =
  "The strong angle between the Moon and your Mars has passed. You may still notice overlap or contrast between how you feel and your urge to act. A recent action may still affect your mood. Did you do anything earlier today that you'd been quietly ready to do?"
const MOON_MARS_TENSION_APPLYING =
  "The Moon is approaching a tense angle with your Mars today. It may be harder to balance how you feel and your urge to act. You may feel restless without knowing what to do. Do you feel like acting without knowing where to start?"
const MOON_MARS_TENSION_SEPARATING =
  "The tense angle between the Moon and your Mars has passed. Any strain between how you feel and your urge to act may be easing. The urge to act may be settling. What has shifted in you today that doesn't need to become a plan right away?"
const MOON_MARS_FLOW_APPLYING =
  "The Moon is approaching an easy angle with your Mars today. How you feel and your urge to act may work together more easily. Acting on a feeling may take less effort. What's moved today with less push than you expected?"
const MOON_MARS_FLOW_SEPARATING =
  "The easy angle between the Moon and your Mars has passed. You may still notice that how you feel and your urge to act worked together. Something you did earlier may still feel worthwhile. Did you do anything earlier today that didn't need talking yourself into?"

const MOON_ASC_AXIS_APPLYING =
  "The Moon is nearing a strong angle with your Ascendant today. There may be more overlap or contrast between how you feel and the first impression you give. Your mood may show when you meet people. Has your mood been visible to others today?"
const MOON_ASC_AXIS_SEPARATING =
  "The strong angle between the Moon and your Ascendant has passed. You may still notice overlap or contrast between how you feel and the first impression you give. A recent encounter may still tell you something about your mood. Did someone's reaction show you how your mood came across earlier today?"
const MOON_ASC_TENSION_APPLYING =
  "The Moon is approaching a tense angle with your Ascendant today. It may be harder to balance how you feel and the first impression you give. You may not feel the way you appear to others. Has it been hard to show how you feel today?"
const MOON_ASC_TENSION_SEPARATING =
  "The tense angle between the Moon and your Ascendant has passed. Any strain between how you feel and the first impression you give may be easing. A recent awkward encounter may make more sense now. Do you understand a recent awkward interaction better now?"
const MOON_ASC_FLOW_APPLYING =
  "The Moon is approaching an easy angle with your Ascendant today. How you feel and the first impression you give may work together more easily. Others may understand your mood without much explanation. Has it felt easier to show how you feel when meeting people today?"
const MOON_ASC_FLOW_SEPARATING =
  "The easy angle between the Moon and your Ascendant has passed. You may still notice that how you feel and the first impression you give worked together. A recent interaction may have felt natural. Was there an interaction today where you felt at ease?"

describe('[catalog/aspect-archetypes] moon__sun tension byte-exact (Batch C cells 1–2)', () => {
  it('Given moon__sun.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.moon__sun?.tension?.applying?.en).toBe(MOON_SUN_TENSION_APPLYING)
    expect(aspectArchetypes.moon__sun?.tension?.separating?.en).toBe(MOON_SUN_TENSION_SEPARATING)
  })

  it('Given moon__sun axis and flow, archetype-level slots should be absent (bespoke owns them in Batch A)', () => {
    expect(aspectArchetypes.moon__sun?.axis).toBeUndefined()
    expect(aspectArchetypes.moon__sun?.flow).toBeUndefined()
  })
})

describe('[catalog/aspect-archetypes] moon__mercury byte-exact (Batch C cells 3–8)', () => {
  it('Given moon__mercury.axis, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.moon__mercury?.axis?.applying?.en).toBe(MOON_MERCURY_AXIS_APPLYING)
    expect(aspectArchetypes.moon__mercury?.axis?.separating?.en).toBe(MOON_MERCURY_AXIS_SEPARATING)
  })

  it('Given moon__mercury.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.moon__mercury?.tension?.applying?.en).toBe(MOON_MERCURY_TENSION_APPLYING)
    expect(aspectArchetypes.moon__mercury?.tension?.separating?.en).toBe(MOON_MERCURY_TENSION_SEPARATING)
  })

  it('Given moon__mercury.flow, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.moon__mercury?.flow?.applying?.en).toBe(MOON_MERCURY_FLOW_APPLYING)
    expect(aspectArchetypes.moon__mercury?.flow?.separating?.en).toBe(MOON_MERCURY_FLOW_SEPARATING)
  })
})

describe('[catalog/aspect-archetypes] moon__venus axis + tension byte-exact (Batch C cells 9–12)', () => {
  it('Given moon__venus.axis, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.moon__venus?.axis?.applying?.en).toBe(MOON_VENUS_AXIS_APPLYING)
    expect(aspectArchetypes.moon__venus?.axis?.separating?.en).toBe(MOON_VENUS_AXIS_SEPARATING)
  })

  it('Given moon__venus.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.moon__venus?.tension?.applying?.en).toBe(MOON_VENUS_TENSION_APPLYING)
    expect(aspectArchetypes.moon__venus?.tension?.separating?.en).toBe(MOON_VENUS_TENSION_SEPARATING)
  })

  it('Given moon__venus.flow, archetype-level slot should be absent (bespoke owns it in Batch A)', () => {
    expect(aspectArchetypes.moon__venus?.flow).toBeUndefined()
  })
})

describe('[catalog/aspect-archetypes] moon__mars byte-exact (Batch C cells 13–18)', () => {
  it('Given moon__mars.axis, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.moon__mars?.axis?.applying?.en).toBe(MOON_MARS_AXIS_APPLYING)
    expect(aspectArchetypes.moon__mars?.axis?.separating?.en).toBe(MOON_MARS_AXIS_SEPARATING)
  })

  it('Given moon__mars.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.moon__mars?.tension?.applying?.en).toBe(MOON_MARS_TENSION_APPLYING)
    expect(aspectArchetypes.moon__mars?.tension?.separating?.en).toBe(MOON_MARS_TENSION_SEPARATING)
  })

  it('Given moon__mars.flow, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.moon__mars?.flow?.applying?.en).toBe(MOON_MARS_FLOW_APPLYING)
    expect(aspectArchetypes.moon__mars?.flow?.separating?.en).toBe(MOON_MARS_FLOW_SEPARATING)
  })
})

describe('[catalog/aspect-archetypes] moon__asc byte-exact (Batch C cells 19–24, Full only)', () => {
  it('Given moon__asc.axis, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.moon__asc?.axis?.applying?.en).toBe(MOON_ASC_AXIS_APPLYING)
    expect(aspectArchetypes.moon__asc?.axis?.separating?.en).toBe(MOON_ASC_AXIS_SEPARATING)
  })

  it('Given moon__asc.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.moon__asc?.tension?.applying?.en).toBe(MOON_ASC_TENSION_APPLYING)
    expect(aspectArchetypes.moon__asc?.tension?.separating?.en).toBe(MOON_ASC_TENSION_SEPARATING)
  })

  it('Given moon__asc.flow, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.moon__asc?.flow?.applying?.en).toBe(MOON_ASC_FLOW_APPLYING)
    expect(aspectArchetypes.moon__asc?.flow?.separating?.en).toBe(MOON_ASC_FLOW_SEPARATING)
  })
})

describe('[getCopy] moon__sun tension archetype round-trip (square only)', () => {
  it('Given Moon → Sun square at full + applying, should return MOON_SUN_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-moon-sun-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MOON_SUN_TENSION_APPLYING)
  })

  it('Given Moon → Sun square at full + separating, should return MOON_SUN_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-moon-sun-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MOON_SUN_TENSION_SEPARATING)
  })

  it('Given Moon → Sun square at full + applying, should return MOON_SUN_TENSION_APPLYING (Sun is a personal-planet target — full copy active)', () => {
    const t = getInsightTemplate('transit-aspect-moon-sun-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MOON_SUN_TENSION_APPLYING)
  })
})

describe('[getCopy] moon__mercury archetype round-trip (Full tier)', () => {
  it('Given Moon → Mercury conjunction at full + applying, should return MOON_MERCURY_AXIS_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-moon-mercury-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MOON_MERCURY_AXIS_APPLYING)
  })

  it('Given Moon → Mercury opposition at full + separating, should return MOON_MERCURY_AXIS_SEPARATING (axis sharing)', () => {
    const t = getInsightTemplate('transit-aspect-moon-mercury-opposition')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MOON_MERCURY_AXIS_SEPARATING)
  })

  it('Given Moon → Mercury square at full + applying, should return MOON_MERCURY_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-moon-mercury-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MOON_MERCURY_TENSION_APPLYING)
  })

  it('Given Moon → Mercury square at full + separating, should return MOON_MERCURY_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-moon-mercury-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MOON_MERCURY_TENSION_SEPARATING)
  })

  it('Given Moon → Mercury sextile at full + applying, should return MOON_MERCURY_FLOW_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-moon-mercury-sextile')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MOON_MERCURY_FLOW_APPLYING)
  })

  it('Given Moon → Mercury trine at full + separating, should return MOON_MERCURY_FLOW_SEPARATING (flow sharing)', () => {
    const t = getInsightTemplate('transit-aspect-moon-mercury-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MOON_MERCURY_FLOW_SEPARATING)
  })
})

describe('[getCopy] moon__venus axis + tension archetype round-trip (Full tier)', () => {
  it('Given Moon → Venus conjunction at full + applying, should return MOON_VENUS_AXIS_APPLYING (archetype, not undefined)', () => {
    const t = getInsightTemplate('transit-aspect-moon-venus-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MOON_VENUS_AXIS_APPLYING)
  })

  it('Given Moon → Venus opposition at full + separating, should return MOON_VENUS_AXIS_SEPARATING (axis sharing)', () => {
    const t = getInsightTemplate('transit-aspect-moon-venus-opposition')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MOON_VENUS_AXIS_SEPARATING)
  })

  it('Given Moon → Venus square at full + applying, should return MOON_VENUS_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-moon-venus-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MOON_VENUS_TENSION_APPLYING)
  })

  it('Given Moon → Venus square at full + separating, should return MOON_VENUS_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-moon-venus-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MOON_VENUS_TENSION_SEPARATING)
  })
})

describe('[getCopy] moon__mars archetype round-trip (Full tier)', () => {
  it('Given Moon → Mars conjunction at full + applying, should return MOON_MARS_AXIS_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-moon-mars-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MOON_MARS_AXIS_APPLYING)
  })

  it('Given Moon → Mars opposition at full + separating, should return MOON_MARS_AXIS_SEPARATING (axis sharing)', () => {
    const t = getInsightTemplate('transit-aspect-moon-mars-opposition')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MOON_MARS_AXIS_SEPARATING)
  })

  it('Given Moon → Mars square at full + applying, should return MOON_MARS_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-moon-mars-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MOON_MARS_TENSION_APPLYING)
  })

  it('Given Moon → Mars square at full + separating, should return MOON_MARS_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-moon-mars-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MOON_MARS_TENSION_SEPARATING)
  })

  it('Given Moon → Mars sextile at full + applying, should return MOON_MARS_FLOW_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-moon-mars-sextile')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MOON_MARS_FLOW_APPLYING)
  })

  it('Given Moon → Mars trine at full + separating, should return MOON_MARS_FLOW_SEPARATING (flow sharing)', () => {
    const t = getInsightTemplate('transit-aspect-moon-mars-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MOON_MARS_FLOW_SEPARATING)
  })
})

describe('[getCopy] moon__asc archetype round-trip (Full tier only)', () => {
  it('Given Moon → Asc conjunction at full + applying, should return MOON_ASC_AXIS_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-moon-asc-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MOON_ASC_AXIS_APPLYING)
  })

  it('Given Moon → Asc opposition at full + separating, should return MOON_ASC_AXIS_SEPARATING (axis sharing)', () => {
    const t = getInsightTemplate('transit-aspect-moon-asc-opposition')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MOON_ASC_AXIS_SEPARATING)
  })

  it('Given Moon → Asc square at full + applying, should return MOON_ASC_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-moon-asc-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MOON_ASC_TENSION_APPLYING)
  })

  it('Given Moon → Asc square at full + separating, should return MOON_ASC_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-moon-asc-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MOON_ASC_TENSION_SEPARATING)
  })

  it('Given Moon → Asc sextile at full + applying, should return MOON_ASC_FLOW_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-moon-asc-sextile')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MOON_ASC_FLOW_APPLYING)
  })

  it('Given Moon → Asc trine at full + separating, should return MOON_ASC_FLOW_SEPARATING (flow sharing)', () => {
    const t = getInsightTemplate('transit-aspect-moon-asc-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MOON_ASC_FLOW_SEPARATING)
  })
})

describe('[getCopy] historical lower tiers are rejected for moon angles', () => {
  const MOON_ASC_TEMPLATE_IDS = [
    'transit-aspect-moon-asc-conjunction',
    'transit-aspect-moon-asc-opposition',
    'transit-aspect-moon-asc-square',
    'transit-aspect-moon-asc-sextile',
    'transit-aspect-moon-asc-trine',
  ]

  it('Given any Moon → Asc template at half + applying, getCopy should return undefined', () => {
    for (const id of MOON_ASC_TEMPLATE_IDS) {
      const t = getInsightTemplate(id)!
      expect(getCopy(t, 'half', 'en', { phase: 'applying' })).toBeUndefined()
    }
  })

  it('Given any Moon → Asc template at half + separating, getCopy should return undefined', () => {
    for (const id of MOON_ASC_TEMPLATE_IDS) {
      const t = getInsightTemplate(id)!
      expect(getCopy(t, 'half', 'en', { phase: 'separating' })).toBeUndefined()
    }
  })
})

describe('[getCopy] Moon-as-transit archetype family sharing — axis (conjunction == opposition per pair)', () => {
  it('Given Moon → Mercury, conjunction.applying === opposition.applying === axis archetype', () => {
    const conj = getCopy(getInsightTemplate('transit-aspect-moon-mercury-conjunction')!, 'full', 'en', { phase: 'applying' })
    const opp = getCopy(getInsightTemplate('transit-aspect-moon-mercury-opposition')!, 'full', 'en', { phase: 'applying' })
    expect(conj).toBe(MOON_MERCURY_AXIS_APPLYING)
    expect(opp).toBe(MOON_MERCURY_AXIS_APPLYING)
    expect(conj).toBe(opp)
  })

  it('Given Moon → Venus, conjunction.separating === opposition.separating === axis archetype', () => {
    const conj = getCopy(getInsightTemplate('transit-aspect-moon-venus-conjunction')!, 'full', 'en', { phase: 'separating' })
    const opp = getCopy(getInsightTemplate('transit-aspect-moon-venus-opposition')!, 'full', 'en', { phase: 'separating' })
    expect(conj).toBe(MOON_VENUS_AXIS_SEPARATING)
    expect(opp).toBe(MOON_VENUS_AXIS_SEPARATING)
    expect(conj).toBe(opp)
  })

  it('Given Moon → Mars, conjunction.applying === opposition.applying === axis archetype', () => {
    const conj = getCopy(getInsightTemplate('transit-aspect-moon-mars-conjunction')!, 'full', 'en', { phase: 'applying' })
    const opp = getCopy(getInsightTemplate('transit-aspect-moon-mars-opposition')!, 'full', 'en', { phase: 'applying' })
    expect(conj).toBe(MOON_MARS_AXIS_APPLYING)
    expect(opp).toBe(MOON_MARS_AXIS_APPLYING)
    expect(conj).toBe(opp)
  })

  it('Given Moon → Asc, conjunction.applying === opposition.applying === axis archetype (Full tier)', () => {
    const conj = getCopy(getInsightTemplate('transit-aspect-moon-asc-conjunction')!, 'full', 'en', { phase: 'applying' })
    const opp = getCopy(getInsightTemplate('transit-aspect-moon-asc-opposition')!, 'full', 'en', { phase: 'applying' })
    expect(conj).toBe(MOON_ASC_AXIS_APPLYING)
    expect(opp).toBe(MOON_ASC_AXIS_APPLYING)
    expect(conj).toBe(opp)
  })
})

describe('[getCopy] Moon-as-transit archetype family sharing — flow (sextile == trine per pair)', () => {
  it('Given Moon → Mercury, sextile.applying === trine.applying === flow archetype', () => {
    const sex = getCopy(getInsightTemplate('transit-aspect-moon-mercury-sextile')!, 'full', 'en', { phase: 'applying' })
    const tri = getCopy(getInsightTemplate('transit-aspect-moon-mercury-trine')!, 'full', 'en', { phase: 'applying' })
    expect(sex).toBe(MOON_MERCURY_FLOW_APPLYING)
    expect(tri).toBe(MOON_MERCURY_FLOW_APPLYING)
    expect(sex).toBe(tri)
  })

  it('Given Moon → Mars, sextile.separating === trine.separating === flow archetype', () => {
    const sex = getCopy(getInsightTemplate('transit-aspect-moon-mars-sextile')!, 'full', 'en', { phase: 'separating' })
    const tri = getCopy(getInsightTemplate('transit-aspect-moon-mars-trine')!, 'full', 'en', { phase: 'separating' })
    expect(sex).toBe(MOON_MARS_FLOW_SEPARATING)
    expect(tri).toBe(MOON_MARS_FLOW_SEPARATING)
    expect(sex).toBe(tri)
  })

  it('Given Moon → Asc, sextile.applying === trine.applying === flow archetype (Full tier)', () => {
    const sex = getCopy(getInsightTemplate('transit-aspect-moon-asc-sextile')!, 'full', 'en', { phase: 'applying' })
    const tri = getCopy(getInsightTemplate('transit-aspect-moon-asc-trine')!, 'full', 'en', { phase: 'applying' })
    expect(sex).toBe(MOON_ASC_FLOW_APPLYING)
    expect(tri).toBe(MOON_ASC_FLOW_APPLYING)
    expect(sex).toBe(tri)
  })
})

const B3_MOON_SUN_AXIS_APPLYING_BESPOKE =
  "The Moon is approaching your Sun today. What you feel may begin to match how you present yourself. Is anything easier to express right now?"
const B15_MOON_SUN_FLOW_APPLYING_BESPOKE =
  "The Moon is approaching an easy angle with your Sun. It may become easier to show how you feel. Is there something you can express more clearly now?"
const B16_MOON_SUN_FLOW_SEPARATING_BESPOKE =
  "The Moon has passed an easy angle with your Sun. The moment of greatest ease in showing how you feel is behind you. Did anything feel simpler earlier today?"
const B23_MOON_VENUS_FLOW_APPLYING_BESPOKE =
  "The Moon is approaching an easy angle with your Venus. What you feel may fit more easily with what you enjoy. Has something small pleased you today?"
const B24_MOON_VENUS_FLOW_SEPARATING_BESPOKE =
  "The Moon has passed an easy angle with your Venus. The moment of greatest ease between feeling and enjoyment is behind you. Do you remember something pleasant from earlier today?"
const B4_MOON_SUN_OPPOSITION_SEPARATING_BESPOKE =
  "The Moon has passed an opposition to your Sun. The contrast between what you feel and what you show may be easing. Do you understand a feeling from earlier today any better now?"

describe('[catalog/transit-aspect-to-natal] Batch A regression — Moon → Sun bespoke unchanged after Batch C wire', () => {
  it('Given Moon → Sun conjunction at full + applying, should still return B3 bespoke (axis)', () => {
    expect(getCopy(transitAspectMoonSunConjunction, 'full', 'en', { phase: 'applying' })).toBe(
      B3_MOON_SUN_AXIS_APPLYING_BESPOKE,
    )
  })

  it('Given Moon → Sun opposition at full + separating, should still return B4 bespoke (axis sharing)', () => {
    expect(getCopy(transitAspectMoonSunOpposition, 'full', 'en', { phase: 'separating' })).toBe(
      B4_MOON_SUN_OPPOSITION_SEPARATING_BESPOKE,
    )
  })

  it('Given Moon → Sun sextile at full + applying, should still return B15 bespoke (flow)', () => {
    expect(getCopy(transitAspectMoonSunSextile, 'full', 'en', { phase: 'applying' })).toBe(
      B15_MOON_SUN_FLOW_APPLYING_BESPOKE,
    )
  })

  it('Given Moon → Sun trine at full + separating, should still return B16 bespoke (flow sharing)', () => {
    expect(getCopy(transitAspectMoonSunTrine, 'full', 'en', { phase: 'separating' })).toBe(
      B16_MOON_SUN_FLOW_SEPARATING_BESPOKE,
    )
  })

  it('Given the Moon → Sun square template, the bespoke `copy` field should be empty (archetype takes over)', () => {
    expect(transitAspectMoonSunSquare.copy).toEqual({})
  })

  it('Given Moon → Sun square at full + applying, the resolver should fall through to archetype (not undefined)', () => {
    expect(getCopy(transitAspectMoonSunSquare, 'full', 'en', { phase: 'applying' })).toBe(
      MOON_SUN_TENSION_APPLYING,
    )
  })

  it('Given Moon → Sun square at full + separating, the resolver should fall through to archetype (not undefined)', () => {
    expect(getCopy(transitAspectMoonSunSquare, 'full', 'en', { phase: 'separating' })).toBe(
      MOON_SUN_TENSION_SEPARATING,
    )
  })
})

describe('[catalog/transit-aspect-to-natal] Batch A regression — Moon → Venus bespoke unchanged after Batch C wire', () => {
  it('Given Moon → Venus sextile at full + applying, should still return B23 bespoke (flow)', () => {
    expect(getCopy(transitAspectMoonVenusSextile, 'full', 'en', { phase: 'applying' })).toBe(
      B23_MOON_VENUS_FLOW_APPLYING_BESPOKE,
    )
  })

  it('Given Moon → Venus trine at full + separating, should still return B24 bespoke (flow sharing)', () => {
    expect(getCopy(transitAspectMoonVenusTrine, 'full', 'en', { phase: 'separating' })).toBe(
      B24_MOON_VENUS_FLOW_SEPARATING_BESPOKE,
    )
  })

  it('Given the Moon → Venus conjunction template, the bespoke `copy` field should be empty (archetype takes over)', () => {
    expect(transitAspectMoonVenusConjunction.copy).toEqual({})
  })

  it('Given the Moon → Venus opposition template, the bespoke `copy` field should be empty (archetype takes over)', () => {
    expect(transitAspectMoonVenusOpposition.copy).toEqual({})
  })

  it('Given the Moon → Venus square template, the bespoke `copy` field should be empty (archetype takes over)', () => {
    expect(transitAspectMoonVenusSquare.copy).toEqual({})
  })

  it('Given Moon → Venus conjunction at full + applying, the resolver should fall through to archetype (not undefined)', () => {
    expect(getCopy(transitAspectMoonVenusConjunction, 'full', 'en', { phase: 'applying' })).toBe(
      MOON_VENUS_AXIS_APPLYING,
    )
  })

  it('Given Moon → Venus opposition at full + separating, the resolver should fall through to archetype (axis sharing)', () => {
    expect(getCopy(transitAspectMoonVenusOpposition, 'full', 'en', { phase: 'separating' })).toBe(
      MOON_VENUS_AXIS_SEPARATING,
    )
  })

  it('Given Moon → Venus square at full + applying, the resolver should fall through to archetype (tension)', () => {
    expect(getCopy(transitAspectMoonVenusSquare, 'full', 'en', { phase: 'applying' })).toBe(
      MOON_VENUS_TENSION_APPLYING,
    )
  })

  it('Given Moon → Venus square at full + separating, the resolver should fall through to archetype (tension)', () => {
    expect(getCopy(transitAspectMoonVenusSquare, 'full', 'en', { phase: 'separating' })).toBe(
      MOON_VENUS_TENSION_SEPARATING,
    )
  })
})

describe('[getCopy] Moon-as-transit archetype PT-BR verbatim through the registry', () => {
  it('Given Moon → Mercury conjunction at full + applying in pt-br, should return the PT-BR string verbatim', () => {
    const t = getInsightTemplate('transit-aspect-moon-mercury-conjunction')!
    expect(getCopy(t, 'full', 'pt-br', { phase: 'applying' })).toBe(
      'A Lua se aproxima de um aspecto com seu Mercúrio. Talvez você perceba com mais clareza a relação entre o que você sente e o que consegue dizer. O que você sente está perto ou longe do que consegue dizer hoje?',
    )
  })

  it('Given Moon → Asc trine at full + separating in pt-br, should return the PT-BR string verbatim', () => {
    const t = getInsightTemplate('transit-aspect-moon-asc-trine')!
    expect(getCopy(t, 'full', 'pt-br', { phase: 'separating' })).toBe(
      'O ângulo harmonioso entre a Lua e seu Ascendente já passou. Talvez você ainda perceba mais facilidade entre o que você sente e o jeito como chega aos lugares hoje. Houve algum encontro em que sua presença combinou com seu estado de espírito?',
    )
  })
})

const MERCURY_SUN_AXIS_APPLYING =
  "Mercury is nearing a strong angle with your Sun today. There may be more overlap or contrast between what you say and how you present yourself. You may say something revealing about yourself. What have you been wanting to say about yourself today?"
const MERCURY_SUN_AXIS_SEPARATING =
  "The strong angle between Mercury and your Sun has passed. You may still notice overlap or contrast between what you say and how you present yourself. A recent comment about yourself may still matter. What did you finally let yourself say about yourself today?"
const MERCURY_SUN_TENSION_APPLYING =
  "Mercury is approaching a tense angle with your Sun today. It may be harder to balance what you say and how you present yourself. It may be hard to speak honestly about yourself. What's felt harder to say honestly about yourself today?"
const MERCURY_SUN_TENSION_SEPARATING =
  "The tense angle between Mercury and your Sun has passed. Any strain between what you say and how you present yourself may be easing. You may better understand something you said earlier. What feels clearer to you now than it did earlier today?"
const MERCURY_SUN_FLOW_APPLYING =
  "Mercury is approaching an easy angle with your Sun today. What you say and how you present yourself may work together more easily. It may be easier to describe yourself honestly. What's felt easy to say about yourself today that usually takes more effort?"
const MERCURY_SUN_FLOW_SEPARATING =
  "The easy angle between Mercury and your Sun has passed. You may still notice that what you say and how you present yourself worked together. Something you said about yourself may still feel true. What sentence about yourself from earlier today do you want to keep close?"

const MERCURY_MOON_AXIS_APPLYING =
  "Mercury is nearing a strong angle with your Moon today. There may be more overlap or contrast between what you say and how you feel. You may find words for a feeling as it happens. What have you found yourself saying today before you knew exactly why?"
const MERCURY_MOON_AXIS_SEPARATING =
  "The strong angle between Mercury and your Moon has passed. You may still notice overlap or contrast between what you say and how you feel. A recent comment may make more sense once you notice the feeling behind it. What are you feeling now about something you said earlier today?"
const MERCURY_MOON_TENSION_APPLYING =
  "Mercury is approaching a tense angle with your Moon today. It may be harder to balance what you say and how you feel. Your words may not match how you feel. What's felt harder to match to how you actually feel today?"
const MERCURY_MOON_TENSION_SEPARATING =
  "The tense angle between Mercury and your Moon has passed. Any strain between what you say and how you feel may be easing. You may now understand the feeling behind something you said. What do you feel now about something you said earlier today?"
const MERCURY_MOON_FLOW_APPLYING =
  "Mercury is approaching an easy angle with your Moon today. What you say and how you feel may work together more easily. It may be easier to say what you feel. What's come easily to say today that turned out to be exactly how you felt?"
const MERCURY_MOON_FLOW_SEPARATING =
  "The easy angle between Mercury and your Moon has passed. You may still notice that what you say and how you feel worked together. A recent comment may still describe your mood well. What sentence from earlier today still feels true?"

const MERCURY_VENUS_AXIS_APPLYING =
  "Mercury is nearing a strong angle with your Venus today. There may be more overlap or contrast between what you say and what you value. You may want to tell someone what you appreciate. Is there something you appreciate and want to say aloud?"
const MERCURY_VENUS_AXIS_SEPARATING =
  "The strong angle between Mercury and your Venus has passed. You may still notice overlap or contrast between what you say and what you value. A recent compliment may still feel true. What did you catch yourself calling beautiful today, without meaning to say it out loud?"
const MERCURY_VENUS_TENSION_APPLYING =
  "Mercury is approaching a tense angle with your Venus today. It may be harder to balance what you say and what you value. It may be hard to say what you genuinely like. What's felt harder to praise honestly today than it usually does?"
const MERCURY_VENUS_TENSION_SEPARATING =
  "The tense angle between Mercury and your Venus has passed. Any strain between what you say and what you value may be easing. You may now understand a recent difference in taste. What feels clearer to you now about what you actually like than it did earlier today?"
const MERCURY_VENUS_FLOW_APPLYING =
  "Mercury is approaching an easy angle with your Venus today. What you say and what you value may work together more easily. It may be easier to express appreciation. Has it been easier to tell someone what you like today?"
const MERCURY_VENUS_FLOW_SEPARATING =
  "The easy angle between Mercury and your Venus has passed. You may still notice that what you say and what you value worked together. A recent compliment may still matter. What sentence about something beautiful from earlier today do you want to keep close?"

const MERCURY_MARS_AXIS_APPLYING =
  "Mercury is nearing a strong angle with your Mars today. There may be more overlap or contrast between what you say and what you want to do. You may speak up about an intention. What's been wanting to be said about something you're about to do today?"
const MERCURY_MARS_AXIS_SEPARATING =
  "The strong angle between Mercury and your Mars has passed. You may still notice overlap or contrast between what you say and what you want to do. A recent conversation may still shape what you do next. Did you say something earlier that you are now ready to do?"
const MERCURY_MARS_TENSION_APPLYING =
  "Mercury is approaching a tense angle with your Mars today. It may be harder to balance what you say and what you want to do. Your words and readiness to act may not line up. What's felt harder to line up with what you actually want to do today?"
const MERCURY_MARS_TENSION_SEPARATING =
  "The tense angle between Mercury and your Mars has passed. Any strain between what you say and what you want to do may be easing. You may now know what you are ready to do. What feels easier to act on now than it did earlier today?"
const MERCURY_MARS_FLOW_APPLYING =
  "Mercury is approaching an easy angle with your Mars today. What you say and what you want to do may work together more easily. It may be easier to say what you intend to do. What's felt easy to decide out loud today that usually takes more thought?"
const MERCURY_MARS_FLOW_SEPARATING =
  "The easy angle between Mercury and your Mars has passed. You may still notice that what you say and what you want to do worked together. A recent decision you voiced may already be underway. What did you say out loud earlier today that you'd already started to do?"

const VENUS_SUN_AXIS_APPLYING =
  "Venus is nearing a strong angle with your Sun this week. There may be more overlap or contrast between what you enjoy and how you see yourself. You may find it easier to appreciate something about yourself. Is there something about yourself you have enjoyed lately?"
const VENUS_SUN_AXIS_SEPARATING =
  "The strong angle between Venus and your Sun has passed. You may still notice overlap or contrast between what you enjoy and how you see yourself. A recent moment of self-acceptance may stay with you. Have you let yourself like something about you these last few days that you'd usually brush past?"
const VENUS_SUN_TENSION_APPLYING =
  "Venus is approaching a tense angle with your Sun this week. It may be harder to balance what you enjoy and how you see yourself. A familiar source of pleasure may feel less satisfying. Has it been harder to appreciate yourself this week?"
const VENUS_SUN_TENSION_SEPARATING =
  "The tense angle between Venus and your Sun has passed. Any strain between what you enjoy and how you see yourself may be easing. You may now see more clearly what you value about yourself. Has anything become clearer about what you actually want to like?"

const VENUS_MOON_AXIS_APPLYING =
  "Venus is nearing a strong angle with your Moon this week. There may be more overlap or contrast between what you enjoy and how you feel. You may notice what comforts you. Has anything in your day felt comforting?"
const VENUS_MOON_AXIS_SEPARATING =
  "The strong angle between Venus and your Moon has passed. You may still notice overlap or contrast between what you enjoy and how you feel. A small moment of comfort may stay with you. Have you noticed anything gentle recently that you might not have named at the time?"
const VENUS_MOON_TENSION_APPLYING =
  "Venus is approaching a tense angle with your Moon this week. It may be harder to balance what you enjoy and how you feel. What you enjoy may not match what you need. Has something you usually enjoy felt less comforting this week?"
const VENUS_MOON_TENSION_SEPARATING =
  "The tense angle between Venus and your Moon has passed. Any strain between what you enjoy and how you feel may be easing. You may now understand what kind of comfort you wanted. Has anything become clearer about what you actually wanted to feel?"
const VENUS_MOON_FLOW_APPLYING =
  "Venus is approaching an easy angle with your Moon this week. What you enjoy and how you feel may work together more easily. It may be easier to receive something kind. Has anything in how you're feeling been easier to enjoy this week than it usually is?"
const VENUS_MOON_FLOW_SEPARATING =
  "The easy angle between Venus and your Moon has passed. You may still notice that what you enjoy and how you feel worked together. A recent moment of care may still matter. Have you let yourself receive something this week that you might otherwise have held off?"

describe('[catalog/aspect-archetypes] mercury__sun byte-exact (Batch D cells 1–6)', () => {
  it('Given mercury__sun.axis, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.mercury__sun?.axis?.applying?.en).toBe(MERCURY_SUN_AXIS_APPLYING)
    expect(aspectArchetypes.mercury__sun?.axis?.separating?.en).toBe(MERCURY_SUN_AXIS_SEPARATING)
  })

  it('Given mercury__sun.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.mercury__sun?.tension?.applying?.en).toBe(MERCURY_SUN_TENSION_APPLYING)
    expect(aspectArchetypes.mercury__sun?.tension?.separating?.en).toBe(MERCURY_SUN_TENSION_SEPARATING)
  })

  it('Given mercury__sun.flow, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.mercury__sun?.flow?.applying?.en).toBe(MERCURY_SUN_FLOW_APPLYING)
    expect(aspectArchetypes.mercury__sun?.flow?.separating?.en).toBe(MERCURY_SUN_FLOW_SEPARATING)
  })
})

describe('[catalog/aspect-archetypes] mercury__moon byte-exact (Batch D cells 7–12)', () => {
  it('Given mercury__moon.axis, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.mercury__moon?.axis?.applying?.en).toBe(MERCURY_MOON_AXIS_APPLYING)
    expect(aspectArchetypes.mercury__moon?.axis?.separating?.en).toBe(MERCURY_MOON_AXIS_SEPARATING)
  })

  it('Given mercury__moon.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.mercury__moon?.tension?.applying?.en).toBe(MERCURY_MOON_TENSION_APPLYING)
    expect(aspectArchetypes.mercury__moon?.tension?.separating?.en).toBe(MERCURY_MOON_TENSION_SEPARATING)
  })

  it('Given mercury__moon.flow, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.mercury__moon?.flow?.applying?.en).toBe(MERCURY_MOON_FLOW_APPLYING)
    expect(aspectArchetypes.mercury__moon?.flow?.separating?.en).toBe(MERCURY_MOON_FLOW_SEPARATING)
  })
})

describe('[catalog/aspect-archetypes] mercury__venus byte-exact (Batch D cells 13–18)', () => {
  it('Given mercury__venus.axis, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.mercury__venus?.axis?.applying?.en).toBe(MERCURY_VENUS_AXIS_APPLYING)
    expect(aspectArchetypes.mercury__venus?.axis?.separating?.en).toBe(MERCURY_VENUS_AXIS_SEPARATING)
  })

  it('Given mercury__venus.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.mercury__venus?.tension?.applying?.en).toBe(MERCURY_VENUS_TENSION_APPLYING)
    expect(aspectArchetypes.mercury__venus?.tension?.separating?.en).toBe(MERCURY_VENUS_TENSION_SEPARATING)
  })

  it('Given mercury__venus.flow, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.mercury__venus?.flow?.applying?.en).toBe(MERCURY_VENUS_FLOW_APPLYING)
    expect(aspectArchetypes.mercury__venus?.flow?.separating?.en).toBe(MERCURY_VENUS_FLOW_SEPARATING)
  })
})

describe('[catalog/aspect-archetypes] mercury__mars byte-exact (Batch D cells 19–24)', () => {
  it('Given mercury__mars.axis, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.mercury__mars?.axis?.applying?.en).toBe(MERCURY_MARS_AXIS_APPLYING)
    expect(aspectArchetypes.mercury__mars?.axis?.separating?.en).toBe(MERCURY_MARS_AXIS_SEPARATING)
  })

  it('Given mercury__mars.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.mercury__mars?.tension?.applying?.en).toBe(MERCURY_MARS_TENSION_APPLYING)
    expect(aspectArchetypes.mercury__mars?.tension?.separating?.en).toBe(MERCURY_MARS_TENSION_SEPARATING)
  })

  it('Given mercury__mars.flow, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.mercury__mars?.flow?.applying?.en).toBe(MERCURY_MARS_FLOW_APPLYING)
    expect(aspectArchetypes.mercury__mars?.flow?.separating?.en).toBe(MERCURY_MARS_FLOW_SEPARATING)
  })
})

describe('[catalog/aspect-archetypes] venus__sun axis + tension byte-exact (Batch D cells 25–28)', () => {
  it('Given venus__sun.axis, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.venus__sun?.axis?.applying?.en).toBe(VENUS_SUN_AXIS_APPLYING)
    expect(aspectArchetypes.venus__sun?.axis?.separating?.en).toBe(VENUS_SUN_AXIS_SEPARATING)
  })

  it('Given venus__sun.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.venus__sun?.tension?.applying?.en).toBe(VENUS_SUN_TENSION_APPLYING)
    expect(aspectArchetypes.venus__sun?.tension?.separating?.en).toBe(VENUS_SUN_TENSION_SEPARATING)
  })

  it('Given venus__sun.flow, archetype-level slot should be absent (bespoke owns it in Batch A)', () => {
    expect(aspectArchetypes.venus__sun?.flow).toBeUndefined()
  })
})

describe('[catalog/aspect-archetypes] venus__moon byte-exact (Batch D cells 29–34)', () => {
  it('Given venus__moon.axis, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.venus__moon?.axis?.applying?.en).toBe(VENUS_MOON_AXIS_APPLYING)
    expect(aspectArchetypes.venus__moon?.axis?.separating?.en).toBe(VENUS_MOON_AXIS_SEPARATING)
  })

  it('Given venus__moon.tension, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.venus__moon?.tension?.applying?.en).toBe(VENUS_MOON_TENSION_APPLYING)
    expect(aspectArchetypes.venus__moon?.tension?.separating?.en).toBe(VENUS_MOON_TENSION_SEPARATING)
  })

  it('Given venus__moon.flow, applying and separating slots should be authored verbatim', () => {
    expect(aspectArchetypes.venus__moon?.flow?.applying?.en).toBe(VENUS_MOON_FLOW_APPLYING)
    expect(aspectArchetypes.venus__moon?.flow?.separating?.en).toBe(VENUS_MOON_FLOW_SEPARATING)
  })
})

describe('[catalog/aspect-archetypes] Batch D — venus__mars absent (bespoke owns every cell)', () => {
  it('Given the Venus → Mars pair, archetype data should NOT carry a venus__mars entry (Batch A bespoke owns every cell)', () => {
    expect(aspectArchetypes.venus__mars).toBeUndefined()
  })
})

describe('[getCopy] mercury__sun archetype round-trip (Full + full tiers)', () => {
  it('Given Mercury → Sun conjunction at full + applying, should return MERCURY_SUN_AXIS_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-sun-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_SUN_AXIS_APPLYING)
  })

  it('Given Mercury → Sun opposition at full + separating, should return MERCURY_SUN_AXIS_SEPARATING (axis sharing)', () => {
    const t = getInsightTemplate('transit-aspect-mercury-sun-opposition')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MERCURY_SUN_AXIS_SEPARATING)
  })

  it('Given Mercury → Sun square at full + applying, should return MERCURY_SUN_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-sun-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_SUN_TENSION_APPLYING)
  })

  it('Given Mercury → Sun square at full + separating, should return MERCURY_SUN_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-sun-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MERCURY_SUN_TENSION_SEPARATING)
  })

  it('Given Mercury → Sun sextile at full + applying, should return MERCURY_SUN_FLOW_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-sun-sextile')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_SUN_FLOW_APPLYING)
  })

  it('Given Mercury → Sun trine at full + separating, should return MERCURY_SUN_FLOW_SEPARATING (flow sharing)', () => {
    const t = getInsightTemplate('transit-aspect-mercury-sun-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MERCURY_SUN_FLOW_SEPARATING)
  })

  it('Given Mercury → Sun conjunction at full + applying, should also return MERCURY_SUN_AXIS_APPLYING (Sun is a personal-planet target — full copy active)', () => {
    const t = getInsightTemplate('transit-aspect-mercury-sun-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_SUN_AXIS_APPLYING)
  })

  it('Given Mercury → Sun trine at full + separating, should also return MERCURY_SUN_FLOW_SEPARATING (full tier inherits archetype)', () => {
    const t = getInsightTemplate('transit-aspect-mercury-sun-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MERCURY_SUN_FLOW_SEPARATING)
  })
})

describe('[getCopy] mercury__moon archetype round-trip (Full + full tiers)', () => {
  it('Given Mercury → Moon conjunction at full + applying, should return MERCURY_MOON_AXIS_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-moon-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_MOON_AXIS_APPLYING)
  })

  it('Given Mercury → Moon opposition at full + separating, should return MERCURY_MOON_AXIS_SEPARATING (axis sharing)', () => {
    const t = getInsightTemplate('transit-aspect-mercury-moon-opposition')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MERCURY_MOON_AXIS_SEPARATING)
  })

  it('Given Mercury → Moon square at full + applying, should return MERCURY_MOON_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-moon-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_MOON_TENSION_APPLYING)
  })

  it('Given Mercury → Moon square at full + separating, should return MERCURY_MOON_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-moon-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MERCURY_MOON_TENSION_SEPARATING)
  })

  it('Given Mercury → Moon sextile at full + applying, should return MERCURY_MOON_FLOW_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-moon-sextile')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_MOON_FLOW_APPLYING)
  })

  it('Given Mercury → Moon trine at full + separating, should return MERCURY_MOON_FLOW_SEPARATING (flow sharing)', () => {
    const t = getInsightTemplate('transit-aspect-mercury-moon-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MERCURY_MOON_FLOW_SEPARATING)
  })

  it('Given Mercury → Moon conjunction at full + applying, should also return MERCURY_MOON_AXIS_APPLYING (Moon is a personal-planet target — full copy active)', () => {
    const t = getInsightTemplate('transit-aspect-mercury-moon-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_MOON_AXIS_APPLYING)
  })
})

describe('[getCopy] mercury__venus archetype round-trip (Full + full tiers)', () => {
  it('Given Mercury → Venus conjunction at full + applying, should return MERCURY_VENUS_AXIS_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-venus-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_VENUS_AXIS_APPLYING)
  })

  it('Given Mercury → Venus opposition at full + separating, should return MERCURY_VENUS_AXIS_SEPARATING (axis sharing)', () => {
    const t = getInsightTemplate('transit-aspect-mercury-venus-opposition')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MERCURY_VENUS_AXIS_SEPARATING)
  })

  it('Given Mercury → Venus square at full + applying, should return MERCURY_VENUS_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-venus-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_VENUS_TENSION_APPLYING)
  })

  it('Given Mercury → Venus square at full + separating, should return MERCURY_VENUS_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-venus-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MERCURY_VENUS_TENSION_SEPARATING)
  })

  it('Given Mercury → Venus sextile at full + applying, should return MERCURY_VENUS_FLOW_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-venus-sextile')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_VENUS_FLOW_APPLYING)
  })

  it('Given Mercury → Venus trine at full + separating, should return MERCURY_VENUS_FLOW_SEPARATING (flow sharing)', () => {
    const t = getInsightTemplate('transit-aspect-mercury-venus-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MERCURY_VENUS_FLOW_SEPARATING)
  })

  it('Given Mercury → Venus square at full + applying, should also return MERCURY_VENUS_TENSION_APPLYING (Venus is a personal-planet target — full copy active)', () => {
    const t = getInsightTemplate('transit-aspect-mercury-venus-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_VENUS_TENSION_APPLYING)
  })
})

describe('[getCopy] mercury__mars archetype round-trip (Full + full tiers)', () => {
  it('Given Mercury → Mars conjunction at full + applying, should return MERCURY_MARS_AXIS_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-mars-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_MARS_AXIS_APPLYING)
  })

  it('Given Mercury → Mars opposition at full + separating, should return MERCURY_MARS_AXIS_SEPARATING (axis sharing)', () => {
    const t = getInsightTemplate('transit-aspect-mercury-mars-opposition')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MERCURY_MARS_AXIS_SEPARATING)
  })

  it('Given Mercury → Mars square at full + applying, should return MERCURY_MARS_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-mars-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_MARS_TENSION_APPLYING)
  })

  it('Given Mercury → Mars square at full + separating, should return MERCURY_MARS_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-mars-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MERCURY_MARS_TENSION_SEPARATING)
  })

  it('Given Mercury → Mars sextile at full + applying, should return MERCURY_MARS_FLOW_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-mercury-mars-sextile')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_MARS_FLOW_APPLYING)
  })

  it('Given Mercury → Mars trine at full + separating, should return MERCURY_MARS_FLOW_SEPARATING (flow sharing)', () => {
    const t = getInsightTemplate('transit-aspect-mercury-mars-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(MERCURY_MARS_FLOW_SEPARATING)
  })

  it('Given Mercury → Mars trine at full + applying, should also return MERCURY_MARS_FLOW_APPLYING (Mars is a personal-planet target — full copy active)', () => {
    const t = getInsightTemplate('transit-aspect-mercury-mars-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(MERCURY_MARS_FLOW_APPLYING)
  })
})

describe('[getCopy] venus__sun axis + tension archetype round-trip (Full + full tiers)', () => {
  it('Given Venus → Sun conjunction at full + applying, should return VENUS_SUN_AXIS_APPLYING (archetype, not undefined)', () => {
    const t = getInsightTemplate('transit-aspect-venus-sun-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(VENUS_SUN_AXIS_APPLYING)
  })

  it('Given Venus → Sun opposition at full + separating, should return VENUS_SUN_AXIS_SEPARATING (axis sharing)', () => {
    const t = getInsightTemplate('transit-aspect-venus-sun-opposition')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(VENUS_SUN_AXIS_SEPARATING)
  })

  it('Given Venus → Sun square at full + applying, should return VENUS_SUN_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-venus-sun-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(VENUS_SUN_TENSION_APPLYING)
  })

  it('Given Venus → Sun square at full + separating, should return VENUS_SUN_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-venus-sun-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(VENUS_SUN_TENSION_SEPARATING)
  })

  it('Given Venus → Sun conjunction at full + applying, should also return VENUS_SUN_AXIS_APPLYING (Sun is a personal-planet target — full copy active)', () => {
    const t = getInsightTemplate('transit-aspect-venus-sun-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(VENUS_SUN_AXIS_APPLYING)
  })
})

describe('[getCopy] venus__moon archetype round-trip (Full + full tiers)', () => {
  it('Given Venus → Moon conjunction at full + applying, should return VENUS_MOON_AXIS_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-venus-moon-conjunction')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(VENUS_MOON_AXIS_APPLYING)
  })

  it('Given Venus → Moon opposition at full + separating, should return VENUS_MOON_AXIS_SEPARATING (axis sharing)', () => {
    const t = getInsightTemplate('transit-aspect-venus-moon-opposition')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(VENUS_MOON_AXIS_SEPARATING)
  })

  it('Given Venus → Moon square at full + applying, should return VENUS_MOON_TENSION_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-venus-moon-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(VENUS_MOON_TENSION_APPLYING)
  })

  it('Given Venus → Moon square at full + separating, should return VENUS_MOON_TENSION_SEPARATING', () => {
    const t = getInsightTemplate('transit-aspect-venus-moon-square')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(VENUS_MOON_TENSION_SEPARATING)
  })

  it('Given Venus → Moon sextile at full + applying, should return VENUS_MOON_FLOW_APPLYING', () => {
    const t = getInsightTemplate('transit-aspect-venus-moon-sextile')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(VENUS_MOON_FLOW_APPLYING)
  })

  it('Given Venus → Moon trine at full + separating, should return VENUS_MOON_FLOW_SEPARATING (flow sharing)', () => {
    const t = getInsightTemplate('transit-aspect-venus-moon-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'separating' })).toBe(VENUS_MOON_FLOW_SEPARATING)
  })

  it('Given Venus → Moon flow trine at full + applying, should also return VENUS_MOON_FLOW_APPLYING (Moon is a personal-planet target — full copy active)', () => {
    const t = getInsightTemplate('transit-aspect-venus-moon-trine')!
    expect(getCopy(t, 'full', 'en', { phase: 'applying' })).toBe(VENUS_MOON_FLOW_APPLYING)
  })
})

describe('[getCopy] Mercury-as-transit archetype family sharing — axis (conjunction == opposition per pair)', () => {
  it('Given Mercury → Sun, conjunction.applying === opposition.applying === axis archetype', () => {
    const conj = getCopy(getInsightTemplate('transit-aspect-mercury-sun-conjunction')!, 'full', 'en', { phase: 'applying' })
    const opp = getCopy(getInsightTemplate('transit-aspect-mercury-sun-opposition')!, 'full', 'en', { phase: 'applying' })
    expect(conj).toBe(MERCURY_SUN_AXIS_APPLYING)
    expect(opp).toBe(MERCURY_SUN_AXIS_APPLYING)
    expect(conj).toBe(opp)
  })

  it('Given Mercury → Moon, conjunction.separating === opposition.separating === axis archetype', () => {
    const conj = getCopy(getInsightTemplate('transit-aspect-mercury-moon-conjunction')!, 'full', 'en', { phase: 'separating' })
    const opp = getCopy(getInsightTemplate('transit-aspect-mercury-moon-opposition')!, 'full', 'en', { phase: 'separating' })
    expect(conj).toBe(MERCURY_MOON_AXIS_SEPARATING)
    expect(opp).toBe(MERCURY_MOON_AXIS_SEPARATING)
    expect(conj).toBe(opp)
  })

  it('Given Mercury → Venus, conjunction.applying === opposition.applying === axis archetype', () => {
    const conj = getCopy(getInsightTemplate('transit-aspect-mercury-venus-conjunction')!, 'full', 'en', { phase: 'applying' })
    const opp = getCopy(getInsightTemplate('transit-aspect-mercury-venus-opposition')!, 'full', 'en', { phase: 'applying' })
    expect(conj).toBe(MERCURY_VENUS_AXIS_APPLYING)
    expect(opp).toBe(MERCURY_VENUS_AXIS_APPLYING)
    expect(conj).toBe(opp)
  })

  it('Given Mercury → Mars, conjunction.applying === opposition.applying === axis archetype', () => {
    const conj = getCopy(getInsightTemplate('transit-aspect-mercury-mars-conjunction')!, 'full', 'en', { phase: 'applying' })
    const opp = getCopy(getInsightTemplate('transit-aspect-mercury-mars-opposition')!, 'full', 'en', { phase: 'applying' })
    expect(conj).toBe(MERCURY_MARS_AXIS_APPLYING)
    expect(opp).toBe(MERCURY_MARS_AXIS_APPLYING)
    expect(conj).toBe(opp)
  })
})

describe('[getCopy] Mercury-as-transit archetype family sharing — flow (sextile == trine per pair)', () => {
  it('Given Mercury → Sun, sextile.applying === trine.applying === flow archetype', () => {
    const sex = getCopy(getInsightTemplate('transit-aspect-mercury-sun-sextile')!, 'full', 'en', { phase: 'applying' })
    const tri = getCopy(getInsightTemplate('transit-aspect-mercury-sun-trine')!, 'full', 'en', { phase: 'applying' })
    expect(sex).toBe(MERCURY_SUN_FLOW_APPLYING)
    expect(tri).toBe(MERCURY_SUN_FLOW_APPLYING)
    expect(sex).toBe(tri)
  })

  it('Given Mercury → Mars, sextile.separating === trine.separating === flow archetype', () => {
    const sex = getCopy(getInsightTemplate('transit-aspect-mercury-mars-sextile')!, 'full', 'en', { phase: 'separating' })
    const tri = getCopy(getInsightTemplate('transit-aspect-mercury-mars-trine')!, 'full', 'en', { phase: 'separating' })
    expect(sex).toBe(MERCURY_MARS_FLOW_SEPARATING)
    expect(tri).toBe(MERCURY_MARS_FLOW_SEPARATING)
    expect(sex).toBe(tri)
  })
})

describe('[getCopy] Venus-as-transit archetype family sharing', () => {
  it('Given Venus → Sun, conjunction.applying === opposition.applying === axis archetype', () => {
    const conj = getCopy(getInsightTemplate('transit-aspect-venus-sun-conjunction')!, 'full', 'en', { phase: 'applying' })
    const opp = getCopy(getInsightTemplate('transit-aspect-venus-sun-opposition')!, 'full', 'en', { phase: 'applying' })
    expect(conj).toBe(VENUS_SUN_AXIS_APPLYING)
    expect(opp).toBe(VENUS_SUN_AXIS_APPLYING)
    expect(conj).toBe(opp)
  })

  it('Given Venus → Moon, conjunction.separating === opposition.separating === axis archetype', () => {
    const conj = getCopy(getInsightTemplate('transit-aspect-venus-moon-conjunction')!, 'full', 'en', { phase: 'separating' })
    const opp = getCopy(getInsightTemplate('transit-aspect-venus-moon-opposition')!, 'full', 'en', { phase: 'separating' })
    expect(conj).toBe(VENUS_MOON_AXIS_SEPARATING)
    expect(opp).toBe(VENUS_MOON_AXIS_SEPARATING)
    expect(conj).toBe(opp)
  })

  it('Given Venus → Moon, sextile.applying === trine.applying === flow archetype', () => {
    const sex = getCopy(getInsightTemplate('transit-aspect-venus-moon-sextile')!, 'full', 'en', { phase: 'applying' })
    const tri = getCopy(getInsightTemplate('transit-aspect-venus-moon-trine')!, 'full', 'en', { phase: 'applying' })
    expect(sex).toBe(VENUS_MOON_FLOW_APPLYING)
    expect(tri).toBe(VENUS_MOON_FLOW_APPLYING)
    expect(sex).toBe(tri)
  })
})

const B21_VENUS_SUN_FLOW_APPLYING_BESPOKE =
  "Venus is approaching an easy angle with your Sun. What you enjoy may fit more easily with how you present yourself. Is there something about yourself you appreciate today?"
const B22_VENUS_SUN_FLOW_SEPARATING_BESPOKE =
  "Venus has passed an easy angle with your Sun. That ease between what you enjoy and how you present yourself may be fading. Is there something from the last few days you still value about yourself?"

describe('[catalog/transit-aspect-to-natal] Batch A regression — Venus → Sun bespoke unchanged after Batch D wire', () => {
  it('Given Venus → Sun sextile at full + applying, should still return B21 bespoke (flow)', () => {
    expect(getCopy(transitAspectVenusSunSextile, 'full', 'en', { phase: 'applying' })).toBe(
      B21_VENUS_SUN_FLOW_APPLYING_BESPOKE,
    )
  })

  it('Given Venus → Sun trine at full + separating, should still return B22 bespoke (flow sharing)', () => {
    expect(getCopy(transitAspectVenusSunTrine, 'full', 'en', { phase: 'separating' })).toBe(
      B22_VENUS_SUN_FLOW_SEPARATING_BESPOKE,
    )
  })

  it('Given the Venus → Sun conjunction template, the bespoke `copy` field should be empty (archetype takes over)', () => {
    expect(transitAspectVenusSunConjunction.copy).toEqual({})
  })

  it('Given the Venus → Sun opposition template, the bespoke `copy` field should be empty (archetype takes over)', () => {
    expect(transitAspectVenusSunOpposition.copy).toEqual({})
  })

  it('Given the Venus → Sun square template, the bespoke `copy` field should be empty (archetype takes over)', () => {
    expect(transitAspectVenusSunSquare.copy).toEqual({})
  })

  it('Given Venus → Sun conjunction at full + applying, the resolver should fall through to archetype (not undefined)', () => {
    expect(getCopy(transitAspectVenusSunConjunction, 'full', 'en', { phase: 'applying' })).toBe(
      VENUS_SUN_AXIS_APPLYING,
    )
  })

  it('Given Venus → Sun opposition at full + separating, the resolver should fall through to archetype (axis sharing)', () => {
    expect(getCopy(transitAspectVenusSunOpposition, 'full', 'en', { phase: 'separating' })).toBe(
      VENUS_SUN_AXIS_SEPARATING,
    )
  })

  it('Given Venus → Sun square at full + applying, the resolver should fall through to archetype (tension)', () => {
    expect(getCopy(transitAspectVenusSunSquare, 'full', 'en', { phase: 'applying' })).toBe(
      VENUS_SUN_TENSION_APPLYING,
    )
  })

  it('Given Venus → Sun square at full + separating, the resolver should fall through to archetype (tension)', () => {
    expect(getCopy(transitAspectVenusSunSquare, 'full', 'en', { phase: 'separating' })).toBe(
      VENUS_SUN_TENSION_SEPARATING,
    )
  })
})

describe('[getCopy] Batch D archetype PT-BR verbatim through the registry', () => {
  it('Given Mercury → Sun conjunction at full + applying in pt-br, should return the PT-BR string verbatim', () => {
    const t = getInsightTemplate('transit-aspect-mercury-sun-conjunction')!
    expect(getCopy(t, 'full', 'pt-br', { phase: 'applying' })).toBe(
      'Mercúrio se aproxima de um aspecto com seu Sol. Talvez você perceba com mais clareza a relação entre o que você pensa ou diz e a forma como se mostra. O que você diz combina com a imagem que quer passar hoje?',
    )
  })

  it('Given Mercury → Mars tension applying in pt-br, should return the PT-BR string verbatim', () => {
    const t = getInsightTemplate('transit-aspect-mercury-mars-square')!
    expect(getCopy(t, 'full', 'pt-br', { phase: 'applying' })).toBe(
      'Mercúrio se aproxima de uma quadratura com seu Marte. Talvez seja mais difícil conciliar o que você diz e sua vontade de agir hoje. Há algo que você quer fazer, mas ainda não consegue explicar?',
    )
  })

  it('Given Venus → Moon flow separating in pt-br, should return the PT-BR string verbatim', () => {
    const t = getInsightTemplate('transit-aspect-venus-moon-trine')!
    expect(getCopy(t, 'full', 'pt-br', { phase: 'separating' })).toBe(
      'O ângulo harmonioso entre Vênus e sua Lua já passou. Talvez você ainda perceba mais facilidade entre o que você gosta e o que sente nesta semana. Houve algum momento em que aproveitou algo sem esforço?',
    )
  })
})
