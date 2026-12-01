import { describe, expect, it, vi } from 'vitest'
import { widget } from '@tides/styleguide'
import { buildMoonSvg } from './build-moon-svg'
import { moodOrbPalette } from '../../../common/lib/mood-orb-keys'
import { splitColorAlpha } from './split-color-alpha'

vi.mock('react-native-svg', () => ({
  default: () => null,
  Circle: () => null,
  Defs: () => null,
  Mask: () => null,
  Path: () => null,
  RadialGradient: () => null,
  Rect: () => null,
  Stop: () => null,
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

type TerminatorArc = { limbSweep: number; termRx: number; termSweep: number }

const ARC = /A ([\d.]+),([\d.]+) 0 0 (\d) ([\d.-]+),([\d.-]+)/g

const terminatorPaths = (markup: string): { d: string; alpha: number }[] =>
  [...markup.matchAll(/<path d="([^"]+)" fill="white" fill-opacity="([\d.]+)" \/>/g)].map(
    (match) => ({ d: match[1] as string, alpha: Number(match[2]) }),
  )

const arcsOf = (path: string): TerminatorArc => {
  const arcs = [...path.matchAll(ARC)]
  const [limb, terminator] = arcs
  return {
    limbSweep: Number(limb![3]),
    termRx: Number(terminator![1]),
    termSweep: Number(terminator![3]),
  }
}

const CRESCENT = { known: true, illumination: 0.3, waxing: true } as const

type Extent = { minX: number; maxX: number; minY: number; maxY: number }

const attributesOf = (tag: string): Record<string, string> =>
  Object.fromEntries(
    [...tag.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)].map((match) => [match[1] as string, match[2] as string]),
  )

const circleExtents = (markup: string): Extent[] =>
  [...markup.matchAll(/<circle [^>]*\/>/g)].map((match) => {
    const attributes = attributesOf(match[0])
    const cx = Number(attributes.cx)
    const cy = Number(attributes.cy)
    const reach = Number(attributes.r) + Number(attributes['stroke-width'] ?? 0) / 2

    return { minX: cx - reach, maxX: cx + reach, minY: cy - reach, maxY: cy + reach }
  })

/**
 * `buildLitPath` walks between `(cx, cy ± ry)` on two arcs whose `rx` never exceeds
 * `ry`, so the widest radius in the path is its reach on both axes.
 */
const pathExtents = (markup: string): Extent[] =>
  terminatorPaths(markup).map(({ d }) => {
    const [, startX, startY] = d.match(/^M ([\d.-]+),([\d.-]+)/) as RegExpMatchArray
    const reach = Math.max(
      ...[...d.matchAll(ARC)].flatMap((arc) => [Number(arc[1]), Number(arc[2])]),
    )
    const cx = Number(startX)
    const cy = Number(startY) + reach

    return { minX: cx - reach, maxX: cx + reach, minY: cy - reach, maxY: cy + reach }
  })

const layerExtents = (markup: string): Extent[] => [
  ...circleExtents(markup),
  ...pathExtents(markup),
]

const furthestFromCentre = (extent: Extent, centre: number): number =>
  Math.max(centre - extent.minX, extent.maxX - centre, centre - extent.minY, extent.maxY - centre)

type Stop = { offset: number; alpha: number }

const stopsOf = (markup: string, id: string): Stop[] => {
  const opens = markup.indexOf(`<radialGradient id="${id}"`)
  if (opens < 0) return []

  return [
    ...markup
      .slice(opens, markup.indexOf('</radialGradient>', opens))
      .matchAll(/<stop offset="([\d.]+)%" [^>]*stop-opacity="([\d.]+)"/g),
  ].map((match) => ({ offset: Number(match[1]) / 100, alpha: Number(match[2]) }))
}

/**
 * AndroidSVG interpolates linearly between stops, so this is what the device paints between
 * them — not a model of it.
 */
const alphaAtOffset = (stops: readonly Stop[], offset: number): number => {
  const next = stops.findIndex((stop) => stop.offset >= offset)
  if (next <= 0) return stops[0]!.alpha
  const before = stops[next - 1]!
  const after = stops[next]!
  const span = after.offset - before.offset

  return span === 0
    ? before.alpha
    : before.alpha + ((offset - before.offset) / span) * (after.alpha - before.alpha)
}

const veilCircleOf = (markup: string): Record<string, string> =>
  attributesOf(markup.match(/<circle [^>]*url\(#veil\)[^>]*\/>/)![0])

describe('[buildMoonSvg] terminator geometry', () => {
  it('Given a 30%-lit waxing moon in the northern hemisphere, should draw the innermost region on the right limb with the remapped terminator radius', () => {
    const { markup } = buildMoonSvg({
      moon: CRESCENT,
      moonSize: 60,
      glowMoodIdx: null,
      southern: false,
    })

    const innermost = terminatorPaths(markup).at(-1)!

    expect(innermost.alpha).toBe(1)
    expect(innermost.d.startsWith('M 46,14.5 ')).toBe(true)
    expect(arcsOf(innermost.d).limbSweep).toBe(1)
    expect(arcsOf(innermost.d).termSweep).toBe(0)
    expect(arcsOf(innermost.d).termRx).toBeCloseTo(14.1, 6)
  })

  it('Given the same moon read from a southern latitude, should invert both sweep flags and nothing else', () => {
    const northern = buildMoonSvg({
      moon: CRESCENT,
      moonSize: 60,
      glowMoodIdx: null,
      southern: false,
    })
    const southern = buildMoonSvg({
      moon: CRESCENT,
      moonSize: 60,
      glowMoodIdx: null,
      southern: true,
    })

    const north = arcsOf(terminatorPaths(northern.markup).at(-1)!.d)
    const south = arcsOf(terminatorPaths(southern.markup).at(-1)!.d)

    expect(south.limbSweep).toBe(0)
    expect(south.termSweep).toBe(1)
    expect(south.termRx).toBeCloseTo(north.termRx, 10)
  })

  it('Given a waning moon, should mirror the waxing construction rather than reuse its sweeps', () => {
    const { markup } = buildMoonSvg({
      moon: { known: true, illumination: 0.3, waxing: false },
      moonSize: 60,
      glowMoodIdx: null,
      southern: false,
    })

    const innermost = arcsOf(terminatorPaths(markup).at(-1)!.d)

    expect(innermost.limbSweep).toBe(0)
    expect(innermost.termSweep).toBe(1)
  })

  it('Given a gibbous moon, should nest twelve regions inward on the gibbous sweep rather than reuse the crescent one', () => {
    const { markup } = buildMoonSvg({
      moon: { known: true, illumination: 0.73, waxing: true },
      moonSize: 60,
      glowMoodIdx: null,
      southern: false,
    })

    const arcs = terminatorPaths(markup).map((path) => arcsOf(path.d))

    expect(arcs).toHaveLength(widget.moonSoft.steps)
    expect(arcs.every((arc) => arc.termSweep === 1)).toBe(true)
    for (let index = 1; index < arcs.length; index += 1) {
      expect(arcs[index]!.termRx).toBeLessThan(arcs[index - 1]!.termRx)
    }
  })

  it('Given a half moon, should straddle 0.5 with the terminator collapsing to a straight edge and no negative radius', () => {
    const { markup } = buildMoonSvg({
      moon: { known: true, illumination: 0.5, waxing: true },
      moonSize: 60,
      glowMoodIdx: null,
      southern: false,
    })

    const arcs = terminatorPaths(markup).map((path) => arcsOf(path.d))

    expect(arcs.every((arc) => arc.termRx >= 0)).toBe(true)
    expect(arcs.filter((arc) => arc.termRx === 0)).toHaveLength(1)
    expect(arcs.slice(0, 5).every((arc) => arc.termSweep === 1)).toBe(true)
    expect(arcs.slice(6).every((arc) => arc.termSweep === 0)).toBe(true)
  })
})

describe('[buildMoonSvg] the softening stack', () => {
  it('Given a crescent, should paint twelve nested regions at the locked incremental alphas, outermost first', () => {
    const { markup } = buildMoonSvg({
      moon: CRESCENT,
      moonSize: 60,
      glowMoodIdx: null,
      southern: false,
    })

    expect(terminatorPaths(markup).map((path) => path.alpha)).toEqual([
      ...widget.moonSoft.stepAlpha,
    ])
  })

  it('Given the mask, should erode the limb last so the fade multiplies everything the terminator accumulated', () => {
    const { markup } = buildMoonSvg({
      moon: CRESCENT,
      moonSize: 60,
      glowMoodIdx: null,
      southern: false,
    })

    const mask = markup.slice(markup.indexOf('<mask'), markup.indexOf('</mask>'))

    expect(mask.indexOf('url(#limbFade)')).toBeGreaterThan(mask.lastIndexOf('fill="white"'))
    expect(mask.startsWith('<mask id="litCore"><rect x="0" y="0"')).toBe(true)
  })

  it('Given a 4%-lit crescent, should hold the limb-fade stops inside the crescent rather than smear across it', () => {
    const { markup } = buildMoonSvg({
      moon: { known: true, illumination: 0.04, waxing: true },
      moonSize: 38,
      glowMoodIdx: null,
      southern: false,
    })

    const stops = [
      ...markup
        .slice(markup.indexOf('id="limbFade"'))
        .matchAll(/<stop offset="([\d.]+)%" stop-color="rgb\(0,0,0\)" stop-opacity="([\d.]+)"/g),
    ].map((match) => [Number(match[1]) / 100, Number(match[2])] as const)

    expect(stops.map(([, opacity]) => opacity)).toEqual([...widget.moonSoft.limbFadeAlpha])
    expect(stops[2]![0]).toBeCloseTo(1 / widget.moonSoft.limbFadeRadiusMul, 3)
    expect(stops[4]![0] - stops[0]![0]).toBeCloseTo(0.028 / widget.moonSoft.limbFadeRadiusMul, 3)
  })

  it('Given no filter primitive exists in AndroidSVG, should reach for none of them', () => {
    const { markup } = buildMoonSvg({
      moon: CRESCENT,
      moonSize: 60,
      glowMoodIdx: 2,
      southern: false,
    })

    expect(markup).not.toContain('filter')
    expect(markup).not.toContain('feGaussianBlur')
    expect(markup).not.toContain('gradientUnits')
    expect(markup).not.toContain('gradientTransform')
  })
})

describe('[buildMoonSvg] canvas', () => {
  it('Given a mood glow arrives or leaves, should keep the canvas byte-identical — checking in never moves the glyph', () => {
    const idle = buildMoonSvg({ moon: CRESCENT, moonSize: 60, glowMoodIdx: null, southern: false })
    const held = buildMoonSvg({ moon: CRESCENT, moonSize: 60, glowMoodIdx: 2, southern: false })
    const unknown = buildMoonSvg({
      moon: { known: false },
      moonSize: 60,
      glowMoodIdx: null,
      southern: false,
    })

    expect(idle.canvasSize).toBe(92)
    expect(held.canvasSize).toBe(idle.canvasSize)
    expect(unknown.canvasSize).toBe(idle.canvasSize)
    expect(held.markup).toContain('viewBox="0 0 92 92"')
    expect(idle.markup).toContain('viewBox="0 0 92 92"')
  })
})

describe('[buildMoonSvg] the halo fits its canvas', () => {
  const GLYPH_SIZES = [
    widget.sky.glyphSize.small,
    widget.sky.glyphSize.medium,
    widget.sky.glyphSize.large,
    widget.moonSize.textlessSmall,
    widget.moonSize.textlessMedium,
  ]

  const PHASES = [0.011, 0.05, 0.18, 0.3, 0.5, 0.73, 0.9, 0.995, 1]

  const sweep = function* () {
    for (const moonSize of GLYPH_SIZES) {
      for (const illumination of PHASES) {
        for (const waxing of [true, false]) {
          for (const glowMoodIdx of [null, 0, 4]) {
            yield {
              where: `${moonSize}dp · ${illumination} · ${waxing ? 'waxing' : 'waning'} · glow ${glowMoodIdx}`,
              glowMoodIdx,
              ...buildMoonSvg({
                moon: { known: true, illumination, waxing },
                moonSize,
                glowMoodIdx,
                southern: false,
              }),
            }
          }
        }
      }
    }
  }

  it('Given every phase, glyph size and mood, should keep every drawn layer inside the canvas — measured off the emitted geometry, not off the multipliers, because the veil is anchored on the lit limb rather than on the disc centre', () => {
    for (const { where, markup, canvasSize } of sweep()) {
      for (const extent of layerExtents(markup)) {
        expect(extent.minX, where).toBeGreaterThanOrEqual(0)
        expect(extent.minY, where).toBeGreaterThanOrEqual(0)
        expect(extent.maxX, where).toBeLessThanOrEqual(canvasSize)
        expect(extent.maxY, where).toBeLessThanOrEqual(canvasSize)
      }
    }
  })

  it('Given each glyph size, should hold a canvas of exactly the disc plus one plate inset on every side — the halo’s reach is a property of the plate it sits on, not of the glyph', () => {
    for (const moonSize of GLYPH_SIZES) {
      const { canvasSize } = buildMoonSvg({
        moon: CRESCENT,
        moonSize,
        glowMoodIdx: null,
        southern: false,
      })

      expect(canvasSize / 2, `${moonSize}dp`).toBe(moonSize / 2 + widget.sky.padding)
    }
  })

  it('Given every phase, glyph size and mood alike, should let the halo and only the halo reach the canvas edge — short of it leaves the plate’s own gutter dark, past it is cut by the bitmap, and either way the reach no longer answers to the composition', () => {
    for (const { where, markup, canvasSize } of sweep()) {
      const centre = canvasSize / 2
      const reach = layerExtents(markup).map((extent) => furthestFromCentre(extent, centre))

      expect(Math.max(...reach), where).toBe(centre)
    }
  })

  it('Given a thin crescent, should carry the veil off the disc centre so its far edge is measured from the anchor rather than from its own radius', () => {
    const moonSize = widget.sky.glyphSize.medium
    const { markup, canvasSize } = buildMoonSvg({
      moon: { known: true, illumination: 0.05, waxing: true },
      moonSize,
      glowMoodIdx: null,
      southern: false,
    })
    const veil = veilCircleOf(markup)
    const offset = Number(veil.cx) - canvasSize / 2

    expect(offset).toBeGreaterThan(0)
    expect(offset + Number(veil.r)).toBeGreaterThan(Number(veil.r))
    expect(offset + Number(veil.r)).toBeLessThanOrEqual(canvasSize / 2)
  })

  it('Given any phase up to half-lit, should draw the veil at exactly the extent its token declares — the canvas clamp is a ceiling the near-full veil brushes, never the value that governs the layer', () => {
    for (const moonSize of GLYPH_SIZES) {
      for (const illumination of [0.05, 0.18, 0.3, 0.5]) {
        const { markup } = buildMoonSvg({
          moon: { known: true, illumination, waxing: true },
          moonSize,
          glowMoodIdx: null,
          southern: false,
        })
        const anchorRadius =
          Math.max(illumination, widget.moonVeil.anchorMinRadius) * (moonSize / 2)

        expect(Number(veilCircleOf(markup).r), `${moonSize}dp · ${illumination}`).toBeCloseTo(
          anchorRadius * widget.moonVeil.extentMul,
          3,
        )
      }
    }
  })

  it('Given a full moon at the large glyph, should compress the veil into the canvas — its extent was authored against a canvas twice the disc and now asks for more than the plate’s gutter can hold', () => {
    const moonSize = widget.sky.glyphSize.large
    const { markup, canvasSize } = buildMoonSvg({
      moon: { known: true, illumination: 1, waxing: true },
      moonSize,
      glowMoodIdx: null,
      southern: false,
    })

    expect((moonSize / 2) * widget.moonVeil.extentMul).toBeGreaterThan(canvasSize / 2)
    expect(Number(veilCircleOf(markup).r)).toBe(canvasSize / 2)
  })
})

describe('[buildMoonSvg] the halo profile', () => {
  const MEDIUM = widget.sky.glyphSize.medium

  const haloOf = (id: string, glowMoodIdx: number | null) => {
    const { markup, canvasSize } = buildMoonSvg({
      moon: CRESCENT,
      moonSize: MEDIUM,
      glowMoodIdx,
      southern: false,
    })

    return { stops: stopsOf(markup, id), radius: MEDIUM / 2, reach: canvasSize / 2 }
  }

  it('Given the cream halo, should anchor its falloff on the limb — the ramp used to begin at 0.49r, behind an opaque disc, so the peak the design declared was spent where nothing could see it and only the exhausted tail emerged', () => {
    const { stops, radius, reach } = haloOf('creamHalo', null)
    const [core, limb] = stops

    expect(core!.offset).toBe(0)
    expect(core!.alpha).toBe(widget.moonHalo.limbAlpha)
    expect(limb!.offset).toBeCloseTo(radius / reach, 5)
    expect(limb!.alpha).toBe(widget.moonHalo.limbAlpha)
  })

  it('Given the disc it sits behind, should hold the halo flat all the way to the limb and fall only outside it — a ramp that starts inside the disc also vignettes the dark face toward its own rim, which is what made the silhouette read as a hole rather than a body', () => {
    const { stops, radius, reach } = haloOf('creamHalo', null)
    const limbOffset = radius / reach

    for (const rho of [0, 0.25, 0.5, 0.75, 0.99]) {
      expect(alphaAtOffset(stops, rho * limbOffset)).toBeCloseTo(widget.moonHalo.limbAlpha, 6)
    }
    expect(alphaAtOffset(stops, limbOffset * 1.01)).toBeLessThan(widget.moonHalo.limbAlpha)
  })

  it('Given the plate’s own gutter, should sample the halo every quarter-sigma across it and land on the plate edge at two sigma', () => {
    const { stops, radius, reach } = haloOf('creamHalo', null)
    const sigma = widget.sky.padding * widget.moonHalo.blurRatio

    for (const { sigmasFromLimb, alphaOfLimb } of widget.moonHalo.decay) {
      expect(
        alphaAtOffset(stops, (radius + sigmasFromLimb * sigma) / reach),
        `${sigmasFromLimb}σ`,
      ).toBeCloseTo(widget.moonHalo.limbAlpha * alphaOfLimb, 4)
    }
    expect(stops.at(-2)!.offset).toBe(1)
    expect(stops.at(-1)).toEqual({ offset: 1, alpha: 0 })
  })

  it('Given a held mood, should reproduce the shipped tint exactly inside the disc — the warmth on a checked-in day is unchanged, only where it ends is', () => {
    const { stops, radius, reach } = haloOf('moodHalo', 4)
    const glow = splitColorAlpha(moodOrbPalette(4)!.glow)

    for (const [rho, share] of [
      [0, 1],
      [0.5, 0.75],
      [1, 0.5],
    ] as const) {
      expect(alphaAtOffset(stops, (rho * radius) / reach), `${rho}r`).toBeCloseTo(
        glow.opacity * share,
        6,
      )
    }
  })

  it('Given both tints, should ride one geometry so neither can outrun the other or the plate', () => {
    const cream = haloOf('creamHalo', 4)
    const mood = haloOf('moodHalo', 4)

    expect(mood.stops.map((stop) => stop.offset)).toEqual(cream.stops.map((stop) => stop.offset))
  })
})

describe('[buildMoonSvg] degenerate phases', () => {
  it('Given an unknown moon, should draw the halo and the body but never a mask or a lit region', () => {
    const { markup } = buildMoonSvg({
      moon: { known: false },
      moonSize: 40,
      glowMoodIdx: null,
      southern: false,
    })

    expect(markup).toContain('url(#creamHalo)')
    expect(markup).not.toContain('<mask')
    expect(markup).not.toContain('url(#lit)')
    expect(markup).not.toContain('url(#veil)')
  })

  it('Given a moon at true new, should render the same dark body as an unknown one', () => {
    const dark = buildMoonSvg({
      moon: { known: true, illumination: 0.005, waxing: true },
      moonSize: 40,
      glowMoodIdx: null,
      southern: false,
    })
    const unknown = buildMoonSvg({
      moon: { known: false },
      moonSize: 40,
      glowMoodIdx: null,
      southern: false,
    })

    expect(dark.markup).toBe(unknown.markup)
  })

  it('Given a full moon, should mask with the limb fade alone rather than a terminator stack', () => {
    const { markup } = buildMoonSvg({
      moon: { known: true, illumination: 0.995, waxing: true },
      moonSize: 60,
      glowMoodIdx: null,
      southern: false,
    })

    expect(terminatorPaths(markup)).toHaveLength(0)
    expect(markup).toContain('<mask')
    expect(markup).toContain('url(#lit)')
    expect(markup).toContain('<circle cx="46" cy="46" r="31.5" fill="white" />')
  })
})

describe('[buildMoonSvg] ink', () => {
  it('Given the unlit body, should carry the sky widget fill and the near-silent rim, not the iOS-mirrored values', () => {
    const { markup } = buildMoonSvg({
      moon: CRESCENT,
      moonSize: 60,
      glowMoodIdx: null,
      southern: false,
    })

    expect(markup).toContain(`fill-opacity="${widget.sky.unlitFill}"`)
    expect(markup).toContain(`stroke-opacity="${widget.sky.rim.opacity}"`)
    expect(markup).toContain(`stroke-width="${widget.sky.rim.strokeWidth}"`)
    expect(widget.sky.rim.opacity).toBeLessThan(widget.moon.rimOpacity)
  })

  it('Given the lit ramp, should stay on one warm cream-to-tan scale — no second accent hue enters the glyph', () => {
    const { markup } = buildMoonSvg({
      moon: CRESCENT,
      moonSize: 60,
      glowMoodIdx: null,
      southern: false,
    })

    expect(markup).toContain('rgb(253,247,232)')
    expect(markup).toContain('rgb(239,228,200)')
    expect(markup).toContain('rgb(203,188,152)')
    expect(markup).toContain('rgb(139,125,96)')
    expect(markup).toContain('rgb(242,232,207)')
  })

  it('Given a waxing and a waning moon, should mirror the lit gradient centre and nothing vertical', () => {
    const waxing = buildMoonSvg({
      moon: CRESCENT,
      moonSize: 60,
      glowMoodIdx: null,
      southern: false,
    })
    const waning = buildMoonSvg({
      moon: { known: true, illumination: 0.3, waxing: false },
      moonSize: 60,
      glowMoodIdx: null,
      southern: false,
    })

    expect(waxing.markup).toContain('<radialGradient id="lit" cx="60.77%" cy="42.31%" r="47.69%">')
    expect(waning.markup).toContain('<radialGradient id="lit" cx="39.23%" cy="42.31%" r="47.69%">')
  })

  it('Given a held mood, should lay its tint under the cream halo on the same circle rather than beside it on a wider one', () => {
    const { markup } = buildMoonSvg({
      moon: CRESCENT,
      moonSize: 60,
      glowMoodIdx: 4,
      southern: false,
    })

    expect(markup.indexOf('url(#moodHalo)')).toBeLessThan(markup.indexOf('url(#creamHalo)'))
    expect(markup).toContain('<circle cx="46" cy="46" r="46" fill="url(#moodHalo)" />')
    expect(markup).toContain('<circle cx="46" cy="46" r="46" fill="url(#creamHalo)" />')
  })

  it('Given a mood index outside the palette, should draw no tint rather than throw', () => {
    expect(() =>
      buildMoonSvg({ moon: CRESCENT, moonSize: 60, glowMoodIdx: 9, southern: false }),
    ).not.toThrow()

    const { markup } = buildMoonSvg({
      moon: CRESCENT,
      moonSize: 60,
      glowMoodIdx: 9,
      southern: false,
    })

    expect(markup).not.toContain('moodHalo')
  })

  it('Given the dim variant, should apply the large-layout dimming to the lit layers and the unlit fill alike', () => {
    const { markup } = buildMoonSvg({
      moon: CRESCENT,
      moonSize: 60,
      dim: true,
      glowMoodIdx: null,
      southern: false,
    })

    expect(markup).toContain(`fill-opacity="${widget.largeMoonDim.unlitFill}"`)
    expect(markup).toContain(`<g opacity="${widget.largeMoonDim.discOpacity}">`)
  })

  it('Given no southern flag at all — an older payload — should draw the northern limb', () => {
    const implicit = buildMoonSvg({ moon: CRESCENT, moonSize: 60, glowMoodIdx: null })
    const explicit = buildMoonSvg({
      moon: CRESCENT,
      moonSize: 60,
      glowMoodIdx: null,
      southern: false,
    })

    expect(implicit.markup).toBe(explicit.markup)
  })
})
