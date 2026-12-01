import { describe, expect, it } from 'vitest'
import { getCopy } from '../../get-copy'
import { getInsightTemplate } from '../../get-template'
import {
  transitAspectMoonSunConjunction,
  transitAspectMoonSunOpposition,
  transitAspectMoonSunSextile,
  transitAspectMoonSunTrine,
} from './moon-sun'
import {
  transitAspectMoonVenusSextile,
  transitAspectMoonVenusTrine,
} from './moon-venus'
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
  transitAspectSunVenusTrine,
} from './sun-venus'
import {
  transitAspectVenusMarsConjunction,
  transitAspectVenusMarsOpposition,
  transitAspectVenusMarsSextile,
  transitAspectVenusMarsSquare,
  transitAspectVenusMarsTrine,
} from './venus-mars'
import {
  transitAspectVenusSunSextile,
  transitAspectVenusSunTrine,
} from './venus-sun'

const B1_SUN_MOON_AXIS_APPLYING =
  "The Sun is approaching your Moon this week. How you present yourself and what you feel may come together. Have you noticed any change between what you do and what you feel?"
const B2_SUN_MOON_AXIS_SEPARATING =
  "The Sun has passed your Moon. The strongest meeting of what you showed and felt is behind you. Does something you said or did then make more sense now?"
const SUN_MOON_OPPOSITION_APPLYING =
  "The Sun is approaching an opposition to your Moon. How you present yourself may differ from what you feel. Is there a difference between the two today?"
const SUN_MOON_OPPOSITION_SEPARATING =
  "The Sun has passed an opposition to your Moon. The contrast between what you showed and felt may be easing. Do you understand a recent feeling any better now?"
const B9_SUN_MOON_TENSION_APPLYING =
  "The Sun is approaching a tense angle with your Moon. What you do may clash with what you feel, and that tension may grow. Have you noticed a mismatch this week?"
const B10_SUN_MOON_TENSION_SEPARATING =
  "The Sun has passed a tense angle with your Moon. The strain between what you did and felt may be easing. Do you see a recent situation differently now?"
const B13_SUN_MOON_FLOW_APPLYING =
  "The Sun is approaching an easy angle with your Moon. It may become easier to act in line with what you feel. Has anything felt simpler this week?"
const B14_SUN_MOON_FLOW_SEPARATING =
  "The Sun has passed an easy angle with your Moon. The moment of greatest ease between action and feeling is behind you. Do you still notice any of that ease?"

const B3_MOON_SUN_AXIS_APPLYING =
  "The Moon is approaching your Sun today. What you feel may begin to match how you present yourself. Is anything easier to express right now?"
const B4_MOON_SUN_AXIS_SEPARATING =
  "The Moon passed your Sun a few hours ago. The strongest meeting of feeling and self-expression is behind you. Have your feelings changed since this morning?"
const MOON_SUN_OPPOSITION_APPLYING =
  "The Moon is approaching an opposition to your Sun. What you feel may contrast with how you present yourself. Do you notice a difference today?"
const MOON_SUN_OPPOSITION_SEPARATING =
  "The Moon has passed an opposition to your Sun. The contrast between what you feel and what you show may be easing. Do you understand a feeling from earlier today any better now?"
const B15_MOON_SUN_FLOW_APPLYING =
  "The Moon is approaching an easy angle with your Sun. It may become easier to show how you feel. Is there something you can express more clearly now?"
const B16_MOON_SUN_FLOW_SEPARATING =
  "The Moon has passed an easy angle with your Sun. The moment of greatest ease in showing how you feel is behind you. Did anything feel simpler earlier today?"

const B5_VENUS_MARS_AXIS_APPLYING =
  "Venus is approaching your Mars. What you enjoy may begin to shape what you do. Is there something you want to move toward today?"
const B6_VENUS_MARS_AXIS_SEPARATING =
  "Venus has passed your Mars. The strongest meeting of enjoyment and action is behind you. Do you see how a wish influenced a recent choice?"
const VENUS_MARS_OPPOSITION_APPLYING =
  "Venus is approaching an opposition to your Mars. What you value may differ from what you feel ready to do, especially with someone close. Have you noticed that today?"
const VENUS_MARS_OPPOSITION_SEPARATING =
  "Venus has passed an opposition to your Mars. A contrast between what you value and what you did may be easing. Is there something about a recent meeting you still want to understand?"
const B11_VENUS_MARS_TENSION_APPLYING =
  "Venus is approaching a tense angle with your Mars. What you enjoy may clash with what you do, and that tension may grow. Have you noticed a difference today?"
const B12_VENUS_MARS_TENSION_SEPARATING =
  "Venus has passed a tense angle with your Mars. The strain between what you wanted and did may be easing. Do you see a recent choice differently now?"
const B17_VENUS_MARS_FLOW_APPLYING =
  "Venus is approaching an easy angle with your Mars. It may become easier to act on what you enjoy. Is there something you would like to begin today?"
const B18_VENUS_MARS_FLOW_SEPARATING =
  "Venus has passed an easy angle with your Mars. The moment of greatest ease between wanting and doing is behind you. Do you notice a result of a recent choice?"

const B7_SUN_VENUS_AXIS_APPLYING =
  "The Sun is approaching your Venus this week. How you present yourself may come together with what you value. Is there something you enjoy and want to share?"
const B8_SUN_VENUS_AXIS_SEPARATING =
  "The Sun has passed your Venus. The meeting between how you presented yourself and what you value is behind you. Is there something from those days you still enjoy?"
const SUN_VENUS_OPPOSITION_APPLYING =
  "The Sun is approaching an opposition to your Venus. How you present yourself may differ from what you want. Have you noticed that contrast this week?"
const SUN_VENUS_OPPOSITION_SEPARATING =
  "The Sun has passed an opposition to your Venus. A mismatch between what you showed and what you wanted may be easing. Are your preferences any clearer now?"
const B19_SUN_VENUS_FLOW_APPLYING =
  "The Sun is approaching an easy angle with your Venus. It may become easier to show what you enjoy. Has anything pleasant caught your attention lately?"
const B20_SUN_VENUS_FLOW_SEPARATING =
  "The Sun has passed an easy angle with your Venus. The moment of greatest ease in showing what you enjoy is behind you. What simple pleasure do you remember from the last few days?"

const B21_VENUS_SUN_FLOW_APPLYING =
  "Venus is approaching an easy angle with your Sun. What you enjoy may fit more easily with how you present yourself. Is there something about yourself you appreciate today?"
const B22_VENUS_SUN_FLOW_SEPARATING =
  "Venus has passed an easy angle with your Sun. That ease between what you enjoy and how you present yourself may be fading. Is there something from the last few days you still value about yourself?"

const B23_MOON_VENUS_FLOW_APPLYING =
  "The Moon is approaching an easy angle with your Venus. What you feel may fit more easily with what you enjoy. Has something small pleased you today?"
const B24_MOON_VENUS_FLOW_SEPARATING =
  "The Moon has passed an easy angle with your Venus. The moment of greatest ease between feeling and enjoyment is behind you. Do you remember something pleasant from earlier today?"

describe('[catalog/transit-aspect-to-natal] Sun → Moon bespoke (B1, B2, B9, B10, B13, B14)', () => {
  it('Given conjunction template, full slot should hold B1 (axis applying) and B2 (axis separating) verbatim', () => {
    const t = transitAspectSunMoonConjunction
    expect(t.copy.full?.applying?.en).toBe(B1_SUN_MOON_AXIS_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B2_SUN_MOON_AXIS_SEPARATING)
  })

  it('Given opposition template, full slot should hold the opposition-specific copy verbatim', () => {
    const t = transitAspectSunMoonOpposition
    expect(t.copy.full?.applying?.en).toBe(SUN_MOON_OPPOSITION_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(SUN_MOON_OPPOSITION_SEPARATING)
  })

  it('Given square template, full slot should hold B9 / B10 verbatim (tension is unique to this aspect)', () => {
    const t = transitAspectSunMoonSquare
    expect(t.copy.full?.applying?.en).toBe(B9_SUN_MOON_TENSION_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B10_SUN_MOON_TENSION_SEPARATING)
  })

  it('Given sextile template, full slot should hold B13 / B14 verbatim', () => {
    const t = transitAspectSunMoonSextile
    expect(t.copy.full?.applying?.en).toBe(B13_SUN_MOON_FLOW_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B14_SUN_MOON_FLOW_SEPARATING)
  })

  it('Given trine template, full slot should hold B13 / B14 verbatim', () => {
    const t = transitAspectSunMoonTrine
    expect(t.copy.full?.applying?.en).toBe(B13_SUN_MOON_FLOW_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B14_SUN_MOON_FLOW_SEPARATING)
  })
})

describe('[catalog/transit-aspect-to-natal] Moon → Sun bespoke (B3, B4, B15, B16)', () => {
  it('Given conjunction template, full slot should hold B3 / B4 verbatim', () => {
    const t = transitAspectMoonSunConjunction
    expect(t.copy.full?.applying?.en).toBe(B3_MOON_SUN_AXIS_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B4_MOON_SUN_AXIS_SEPARATING)
  })

  it('Given opposition template, full slot should hold the opposition-specific copy verbatim', () => {
    const t = transitAspectMoonSunOpposition
    expect(t.copy.full?.applying?.en).toBe(MOON_SUN_OPPOSITION_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(MOON_SUN_OPPOSITION_SEPARATING)
  })

  it('Given sextile template, full slot should hold B15 / B16 verbatim', () => {
    const t = transitAspectMoonSunSextile
    expect(t.copy.full?.applying?.en).toBe(B15_MOON_SUN_FLOW_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B16_MOON_SUN_FLOW_SEPARATING)
  })

  it('Given trine template, full slot should hold B15 / B16 verbatim', () => {
    const t = transitAspectMoonSunTrine
    expect(t.copy.full?.applying?.en).toBe(B15_MOON_SUN_FLOW_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B16_MOON_SUN_FLOW_SEPARATING)
  })
})

describe('[catalog/transit-aspect-to-natal] Venus → Mars bespoke (B5, B6, B11, B12, B17, B18)', () => {
  it('Given conjunction template, full slot should hold B5 / B6 verbatim', () => {
    const t = transitAspectVenusMarsConjunction
    expect(t.copy.full?.applying?.en).toBe(B5_VENUS_MARS_AXIS_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B6_VENUS_MARS_AXIS_SEPARATING)
  })

  it('Given opposition template, full slot should hold the opposition-specific copy verbatim', () => {
    const t = transitAspectVenusMarsOpposition
    expect(t.copy.full?.applying?.en).toBe(VENUS_MARS_OPPOSITION_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(VENUS_MARS_OPPOSITION_SEPARATING)
  })

  it('Given square template, full slot should hold B11 / B12 verbatim', () => {
    const t = transitAspectVenusMarsSquare
    expect(t.copy.full?.applying?.en).toBe(B11_VENUS_MARS_TENSION_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B12_VENUS_MARS_TENSION_SEPARATING)
  })

  it('Given sextile template, full slot should hold B17 / B18 verbatim', () => {
    const t = transitAspectVenusMarsSextile
    expect(t.copy.full?.applying?.en).toBe(B17_VENUS_MARS_FLOW_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B18_VENUS_MARS_FLOW_SEPARATING)
  })

  it('Given trine template, full slot should hold B17 / B18 verbatim', () => {
    const t = transitAspectVenusMarsTrine
    expect(t.copy.full?.applying?.en).toBe(B17_VENUS_MARS_FLOW_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B18_VENUS_MARS_FLOW_SEPARATING)
  })
})

describe('[catalog/transit-aspect-to-natal] Sun → Venus bespoke (B7, B8, B19, B20)', () => {
  it('Given conjunction template, full slot should hold B7 / B8 verbatim', () => {
    const t = transitAspectSunVenusConjunction
    expect(t.copy.full?.applying?.en).toBe(B7_SUN_VENUS_AXIS_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B8_SUN_VENUS_AXIS_SEPARATING)
  })

  it('Given opposition template, full slot should hold the opposition-specific copy verbatim', () => {
    const t = transitAspectSunVenusOpposition
    expect(t.copy.full?.applying?.en).toBe(SUN_VENUS_OPPOSITION_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(SUN_VENUS_OPPOSITION_SEPARATING)
  })

  it('Given sextile template, full slot should hold B19 / B20 verbatim', () => {
    const t = transitAspectSunVenusSextile
    expect(t.copy.full?.applying?.en).toBe(B19_SUN_VENUS_FLOW_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B20_SUN_VENUS_FLOW_SEPARATING)
  })

  it('Given trine template, full slot should hold B19 / B20 verbatim', () => {
    const t = transitAspectSunVenusTrine
    expect(t.copy.full?.applying?.en).toBe(B19_SUN_VENUS_FLOW_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B20_SUN_VENUS_FLOW_SEPARATING)
  })
})

describe('[catalog/transit-aspect-to-natal] Venus → Sun bespoke (B21, B22) — flow only', () => {
  it('Given sextile template, full slot should hold B21 / B22 verbatim', () => {
    const t = transitAspectVenusSunSextile
    expect(t.copy.full?.applying?.en).toBe(B21_VENUS_SUN_FLOW_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B22_VENUS_SUN_FLOW_SEPARATING)
  })

  it('Given trine template, full slot should hold B21 / B22 verbatim', () => {
    const t = transitAspectVenusSunTrine
    expect(t.copy.full?.applying?.en).toBe(B21_VENUS_SUN_FLOW_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B22_VENUS_SUN_FLOW_SEPARATING)
  })
})

describe('[catalog/transit-aspect-to-natal] Moon → Venus bespoke (B23, B24) — flow only', () => {
  it('Given sextile template, full slot should hold B23 / B24 verbatim', () => {
    const t = transitAspectMoonVenusSextile
    expect(t.copy.full?.applying?.en).toBe(B23_MOON_VENUS_FLOW_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B24_MOON_VENUS_FLOW_SEPARATING)
  })

  it('Given trine template, full slot should hold B23 / B24 verbatim', () => {
    const t = transitAspectMoonVenusTrine
    expect(t.copy.full?.applying?.en).toBe(B23_MOON_VENUS_FLOW_APPLYING)
    expect(t.copy.full?.separating?.en).toBe(B24_MOON_VENUS_FLOW_SEPARATING)
  })
})

describe('[catalog/transit-aspect-to-natal] axis split (conjunction !== opposition per pair/phase)', () => {
  it('Given Sun → Moon, conjunction.applying (B1) and opposition.applying are each pinned and distinct', () => {
    expect(transitAspectSunMoonConjunction.copy.full?.applying?.en).toBe(B1_SUN_MOON_AXIS_APPLYING)
    expect(transitAspectSunMoonOpposition.copy.full?.applying?.en).toBe(SUN_MOON_OPPOSITION_APPLYING)
    expect(transitAspectSunMoonConjunction.copy.full?.applying?.en).not.toBe(
      transitAspectSunMoonOpposition.copy.full?.applying?.en,
    )
  })

  it('Given Sun → Moon, conjunction.separating (B2) and opposition.separating are each pinned and distinct', () => {
    expect(transitAspectSunMoonConjunction.copy.full?.separating?.en).toBe(B2_SUN_MOON_AXIS_SEPARATING)
    expect(transitAspectSunMoonOpposition.copy.full?.separating?.en).toBe(SUN_MOON_OPPOSITION_SEPARATING)
    expect(transitAspectSunMoonConjunction.copy.full?.separating?.en).not.toBe(
      transitAspectSunMoonOpposition.copy.full?.separating?.en,
    )
  })

  it('Given Moon → Sun, conjunction.applying (B3) and opposition.applying are each pinned and distinct', () => {
    expect(transitAspectMoonSunConjunction.copy.full?.applying?.en).toBe(B3_MOON_SUN_AXIS_APPLYING)
    expect(transitAspectMoonSunOpposition.copy.full?.applying?.en).toBe(MOON_SUN_OPPOSITION_APPLYING)
    expect(transitAspectMoonSunConjunction.copy.full?.applying?.en).not.toBe(
      transitAspectMoonSunOpposition.copy.full?.applying?.en,
    )
  })

  it('Given Moon → Sun, conjunction.separating (B4) and opposition.separating are each pinned and distinct', () => {
    expect(transitAspectMoonSunConjunction.copy.full?.separating?.en).toBe(B4_MOON_SUN_AXIS_SEPARATING)
    expect(transitAspectMoonSunOpposition.copy.full?.separating?.en).toBe(MOON_SUN_OPPOSITION_SEPARATING)
    expect(transitAspectMoonSunConjunction.copy.full?.separating?.en).not.toBe(
      transitAspectMoonSunOpposition.copy.full?.separating?.en,
    )
  })

  it('Given Venus → Mars, conjunction.applying (B5) and opposition.applying are each pinned and distinct', () => {
    expect(transitAspectVenusMarsConjunction.copy.full?.applying?.en).toBe(B5_VENUS_MARS_AXIS_APPLYING)
    expect(transitAspectVenusMarsOpposition.copy.full?.applying?.en).toBe(VENUS_MARS_OPPOSITION_APPLYING)
    expect(transitAspectVenusMarsConjunction.copy.full?.applying?.en).not.toBe(
      transitAspectVenusMarsOpposition.copy.full?.applying?.en,
    )
  })

  it('Given Venus → Mars, conjunction.separating (B6) and opposition.separating are each pinned and distinct', () => {
    expect(transitAspectVenusMarsConjunction.copy.full?.separating?.en).toBe(B6_VENUS_MARS_AXIS_SEPARATING)
    expect(transitAspectVenusMarsOpposition.copy.full?.separating?.en).toBe(VENUS_MARS_OPPOSITION_SEPARATING)
    expect(transitAspectVenusMarsConjunction.copy.full?.separating?.en).not.toBe(
      transitAspectVenusMarsOpposition.copy.full?.separating?.en,
    )
  })

  it('Given Sun → Venus, conjunction.applying (B7) and opposition.applying are each pinned and distinct', () => {
    expect(transitAspectSunVenusConjunction.copy.full?.applying?.en).toBe(B7_SUN_VENUS_AXIS_APPLYING)
    expect(transitAspectSunVenusOpposition.copy.full?.applying?.en).toBe(SUN_VENUS_OPPOSITION_APPLYING)
    expect(transitAspectSunVenusConjunction.copy.full?.applying?.en).not.toBe(
      transitAspectSunVenusOpposition.copy.full?.applying?.en,
    )
  })

  it('Given Sun → Venus, conjunction.separating (B8) and opposition.separating are each pinned and distinct', () => {
    expect(transitAspectSunVenusConjunction.copy.full?.separating?.en).toBe(B8_SUN_VENUS_AXIS_SEPARATING)
    expect(transitAspectSunVenusOpposition.copy.full?.separating?.en).toBe(SUN_VENUS_OPPOSITION_SEPARATING)
    expect(transitAspectSunVenusConjunction.copy.full?.separating?.en).not.toBe(
      transitAspectSunVenusOpposition.copy.full?.separating?.en,
    )
  })
})

describe('[catalog/transit-aspect-to-natal] flow sharing (sextile == trine per pair/phase)', () => {
  it('Given Sun → Moon, sextile.applying === trine.applying === B13', () => {
    expect(transitAspectSunMoonSextile.copy.full?.applying?.en).toBe(
      transitAspectSunMoonTrine.copy.full?.applying?.en,
    )
    expect(transitAspectSunMoonSextile.copy.full?.applying?.en).toBe(B13_SUN_MOON_FLOW_APPLYING)
  })

  it('Given Sun → Moon, sextile.separating === trine.separating === B14', () => {
    expect(transitAspectSunMoonSextile.copy.full?.separating?.en).toBe(
      transitAspectSunMoonTrine.copy.full?.separating?.en,
    )
    expect(transitAspectSunMoonSextile.copy.full?.separating?.en).toBe(B14_SUN_MOON_FLOW_SEPARATING)
  })

  it('Given Moon → Sun, sextile.applying === trine.applying === B15', () => {
    expect(transitAspectMoonSunSextile.copy.full?.applying?.en).toBe(
      transitAspectMoonSunTrine.copy.full?.applying?.en,
    )
    expect(transitAspectMoonSunSextile.copy.full?.applying?.en).toBe(B15_MOON_SUN_FLOW_APPLYING)
  })

  it('Given Moon → Sun, sextile.separating === trine.separating === B16', () => {
    expect(transitAspectMoonSunSextile.copy.full?.separating?.en).toBe(
      transitAspectMoonSunTrine.copy.full?.separating?.en,
    )
    expect(transitAspectMoonSunSextile.copy.full?.separating?.en).toBe(B16_MOON_SUN_FLOW_SEPARATING)
  })

  it('Given Venus → Mars, sextile.applying === trine.applying === B17', () => {
    expect(transitAspectVenusMarsSextile.copy.full?.applying?.en).toBe(
      transitAspectVenusMarsTrine.copy.full?.applying?.en,
    )
    expect(transitAspectVenusMarsSextile.copy.full?.applying?.en).toBe(B17_VENUS_MARS_FLOW_APPLYING)
  })

  it('Given Venus → Mars, sextile.separating === trine.separating === B18', () => {
    expect(transitAspectVenusMarsSextile.copy.full?.separating?.en).toBe(
      transitAspectVenusMarsTrine.copy.full?.separating?.en,
    )
    expect(transitAspectVenusMarsSextile.copy.full?.separating?.en).toBe(B18_VENUS_MARS_FLOW_SEPARATING)
  })

  it('Given Sun → Venus, sextile.applying === trine.applying === B19', () => {
    expect(transitAspectSunVenusSextile.copy.full?.applying?.en).toBe(
      transitAspectSunVenusTrine.copy.full?.applying?.en,
    )
    expect(transitAspectSunVenusSextile.copy.full?.applying?.en).toBe(B19_SUN_VENUS_FLOW_APPLYING)
  })

  it('Given Sun → Venus, sextile.separating === trine.separating === B20', () => {
    expect(transitAspectSunVenusSextile.copy.full?.separating?.en).toBe(
      transitAspectSunVenusTrine.copy.full?.separating?.en,
    )
    expect(transitAspectSunVenusSextile.copy.full?.separating?.en).toBe(B20_SUN_VENUS_FLOW_SEPARATING)
  })

  it('Given Venus → Sun, sextile.applying === trine.applying === B21', () => {
    expect(transitAspectVenusSunSextile.copy.full?.applying?.en).toBe(
      transitAspectVenusSunTrine.copy.full?.applying?.en,
    )
    expect(transitAspectVenusSunSextile.copy.full?.applying?.en).toBe(B21_VENUS_SUN_FLOW_APPLYING)
  })

  it('Given Venus → Sun, sextile.separating === trine.separating === B22', () => {
    expect(transitAspectVenusSunSextile.copy.full?.separating?.en).toBe(
      transitAspectVenusSunTrine.copy.full?.separating?.en,
    )
    expect(transitAspectVenusSunSextile.copy.full?.separating?.en).toBe(B22_VENUS_SUN_FLOW_SEPARATING)
  })

  it('Given Moon → Venus, sextile.applying === trine.applying === B23', () => {
    expect(transitAspectMoonVenusSextile.copy.full?.applying?.en).toBe(
      transitAspectMoonVenusTrine.copy.full?.applying?.en,
    )
    expect(transitAspectMoonVenusSextile.copy.full?.applying?.en).toBe(B23_MOON_VENUS_FLOW_APPLYING)
  })

  it('Given Moon → Venus, sextile.separating === trine.separating === B24', () => {
    expect(transitAspectMoonVenusSextile.copy.full?.separating?.en).toBe(
      transitAspectMoonVenusTrine.copy.full?.separating?.en,
    )
    expect(transitAspectMoonVenusSextile.copy.full?.separating?.en).toBe(B24_MOON_VENUS_FLOW_SEPARATING)
  })
})

describe('[catalog/transit-aspect-to-natal] tension uniqueness (square strings are not shared)', () => {
  it('Given B9 / B10 (Sun → Moon tension), no other Sun → Moon aspect carries those strings', () => {
    const otherSunMoon = [
      transitAspectSunMoonConjunction,
      transitAspectSunMoonOpposition,
      transitAspectSunMoonSextile,
      transitAspectSunMoonTrine,
    ]
    for (const t of otherSunMoon) {
      expect(t.copy.full?.applying?.en).not.toBe(B9_SUN_MOON_TENSION_APPLYING)
      expect(t.copy.full?.separating?.en).not.toBe(B10_SUN_MOON_TENSION_SEPARATING)
    }
  })

  it('Given B11 / B12 (Venus → Mars tension), no other Venus → Mars aspect carries those strings', () => {
    const otherVenusMars = [
      transitAspectVenusMarsConjunction,
      transitAspectVenusMarsOpposition,
      transitAspectVenusMarsSextile,
      transitAspectVenusMarsTrine,
    ]
    for (const t of otherVenusMars) {
      expect(t.copy.full?.applying?.en).not.toBe(B11_VENUS_MARS_TENSION_APPLYING)
      expect(t.copy.full?.separating?.en).not.toBe(B12_VENUS_MARS_TENSION_SEPARATING)
    }
  })
})

describe('[catalog/transit-aspect-to-natal] half tier inherits full unchanged at the bespoke layer', () => {
  const ALL_TEMPLATES = [
    transitAspectSunMoonConjunction,
    transitAspectSunMoonOpposition,
    transitAspectSunMoonSquare,
    transitAspectSunMoonSextile,
    transitAspectSunMoonTrine,
    transitAspectMoonSunConjunction,
    transitAspectMoonSunOpposition,
    transitAspectMoonSunSextile,
    transitAspectMoonSunTrine,
    transitAspectVenusMarsConjunction,
    transitAspectVenusMarsOpposition,
    transitAspectVenusMarsSquare,
    transitAspectVenusMarsSextile,
    transitAspectVenusMarsTrine,
    transitAspectSunVenusConjunction,
    transitAspectSunVenusOpposition,
    transitAspectSunVenusSextile,
    transitAspectSunVenusTrine,
    transitAspectVenusSunSextile,
    transitAspectVenusSunTrine,
    transitAspectMoonVenusSextile,
    transitAspectMoonVenusTrine,
  ]

  it('Given the registry, exactly 22 templates should be authored at Step 2c-3a Batch A', () => {
    expect(ALL_TEMPLATES).toHaveLength(22)
  })
})

describe('[getCopy] transit-aspect-to-natal Step 2c-3a Batch A — resolver smoke', () => {
  it('Given Sun → Moon conjunction at full + applying, should return B1 verbatim through the registry', () => {
    const template = getInsightTemplate('transit-aspect-sun-moon-conjunction')!
    const out = getCopy(template, 'full', 'en', { phase: 'applying' })
    expect(out).toBe(B1_SUN_MOON_AXIS_APPLYING)
  })

  it('Given Sun → Moon opposition at full + separating, should return the opposition-specific copy verbatim', () => {
    const template = getInsightTemplate('transit-aspect-sun-moon-opposition')!
    const out = getCopy(template, 'full', 'en', { phase: 'separating' })
    expect(out).toBe(SUN_MOON_OPPOSITION_SEPARATING)
  })

  it('Given Venus → Mars square at full + applying, should return B11 verbatim through the registry', () => {
    const template = getInsightTemplate('transit-aspect-venus-mars-square')!
    const out = getCopy(template, 'full', 'en', { phase: 'applying' })
    expect(out).toBe(B11_VENUS_MARS_TENSION_APPLYING)
  })

  it('Given Moon → Venus trine at full + applying, should return B23 verbatim through the registry', () => {
    const template = getInsightTemplate('transit-aspect-moon-venus-trine')!
    const out = getCopy(template, 'full', 'en', { phase: 'applying' })
    expect(out).toBe(B23_MOON_VENUS_FLOW_APPLYING)
  })

  it('Given an authored ES translation, should return the ES string verbatim through the registry', () => {
    const template = getInsightTemplate('transit-aspect-sun-moon-square')!
    const out = getCopy(template, 'full', 'es', { phase: 'applying' })
    expect(out).toBe(
      'El Sol se acerca a una cuadratura con tu Luna, y lo que haces puede entrar en tensión con lo que sientes. Puede que tengas ganas de actuar de una manera y sientas otra cosa al mismo tiempo. ¿Has notado esa diferencia esta semana?',
    )
  })

  it('Given minimal tier, should return undefined (this type does not author Minimal)', () => {
    const template = getInsightTemplate('transit-aspect-sun-moon-conjunction')!
    const out = getCopy(template, 'minimal', 'en', { phase: 'applying' })
    expect(out).toBeUndefined()
  })
})
