import { describe, expect, it } from 'vitest'
import { DEFAULT_SKY_NOTE_POOL_SIZES } from '@tides/astro'
import { SKY_NOTE_POOL_SIZES } from './pool-sizes'
import { moonPassageCopy } from './moon-passage'
import { moonIngressCopy } from './moon-ingress'
import { quarterMoonCopy, quarterMoonCopySignFree } from './quarter-moon'
import {
  lunationCopy,
  lunationCopySignFree,
  lunationAnticipationCopy,
  lunationAnticipationCopySignFree,
} from './lunation'
import { innerPlanetIngressCopy } from './inner-planet-ingress'
import { mercuryStationCopy } from './mercury-station'
import { skyAspectCopy } from './sky-aspect'
import type { ZodiacSign } from '../../types'

const ZODIAC_SIGNS: readonly ZodiacSign[] = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
]

describe('[SKY_NOTE_POOL_SIZES] matches the actual authored variant counts per family', () => {
  it('Given moon-passage, should have 2 variants for every sign × tide cell', () => {
    for (const sign of ZODIAC_SIGNS) {
      expect(moonPassageCopy[sign].waxing).toHaveLength(SKY_NOTE_POOL_SIZES['moon-passage'])
      expect(moonPassageCopy[sign].waning).toHaveLength(SKY_NOTE_POOL_SIZES['moon-passage'])
    }
    expect(SKY_NOTE_POOL_SIZES['moon-passage']).toBe(2)
  })

  it('Given moon-ingress, should have 2 day-of variants for every sign', () => {
    for (const sign of ZODIAC_SIGNS) {
      expect(moonIngressCopy[sign]).toHaveLength(SKY_NOTE_POOL_SIZES['moon-ingress'])
    }
    expect(SKY_NOTE_POOL_SIZES['moon-ingress']).toBe(2)
  })

  it('Given quarter-moon, should have 3 variants per quarter', () => {
    expect(quarterMoonCopy.first).toHaveLength(SKY_NOTE_POOL_SIZES['quarter-moon'])
    expect(quarterMoonCopy.last).toHaveLength(SKY_NOTE_POOL_SIZES['quarter-moon'])
    expect(SKY_NOTE_POOL_SIZES['quarter-moon']).toBe(3)
  })

  it('Given lunation, should have 3 day-of variants per event', () => {
    expect(lunationCopy.new).toHaveLength(SKY_NOTE_POOL_SIZES.lunation)
    expect(lunationCopy.full).toHaveLength(SKY_NOTE_POOL_SIZES.lunation)
    expect(SKY_NOTE_POOL_SIZES.lunation).toBe(3)
  })

  it('Given sun-ingress, should have exactly 1 authored entry per sign (no rotation)', () => {
    expect(SKY_NOTE_POOL_SIZES['sun-ingress']).toBe(1)
  })

  it('Given inner-planet-ingress, should have 2 motion-frame variants per planet', () => {
    expect(innerPlanetIngressCopy.mercury).toHaveLength(SKY_NOTE_POOL_SIZES['inner-planet-ingress'])
    expect(innerPlanetIngressCopy.venus).toHaveLength(SKY_NOTE_POOL_SIZES['inner-planet-ingress'])
    expect(innerPlanetIngressCopy.mars).toHaveLength(SKY_NOTE_POOL_SIZES['inner-planet-ingress'])
    expect(SKY_NOTE_POOL_SIZES['inner-planet-ingress']).toBe(2)
  })

  it('Given mercury-station, should have 2 variants per direction', () => {
    expect(mercuryStationCopy.rx).toHaveLength(SKY_NOTE_POOL_SIZES['mercury-station'])
    expect(mercuryStationCopy.direct).toHaveLength(SKY_NOTE_POOL_SIZES['mercury-station'])
    expect(SKY_NOTE_POOL_SIZES['mercury-station']).toBe(2)
  })

  it('Given sky-aspect, should have 3 variants per aspect family', () => {
    expect(skyAspectCopy.meeting).toHaveLength(SKY_NOTE_POOL_SIZES['sky-aspect'])
    expect(skyAspectCopy.flow).toHaveLength(SKY_NOTE_POOL_SIZES['sky-aspect'])
    expect(skyAspectCopy.tension).toHaveLength(SKY_NOTE_POOL_SIZES['sky-aspect'])
    expect(SKY_NOTE_POOL_SIZES['sky-aspect']).toBe(3)
  })

  it('Given the real pool sizes, should equal the engine defaults (catalog authored at spec minimums)', () => {
    expect(SKY_NOTE_POOL_SIZES).toEqual(DEFAULT_SKY_NOTE_POOL_SIZES)
  })
})

describe('[sign-free sky-note pools] sized 1:1 with their sign-bearing siblings', () => {
  it('Given lunation, should have the same variant count sign-free as sign-bearing, per event', () => {
    expect(lunationCopySignFree.new).toHaveLength(lunationCopy.new.length)
    expect(lunationCopySignFree.full).toHaveLength(lunationCopy.full.length)
  })

  it('Given lunation anticipation, should have the same variant count sign-free as sign-bearing, per event', () => {
    expect(lunationAnticipationCopySignFree.new).toHaveLength(lunationAnticipationCopy.new.length)
    expect(lunationAnticipationCopySignFree.full).toHaveLength(lunationAnticipationCopy.full.length)
  })

  it('Given quarter-moon, should have the same variant count sign-free as sign-bearing, per quarter', () => {
    expect(quarterMoonCopySignFree.first).toHaveLength(quarterMoonCopy.first.length)
    expect(quarterMoonCopySignFree.last).toHaveLength(quarterMoonCopy.last.length)
  })
})
