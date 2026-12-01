import { describe, expect, it, vi } from 'vitest'
import { colors, widget } from '@tides/styleguide'
import { buildMoonSvg } from './build-moon-svg'
import { buildTodayOrbSvg, TODAY_ORB_CANVAS_SIZE } from './build-today-orb-svg'
import { MOOD_ORB_KEYS } from '../../../common/lib/mood-orb-keys'
import { splitColorAlpha } from './split-color-alpha'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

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

const { orbSize, intensity, idleOpacity, core, hotspot, outerGlow } = widget.today

type GradientStop = { offset: number; color: string; opacity: number }
type Gradient = { cx: string; cy: string; r: string; stops: GradientStop[] }

const circleRadii = (markup: string): number[] =>
  [...markup.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)].map((match) =>
    Number(match[3]),
  )

const circleCentres = (markup: string): string[] =>
  [...markup.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)].map(
    (match) => `${match[1]},${match[2]}`,
  )

const orbRadius = (markup: string): number => {
  const radii = circleRadii(markup)
  return radii[radii.length - 1]!
}

const layerOpacity = (markup: string): number =>
  Number(/<g opacity="([\d.]+)">/.exec(markup)![1])

const gradientOf = (markup: string, id: string): Gradient | null => {
  const match = new RegExp(
    `<radialGradient id="${id}" cx="([^"]+)" cy="([^"]+)" r="([^"]+)">(.*?)</radialGradient>`,
  ).exec(markup)
  if (match === null) return null

  const stops = [
    ...match[4]!.matchAll(
      /<stop offset="([\d.]+)%" stop-color="([^"]+)" stop-opacity="([\d.]+)" \/>/g,
    ),
  ].map((stop) => ({
    offset: Number(stop[1]) / 100,
    color: stop[2]!,
    opacity: Number(stop[3]),
  }))

  return { cx: match[1]!, cy: match[2]!, r: match[3]!, stops }
}

const alphaAt = (stops: readonly GradientStop[], offset: number): number => {
  const first = stops[0]!
  const last = stops[stops.length - 1]!
  if (offset <= first.offset) return first.opacity
  if (offset >= last.offset) return last.opacity

  for (let index = 1; index < stops.length; index += 1) {
    const from = stops[index - 1]!
    const to = stops[index]!
    if (offset > to.offset) continue
    const span = to.offset - from.offset
    return span === 0
      ? to.opacity
      : from.opacity + ((offset - from.offset) / span) * (to.opacity - from.opacity)
  }
  return last.opacity
}

const extentOf = (gradient: Gradient, circleRadius: number): number =>
  circleRadius * 2 * (Number(gradient.r.replace('%', '')) / 100)

const isMonotonic = (values: readonly number[], direction: 1 | -1): boolean =>
  values.every((value, index) => index === 0 || direction * (value - values[index - 1]!) > 0)

const held = (moodIdx: number, intensityFraction: number | null): string =>
  buildTodayOrbSvg({ moodIdx, intensityFraction })

const idle = (): string => buildTodayOrbSvg({ moodIdx: null, intensityFraction: null })

describe('[buildTodayOrbSvg] geometry invariance', () => {
  it('Given held and unheld, should draw on the same canvas at the same centre and the same diameter — the orb ignites in place, it never moves', () => {
    const heldMarkup = held(3, null)
    const idleMarkup = idle()

    expect(circleCentres(heldMarkup).at(-1)).toBe(circleCentres(idleMarkup).at(-1))
    expect(orbRadius(heldMarkup)).toBe(orbRadius(idleMarkup))
    expect(orbRadius(heldMarkup)).toBe(orbSize / 2)
  })

  it('Given every intensity from lowest to highest, should keep the centre pinned even as the diameter changes', () => {
    const centres = [0, 0.25, 0.5, 0.75, 1].map(
      (fraction) => circleCentres(held(3, fraction)).at(-1)!,
    )

    expect(new Set(centres).size).toBe(1)
    expect(centres[0]).toBe(circleCentres(idle()).at(-1))
  })

  it('Given any state or intensity, should keep the canvas a fixed size — a canvas that resized with the orb is exactly how the sky widget’s moon came to jump on check-in', () => {
    const canvases = [held(0, 0), held(4, 1), held(2, null), idle()].map(
      (markup) => /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(markup)![0],
    )

    expect(new Set(canvases).size).toBe(1)
    expect(TODAY_ORB_CANVAS_SIZE).toBe(
      Math.min(orbSize * 1.1 * (1 + 2 * outerGlow.blurRatio), widget.today.size),
    )
  })

  it('Given the plate is 110dp, should never hand the launcher a canvas wider than it — the orb used to be clipped at the top by a canvas 1.2dp too tall', () => {
    expect(TODAY_ORB_CANVAS_SIZE).toBeLessThanOrEqual(widget.today.size)
  })
})

describe('[buildTodayOrbSvg] intensity influence', () => {
  it('Given the intensity extremes, should scale the diameter by 0.86 and 1.10 of the base — 45dp to 58dp', () => {
    expect(orbRadius(held(3, 0)) * 2).toBeCloseTo(orbSize * intensity.diameterBase, 6)
    expect(orbRadius(held(3, 1)) * 2).toBeCloseTo(
      orbSize * (intensity.diameterBase + intensity.diameterRange),
      6,
    )
  })

  it('Given the intensity extremes, should move the layer opacity from 0.72 to 1', () => {
    expect(layerOpacity(held(3, 0))).toBeCloseTo(intensity.opacityBase, 6)
    expect(layerOpacity(held(3, 1))).toBeCloseTo(
      intensity.opacityBase + intensity.opacityRange,
      6,
    )
  })

  it('Given no intensity is known (the influence switched off, or an older payload), should draw the base diameter at full opacity — no influence at all', () => {
    expect(orbRadius(held(3, null)) * 2).toBe(orbSize)
    expect(layerOpacity(held(3, null))).toBe(1)
  })
})

describe('[buildTodayOrbSvg] idle orb', () => {
  it('Given no entry, should draw at the locked idle opacity, not the token value the handoff carried', () => {
    expect(layerOpacity(idle())).toBe(idleOpacity)
    expect(idleOpacity).toBe(0.38)
  })

  it('Given no entry, should draw neither the outer glow nor the bounce hotspot — only the halo and the core', () => {
    expect(circleRadii(idle())).toHaveLength(2)
    expect(gradientOf(idle(), 'todayOrbGlow')).toBeNull()
    expect(gradientOf(idle(), 'todayOrbHotspot')).toBeNull()
    expect(circleRadii(held(3, null))).toHaveLength(4)
  })

  it('Given no entry, should use the cool idle greys, never a mood colour', () => {
    const markup = idle()
    const core = splitColorAlpha(colors.orb.widgetIdle.core)

    expect(markup).toContain(`rgb(${core.r},${core.g},${core.b})`)
    for (const key of MOOD_ORB_KEYS) {
      const mood = splitColorAlpha(colors.orb[key].core)
      expect(markup).not.toContain(`rgb(${mood.r},${mood.g},${mood.b})`)
    }
  })
})

describe('[buildTodayOrbSvg] rendering constraints', () => {
  it('Given AndroidSVG 1.4 has no filter primitives, should express every soft edge as a radial gradient and emit no filter markup', () => {
    const markup = held(4, 1)

    expect(markup).not.toMatch(/<filter|feGaussianBlur|feColorMatrix|feTurbulence/)
    expect(markup).toContain('<radialGradient')
  })

  it('Given the design bans any outline, should emit no stroke on the orb at all', () => {
    expect(held(2, 0.5)).not.toContain('stroke')
    expect(idle()).not.toContain('stroke')
  })

  it('Given the halo, should fade to nothing at 66% of the distance to the corner of a box inset 34% beyond the orb — an `r` of 50% would fade it in half that reach', () => {
    const markup = held(2, null)
    const haloRadius = circleRadii(markup)[1]!
    const gradient = gradientOf(markup, 'todayOrbHalo')!

    expect(haloRadius).toBeCloseTo((orbSize / 2) * 1.68, 3)
    expect(gradient.r).toBe('70.711%')
    expect(extentOf(gradient, haloRadius)).toBeCloseTo(haloRadius * Math.SQRT2, 3)
    expect(markup).toContain('<stop offset="66%"')
  })

  it('Given the outer glow, should stand a Gaussian shoulder on the orb edge — half the halo’s alpha at the edge, nothing at its own centre, and gone by the canvas', () => {
    const markup = held(2, null)
    const haloAlpha = splitColorAlpha(colors.orb.neutral.halo).opacity
    const glowRadius = circleRadii(markup)[0]!
    const radius = orbRadius(markup)
    const gradient = gradientOf(markup, 'todayOrbGlow')!

    expect(glowRadius).toBeCloseTo(radius + orbSize * outerGlow.blurRatio, 3)
    expect(gradient.r).toBe('50%')
    expect(alphaAt(gradient.stops, 0)).toBe(0)
    expect(alphaAt(gradient.stops, radius / glowRadius)).toBeCloseTo(haloAlpha * 0.5, 6)
    expect(alphaAt(gradient.stops, 1)).toBe(0)
  })

  it('Given the outer glow, should never wash the plate — the old build held the halo’s full alpha flat across the whole orb and most of the plate, which is what read as a vignette', () => {
    const markup = held(2, null)
    const gradient = gradientOf(markup, 'todayOrbGlow')!
    const edgeStep = Math.round((orbRadius(markup) / circleRadii(markup)[0]!) * 100)
    const sampled = Array.from({ length: 101 }, (_, step) => alphaAt(gradient.stops, step / 100))

    expect(Math.max(...sampled)).toBe(sampled[edgeStep])
    expect(isMonotonic(sampled.slice(0, edgeStep + 1), 1)).toBe(true)
    expect(isMonotonic(sampled.slice(edgeStep), -1)).toBe(true)
  })

  it('Given the core, should run its gradient to the farthest corner and hold the mood colour before the shadow — an `r` of 50% put the far limb past the last stop and made the sphere read near-black', () => {
    const markup = held(2, null)
    const gradient = gradientOf(markup, 'todayOrbCore')!
    const coreInk = splitColorAlpha(colors.orb.neutral.core)

    expect(gradient.cx).toBe('38%')
    expect(gradient.cy).toBe('34%')
    expect(gradient.r).toBe('90.554%')
    expect(Number(gradient.r.replace('%', '')) / 100).toBeCloseTo(
      Math.hypot(1 - core.cxPct, 1 - core.cyPct),
      3,
    )
    expect(gradient.stops.slice(0, 2)).toEqual([
      { offset: 0, color: `rgb(${coreInk.r},${coreInk.g},${coreInk.b})`, opacity: 1 },
      {
        offset: core.holdStopPct,
        color: `rgb(${coreInk.r},${coreInk.g},${coreInk.b})`,
        opacity: 1,
      },
    ])
  })

  it('Given the held orb, should carry the bounce hotspot above the core, sized to the orb and gone before the limb', () => {
    const markup = held(2, null)
    const gradient = gradientOf(markup, 'todayOrbHotspot')!

    expect(gradient.cx).toBe('66%')
    expect(gradient.cy).toBe('70%')
    expect(gradient.r).toBe('96.208%')
    expect(Number(gradient.r.replace('%', '')) / 100).toBeCloseTo(
      Math.hypot(hotspot.cxPct, hotspot.cyPct),
      3,
    )
    expect(alphaAt(gradient.stops, hotspot.fadeStopPct)).toBe(0)
    expect(markup.indexOf('url(#todayOrbHotspot)')).toBeGreaterThan(
      markup.indexOf('url(#todayOrbCore)'),
    )
    expect(circleRadii(markup).at(-1)).toBe(orbRadius(markup))
  })
})

describe('[buildTodayOrbSvg] no ring at the orb edge', () => {
  const plateInk = splitColorAlpha(colors.background.base)
  const haloInk = splitColorAlpha(colors.orb.neutral.halo)

  const over = (alpha: number, backdrop: number): number =>
    alpha * haloInk.r + (1 - alpha) * backdrop

  const fieldAt = (markup: string, distance: number): number => {
    const glow = gradientOf(markup, 'todayOrbGlow')!
    const halo = gradientOf(markup, 'todayOrbHalo')!
    const glowAlpha = alphaAt(glow.stops, distance / extentOf(glow, circleRadii(markup)[0]!))
    const haloAlpha = alphaAt(halo.stops, distance / extentOf(halo, circleRadii(markup)[1]!))
    return over(haloAlpha, over(glowAlpha, plateInk.r))
  }

  it.each([0, 0.5, 1, null])(
    'Given intensity %s, should cross the orb edge with no step in the field behind it — half a level of ink either side is the whole tolerance',
    (intensityFraction) => {
      const markup = held(2, intensityFraction)
      const radius = orbRadius(markup)

      expect(
        Math.abs(fieldAt(markup, radius + 0.05) - fieldAt(markup, radius - 0.05)),
      ).toBeLessThan(0.5)
    },
  )

  it('Given the field, should fall away from the orb rather than plateau across it — no bright shelf, no dark edge to it', () => {
    const markup = held(2, null)
    const radius = orbRadius(markup)
    const outward = Array.from({ length: 40 }, (_, step) => fieldAt(markup, radius + step))

    for (let index = 1; index < outward.length; index += 1) {
      expect(outward[index]!).toBeLessThanOrEqual(outward[index - 1]! + 0.001)
    }
    expect(outward.at(-1)).toBeCloseTo(plateInk.r, 1)
  })
})

describe('[MOOD_ORB_KEYS]', () => {
  it('Given each mood index, should select the same palette entry the sky widget’s mood glow selects — the two lists cannot drift apart unnoticed', () => {
    MOOD_ORB_KEYS.forEach((key, moodIdx) => {
      const glow = splitColorAlpha(colors.orb[key].glow)
      const moonMarkup = buildMoonSvg({
        moon: { known: true, illumination: 0.5, waxing: true },
        moonSize: 34,
        dim: false,
        glowMoodIdx: moodIdx,
      }).markup

      expect(moonMarkup).toContain(`id="moodHalo"`)
      expect(moonMarkup).toContain(`rgb(${glow.r},${glow.g},${glow.b})`)
    })
  })
})
