const darkSage = {
  hue: '#8a9a91',
  ink: 'rgba(138,154,145,0.85)',
  emph: 'rgba(138,154,145,0.34)',
  soft: 'rgba(138,154,145,0.16)',
  press: 'rgba(138,154,145,0.46)',
  sending: 'rgba(138,154,145,0.62)',
} as const

const darkSurface = {
  card: 'rgba(250,245,237,0.07)',
  raised: 'rgba(250,245,237,0.10)',
  edge: 'rgba(236,232,223,0.10)',
  divider: 'rgba(236,232,223,0.08)',
  well: 'rgba(8,12,18,0.28)',
  chip: 'rgba(236,232,223,0.07)',
  chipOpen: darkSage.soft,
  button: 'rgba(236,232,223,0.12)',
  buttonEdge: 'rgba(236,232,223,0.14)',
  buttonOnImage: 'rgba(15,21,25,0.56)',
  buttonFloating: '#323739',
} as const

const lightSage = {
  hue: '#8A9A91',
  ink: '#4B6657',
  emph: 'rgba(138,154,145,0.34)',
  soft: 'rgba(138,154,145,0.16)',
  press: 'rgba(138,154,145,0.46)',
  sending: 'rgba(138,154,145,0.62)',
} as const

const lightSurface = {
  card: 'rgba(255,253,248,0.78)',
  raised: 'rgba(255,253,248,0.96)',
  edge: 'rgba(255,255,255,0)',
  divider: 'rgba(51,44,36,0.10)',
  well: 'rgba(51,44,36,0.04)',
  chip: 'rgba(51,44,36,0.06)',
  chipOpen: lightSage.soft,
  button: 'rgba(51,44,36,0.07)',
  buttonEdge: 'rgba(255,255,255,0)',
  buttonOnImage: 'rgba(15,21,25,0.56)',
  buttonFloating: '#FBF8F2',
} as const

export const darkColors = {
  signinSky: {
    dia: '#BEC4C9',
    tarde: '#A0988D',
    noche: '#091117',
  },
  background: {
    base: '#0f1519',
    gradientStart: '#182127',
  },
  text: {
    primary: '#ece8df',
    onImage: '#ece8df',
    secondary: 'rgba(236,232,223,0.74)',
    /**
     * A floor, not a taste. This is the dimmest cream that still clears the WCAG
     * AA 4.5:1 text minimum on the canvas and on every `atmosphere` gradient top.
     * v9 holds it at 0.58, 5.7:1 on the canvas.
     * Lowering it puts label text across Journey, Eco and Settings below AA.
     */
    tertiary: 'rgba(236,232,223,0.58)',
    placeholder: 'rgba(236,232,223,0.32)',
    measure: 'rgba(236,232,223,0.86)',
    tertiaryOnSurface: 'rgba(236,232,223,0.66)',
  },
  crumbSeparator: 'rgba(236,232,223,0.22)',
  quietUnderline: {
    rest: 'rgba(236,232,223,0.38)',
    press: 'rgba(236,232,223,0.68)',
  },
  sage: darkSage,
  surface: darkSurface,
  ink: {
    wash: 'rgba(236,232,223,0.06)',
    hairline: 'rgba(236,232,223,0.12)',
    rule: 'rgba(236,232,223,0.22)',
    faint: 'rgba(236,232,223,0.34)',
  },
  band: {
    night: '#1c2031',
  },
  tabBar: {
    /**
     * The nav veil, top to bottom, over `locations` [0, 0.32, 0.45, 0.5] — the
     * canvas's bottom-to-top stops reversed for RN's default gradient direction.
     * Values are `background.base` at alpha 0 / 0.70 / 0.95 / 1.
     */
    veilStops: [
      'rgba(15,21,25,0)',
      'rgba(15,21,25,0.7)',
      'rgba(15,21,25,0.95)',
      '#0f1519',
    ] as const,
  },
  /**
   * Switch-control fills. Deliberately not `text.*`: a knob is a graphic whose
   * contrast requirement is against its own track (WCAG 1.4.11), not against the
   * canvas, and it must not follow the body-text ramp through a theme flip.
   */
  toggle: {
    knobDisabled: 'rgba(236,232,223,0.52)',
    knobDisabledOn: 'rgba(236,232,223,0.30)',
  },
  material: {
    sheet: 'rgba(248,242,233,0.94)',
    hairline: 'rgba(59,49,38,0.14)',
    hairlineStrong: 'rgba(59,49,38,0.22)',
    hairlineCream: 'rgba(236,232,223,0.10)',
    hairlineCreamStrong: 'rgba(236,232,223,0.16)',
    overlay: 'rgba(26,22,18,0.26)',
    cardWashPress: 'rgba(236,232,223,0.06)',
    quietWashPress: 'rgba(236,232,223,0.14)',
    settingsScrim: 'rgba(14,20,23,0.42)',
    settingsScrimSoft: 'rgba(14,20,23,0.32)',
    settingsSurfaceOpaque: '#0e1417',
    settingsFallbackScrim: 'rgba(9,12,14,0.66)',
    hazeWashWhisper: 'rgba(236,232,223,0.08)',
    hazeWashAck: 'rgba(138,154,145,0.18)',
    hazeWashUnmet: 'rgba(167,107,107,0.16)',
    plateTop: 'rgba(236,232,223,0.055)',
    sheetGlass: 'rgba(250,245,237,0.06)',
    sheetFallback: 'rgba(20,27,32,0.96)',
  },
  destructive: {
    soft: 'rgba(167,107,107,0.12)',
    emph: 'rgba(167,107,107,0.24)',
    ink: '#e7c9c9',
    inkMuted: 'rgba(231,201,201,0.82)',
  },
  mood: {
    tide: 'rgba(168, 122, 92, 0.65)',
    low: 'rgba(120,135,150, 0.60)',
    neutral: 'rgba(170,180,190, 0.55)',
    good: 'rgba( 90,150,130, 0.60)',
    great: 'rgba(170,150, 80, 0.65)',
  },
  reflection: {
    surface: 'rgba(110,127,116,0.06)',
  },
  journey: {
    /**
     * The quiet node marking a past entry on the timeline rail. A graphic, not
     * text - it sits between `timelineRail` (0.06) and `timelineRailDeep` (0.10)
     * in role and above both in weight. The value preserves exactly what shipped
     * (cream 0.52 x `opacity: 0.5`); the token exists so a theme pass can see it.
     */
    timelineDot: 'rgba(236,232,223,0.26)',
    moodInk: {
      tide: '#e7d5c6',
      low: '#dad8de',
      neutral: '#dededb',
      good: '#d6dfd9',
      great: '#e3dac9',
    },
  },
  atmosphere: {
    morning: { a: '#1a2230', b: '#0f1519' },
    noon: { a: '#1f1d18', b: '#0f1519' },
    evening: { a: '#2a1f15', b: '#0f1519' },
    eveningFade: 'rgba(42,31,21,0)',
    night: { a: '#181a26', b: '#0f1519' },
  },
  orb: {
    star: '#ece8df',
    tide: {
      core: '#b07d57',
      mapCore: '#b07d57',
      halo: 'rgba(176,125,87,0.45)',
      glow: 'rgba(176,125,87,0.30)',
    },
    low: {
      core: '#7b8a9a',
      mapCore: '#7b8a9a',
      halo: 'rgba(123,138,154,0.45)',
      glow: 'rgba(123,138,154,0.28)',
    },
    neutral: {
      core: '#a8b1b9',
      mapCore: '#a8b1b9',
      halo: 'rgba(168,177,185,0.40)',
      glow: 'rgba(168,177,185,0.24)',
    },
    good: {
      core: '#7da691',
      mapCore: '#7da691',
      halo: 'rgba(125,166,145,0.45)',
      glow: 'rgba(125,166,145,0.30)',
    },
    great: {
      core: '#caa45e',
      mapCore: '#caa45e',
      halo: 'rgba(202,164,94,0.50)',
      glow: 'rgba(202,164,94,0.32)',
    },
    shadow: '#141418',
    widgetIdle: {
      core: 'rgba(150,160,170,0.30)',
      halo: 'rgba(150,160,170,0.13)',
    },
    sleeping: {
      core: '#bdb29a',
      halo: 'rgba(189,178,154,0.36)',
      glow: 'rgba(189,178,154,0.22)',
    },
  },
  moon: {
    lit: '#ece8df',
    dark: 'rgba(236,232,223,0.12)',
    bloom: '#ece8df',
    discHighlight: '#f4ead5',
    discMid: '#cdbf9f',
    discShadow: '#7d705a',
    widgetLit: {
      inner: '#fdf7e8',
      mid: '#efe4c8',
      outer: '#cbbc98',
      edge: '#8b7d60',
    },
    widgetBloom: '#f2e8cf',
  },
  sheen: '#ffffff',
  transparent: 'transparent',
  onboardingLight: {
    canvas: '#F2F1EF',
    canvasGradient: '#EDE8DC',
    ink: '#332C24',
    inkSecondary: 'rgba(51,44,36,0.70)',
    inkTertiary: 'rgba(51,44,36,0.42)',
    placeholder: 'rgba(51,44,36,0.32)',
    hairline: 'rgba(51,44,36,0.16)',
    hairlineStrong: 'rgba(51,44,36,0.28)',
    underlineRest: 'rgba(51,44,36,0.55)',
    underlinePress: 'rgba(51,44,36,0.78)',
    cardWashPress: 'rgba(51,44,36,0.04)',
    cardLift: 'rgba(59,49,38,1)',
  },
} as const

export const lightColors = {
  ...darkColors,
  onboardingLight: {
    ...darkColors.onboardingLight,
    inkTertiary: 'rgba(51,44,36,0.72)',
    placeholder: '#6A645D',
  },
  background: {
    base: '#F2F1EF',
    gradientStart: '#E4E6E2',
  },
  text: {
    primary: '#332C24',
    onImage: '#ece8df',
    secondary: '#5B554E',
    tertiary: '#5B554E',
    placeholder: '#6A645D',
    measure: '#453D35',
    tertiaryOnSurface: '#5B554E',
  },
  crumbSeparator: 'rgba(51,44,36,0.34)',
  quietUnderline: {
    rest: 'rgba(51,44,36,0.58)',
    press: '#332C24',
  },
  sage: lightSage,
  surface: lightSurface,
  ink: {
    wash: 'rgba(51,44,36,0.05)',
    hairline: 'rgba(51,44,36,0.14)',
    rule: 'rgba(51,44,36,0.30)',
    faint: 'rgba(51,44,36,0.54)',
  },
  band: {
    night: '#E2E5E6',
  },
  tabBar: {
    veilStops: [
      'rgba(242,241,239,0)',
      'rgba(242,241,239,0.70)',
      'rgba(242,241,239,0.95)',
      '#F2F1EF',
    ] as const,
  },
  toggle: {
    knobDisabled: 'rgba(51,44,36,0.36)',
    knobDisabledOn: '#AFB9B2',
  },
  material: {
    ...darkColors.material,
    sheet: 'rgba(251,248,242,0.97)',
    hairline: 'rgba(51,44,36,0.16)',
    hairlineStrong: 'rgba(51,44,36,0.28)',
    hairlineCream: 'rgba(51,44,36,0.14)',
    hairlineCreamStrong: 'rgba(51,44,36,0.24)',
    overlay: 'rgba(51,44,36,0.12)',
    cardWashPress: 'rgba(51,44,36,0.05)',
    quietWashPress: 'rgba(51,44,36,0.12)',
    settingsScrim: 'rgba(242,241,239,0.42)',
    settingsScrimSoft: 'rgba(242,241,239,0.30)',
    settingsSurfaceOpaque: '#FBF8F2',
    settingsFallbackScrim: 'rgba(242,241,239,0.78)',
    hazeWashWhisper: 'rgba(51,44,36,0.06)',
    hazeWashAck: 'rgba(138,154,145,0.18)',
    hazeWashUnmet: 'rgba(140,84,88,0.12)',
    plateTop: 'rgba(251,248,242,0.76)',
    sheetGlass: 'rgba(251,248,242,0.72)',
    sheetFallback: 'rgba(251,248,242,0.97)',
  },
  destructive: {
    soft: 'rgba(140,84,88,0.12)',
    emph: 'rgba(140,84,88,0.24)',
    ink: '#8C5458',
    inkMuted: '#8C5458',
  },
  reflection: {
    surface: 'rgba(138,154,145,0.12)',
  },
  journey: {
    timelineDot: 'rgba(51,44,36,0.52)',
    moodInk: {
      tide: '#76513E',
      low: '#555E68',
      neutral: '#5B554E',
      good: '#3F6454',
      great: '#715B31',
    },
  },
  atmosphere: {
    morning: { a: '#E4E6E2', b: '#F2F1EF' },
    noon: { a: '#F4F0E8', b: '#F2F1EF' },
    evening: { a: '#EBE3D9', b: '#F2F1EF' },
    eveningFade: 'rgba(235,227,217,0)',
    night: { a: '#E2E5E6', b: '#F2F1EF' },
  },
  orb: {
    ...darkColors.orb,
    star: '#A99B80',
    tide: { ...darkColors.orb.tide, core: '#CBA58A', mapCore: '#986C53' },
    low: { ...darkColors.orb.low, core: '#AEBFC8', mapCore: '#647686' },
    neutral: { ...darkColors.orb.neutral, core: '#C3CDCF', mapCore: '#69777B' },
    good: { ...darkColors.orb.good, core: '#A8C6B1', mapCore: '#56876C' },
    great: { ...darkColors.orb.great, core: '#DDC186', mapCore: '#9A7A3E' },
    shadow: '#8C8074',
    sleeping: {
      core: '#F0E5D0',
      halo: 'rgba(255,233,194,0.78)',
      glow: 'rgba(240,196,129,0.70)',
    },
  },
  moon: {
    ...darkColors.moon,
    lit: '#F2DDB7',
    dark: '#DDD7CD',
    bloom: '#FFFDF6',
    discHighlight: '#BC9454',
    discMid: '#A8803F',
    discShadow: '#9C7536',
  },
  sheen: '#FBF8F2',
} as const

type WidenTokens<T> = T extends string ? string : { readonly [K in keyof T]: WidenTokens<T[K]> }

export type ColorPalette = WidenTokens<typeof darkColors>

export type ThemeScheme = 'dark' | 'light'

export const THEME_SCHEMES: ReadonlyArray<ThemeScheme> = ['dark', 'light']

export const palettes: Readonly<Record<ThemeScheme, ColorPalette>> = {
  dark: darkColors,
  light: lightColors,
}

export const colors: ColorPalette = darkColors

export type ColorToken = keyof typeof colors
