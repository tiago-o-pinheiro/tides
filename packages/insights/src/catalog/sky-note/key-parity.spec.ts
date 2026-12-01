import { describe, expect, it } from 'vitest'
import type { Lang } from '../../types'
import { moonPassageCopy } from './moon-passage'
import { moonIngressCopy, moonIngressAnticipationCopy } from './moon-ingress'
import { quarterMoonCopy, quarterMoonCopySignFree } from './quarter-moon'
import {
  lunationCopy,
  lunationCopySignFree,
  lunationEclipseCopy,
  lunationAnticipationCopy,
  lunationAnticipationCopySignFree,
} from './lunation'
import { sunIngressCopy, sunIngressAnticipationCopy } from './sun-ingress'
import {
  innerPlanetIngressCopy,
  innerPlanetIngressAnticipationCopy,
} from './inner-planet-ingress'
import { mercuryStationCopy } from './mercury-station'
import { skyAspectCopy } from './sky-aspect'
import { moonGlowCopy } from './moon-glow'
import type { SkyNoteCopy } from './types'

const LANGS: readonly Lang[] = ['en', 'es',  'pt-br']

const isSkyNoteCopy = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && 'en' in value

type Leaf = { path: string }

const collectLeaves = (node: unknown, path: string, sink: Leaf[]): void => {
  if (typeof node !== 'object' || node === null) return
  if (isSkyNoteCopy(node)) {
    sink.push({ path })
    return
  }
  if (Array.isArray(node)) {
    node.forEach((child, i) => collectLeaves(child, `${path}[${i}]`, sink))
    return
  }
  for (const [key, child] of Object.entries(node)) {
    collectLeaves(child, path === '' ? key : `${path}.${key}`, sink)
  }
}

const valueAt = (root: unknown, path: string): SkyNoteCopy => {
  const segments = path.replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean)
  let current: unknown = root
  for (const segment of segments) {
    current = (current as Record<string, unknown>)[segment]
  }
  return current as SkyNoteCopy
}

const roots: Array<{ family: string; root: unknown }> = [
  { family: 'moon-passage', root: moonPassageCopy },
  { family: 'moon-ingress', root: moonIngressCopy },
  { family: 'moon-ingress.anticipation', root: moonIngressAnticipationCopy },
  { family: 'quarter-moon', root: quarterMoonCopy },
  { family: 'quarter-moon.sign-free', root: quarterMoonCopySignFree },
  { family: 'lunation', root: lunationCopy },
  { family: 'lunation.sign-free', root: lunationCopySignFree },
  { family: 'lunation.eclipse', root: lunationEclipseCopy },
  { family: 'lunation.anticipation', root: lunationAnticipationCopy },
  { family: 'lunation.anticipation.sign-free', root: lunationAnticipationCopySignFree },
  { family: 'sun-ingress', root: sunIngressCopy },
  { family: 'sun-ingress.anticipation', root: sunIngressAnticipationCopy },
  { family: 'inner-planet-ingress', root: innerPlanetIngressCopy },
  { family: 'inner-planet-ingress.anticipation', root: innerPlanetIngressAnticipationCopy },
  { family: 'mercury-station', root: mercuryStationCopy },
  { family: 'sky-aspect', root: skyAspectCopy },
  { family: 'moon-glow', root: moonGlowCopy },
]

const cells = roots.flatMap(({ family, root }) => {
  const sink: Leaf[] = []
  collectLeaves(root, '', sink)
  return sink.map((leaf) => ({ coordinate: `${family}${leaf.path ? `.${leaf.path}` : ''}`, root, leafPath: leaf.path }))
})

describe('[sky-note catalog] key parity across the three locales', () => {
  it.each(cells)('Given $coordinate, should have all three locales as non-empty strings', ({ root, leafPath }) => {
    const copy = valueAt(root, leafPath)
    for (const lang of LANGS) {
      expect(typeof copy[lang]).toBe('string')
      expect(copy[lang].length).toBeGreaterThan(0)
    }
  })
})

describe('[quarter-moon catalog] phase direction', () => {
  it('preserves waxing and waning in the Portuguese third variants', () => {
    expect(quarterMoonCopy.first[2]?.['pt-br']).toContain('cresce')
    expect(quarterMoonCopy.last[2]?.['pt-br']).toContain('mingua')
    expect(quarterMoonCopySignFree.first[2]?.['pt-br']).toContain('crescendo')
    expect(quarterMoonCopySignFree.last[2]?.['pt-br']).toContain('minguando')
  })
})

describe('[mercury-station catalog] event timing', () => {
  it('describes the retrograde station as happening now in Spanish', () => {
    for (const copy of mercuryStationCopy.rx) {
      expect(copy.es).not.toMatch(/\b(va a|pronto)\b/)
    }
  })
})
