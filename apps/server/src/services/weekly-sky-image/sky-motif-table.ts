import type { AspectType } from '@tides/astro'
import type { ZodiacSign } from '@tides/insights'

export type SkyMotifTable = {
  bySign: Record<ZodiacSign, { light: string; landform: string; constellation: string }>
  byLunation: Record<'new-moon' | 'full-moon' | 'eclipse', { sky: string }>
  byAspect: Record<AspectType, { lines: string }>
  byStation: Record<'retrograde' | 'direct', { lines: string }>
}

export const SKY_MOTIF_TABLE: SkyMotifTable = {
  bySign: {
    aries: {
      light: 'amber-warm dusk light on the near edges of the forms, a clear cold sky above, sandstone rim light',
      landform: 'a single steep ridge of sand and stone rising sharply, bare and wind-cut',
      constellation: 'an abstract angular figure of fine brass star lines, five stars, a sharp forward-leaning wedge',
    },
    taurus: {
      light: 'soft sage-green light settling on smooth forms, deep blue-green night above, quiet sandstone rim light',
      landform: 'broad terraced ridges of sand and stone, heavy, smooth and still',
      constellation: 'an abstract angular figure of fine brass star lines, six stars, a wide low cluster joined by two short arcs',
    },
    gemini: {
      light: 'pale cool light moving across the forms, bright air, a few brighter stars, thin sandstone rim light',
      landform: 'a ribbon of cloth lifted by wind above two parallel low ridges',
      constellation: 'an abstract angular figure of fine brass star lines, seven stars, two parallel lines of stars joined by cross strokes',
    },
    cancer: {
      light: 'dim silver-blue light pooling in the hollows, sage low light, very faint sandstone rim light',
      landform: 'a long narrow still channel of water under night blue, held between two low curved walls of stone',
      constellation: 'an abstract angular figure of fine brass star lines, five stars, an open inward-curving hook',
    },
    leo: {
      light: 'amber-warm dusk light glowing on the crests of the forms, gold-brass warmth, a clear dark sky above',
      landform: 'a broad high plateau of sand and stone with a proud lifted crest',
      constellation: 'an abstract angular figure of fine brass star lines, seven stars, a large open sweeping curve closed by a short bar',
    },
    virgo: {
      light: 'clear even light, pale sandstone tones, fine sage haze on the lower slopes',
      landform: 'finely terraced ridges of sand and stone, neat and carefully layered',
      constellation: 'an abstract angular figure of fine brass star lines, six stars, a slender zigzag with one long straight stroke',
    },
    libra: {
      light: 'balanced half-light, sage and sandstone tones equal on both sides of the sky, calm air',
      landform: 'a ribbon of cloth lifted by wind, hanging level between two low matching ridges',
      constellation: 'an abstract angular figure of fine brass star lines, five stars, a symmetrical open frame resting on one horizontal line',
    },
    scorpio: {
      light: 'very deep night blue, dark sage light, sandstone rim light only at the lowest edges, dense dark air',
      landform: 'a long narrow still channel of black-green deep water between low steep stone',
      constellation: 'an abstract angular figure of fine brass star lines, eight stars, a long jagged line ending in a small sharp turn',
    },
    sagittarius: {
      light: 'amber-warm dusk light stretched low along the horizon, wide open sky, long sandstone rim light',
      landform: 'a long ridge of sand and stone running far toward the horizon, open and far-seeing',
      constellation: 'an abstract angular figure of fine brass star lines, six stars, one long straight line shooting beyond a small angular cluster',
    },
    capricorn: {
      light: 'cold clear light, stone-grey and night blue, thin sandstone rim light on the highest edges',
      landform: 'steep terraced ridges of sand and stone climbing in stepped tiers',
      constellation: 'an abstract angular figure of fine brass star lines, six stars, a stepped rising line like a staircase',
    },
    aquarius: {
      light: 'bright cool air, pale sage-blue light, a scatter of many fine stars, crisp sandstone rim light',
      landform: 'a ribbon of cloth lifted by wind, long and flowing over smooth low forms',
      constellation: 'an abstract angular figure of fine brass star lines, seven stars, two flowing parallel zigzag lines',
    },
    pisces: {
      light: 'soft diffuse night blue-green light, blurred sage tones, dreamy low sandstone rim light',
      landform: 'a long narrow still channel of water under night blue mirroring the stars, edges dissolving into mist',
      constellation: 'an abstract angular figure of fine brass star lines, six stars, two loose arcs joined at one end by a short line',
    },
  },
  byLunation: {
    'new-moon': {
      sky: 'the sky is at its darkest and deepest, crowded with very fine stars of many sizes, the ground nearly black',
    },
    'full-moon': {
      sky: 'the whole scene is evenly lit and quiet, the stars few and soft, wide pale sandstone light across the ground',
    },
    eclipse: {
      sky: 'the light is strange and low, one thin open ring of brass line crossing a darkened sky, stars sharpened',
    },
  },
  byAspect: {
    conjunction: {
      lines: 'two fine brass lines converge from opposite sides and meet at one bright star',
    },
    sextile: {
      lines: 'two open parallel brass arcs curve side by side across the sky and never touch',
    },
    square: {
      lines: 'two fine brass arcs cross each other at a right angle, a taut and clear intersection',
    },
    trine: {
      lines: 'three fine brass arcs form an open, easy triangle that flows round without closing',
    },
    opposition: {
      lines: 'two fine brass arcs sit opposite each other across the whole sky with a wide still gap between them',
    },
  },
  byStation: {
    retrograde: {
      lines: 'one fine brass line travels across the sky, slows, and doubles back along itself in a gentle loop',
    },
    direct: {
      lines: 'one fine brass line that had turned back straightens and begins to move forward again, slowly',
    },
  },
}
