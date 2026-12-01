const primary = 'CormorantGaramond'
const primaryMedium = 'CormorantGaramond-Medium'
const primaryItalic = 'CormorantGaramond-Italic'
const primaryItalicLight = 'CormorantGaramond-Italic-Light'
const secondary = 'DMSans'
const secondaryMedium = 'DMSans-Medium'
const secondarySemiBold = 'DMSans-SemiBold'

const tabularNums: 'tabular-nums'[] = ['tabular-nums']

const display = { fontFamily: primary, fontSize: 36, lineHeight: 44, letterSpacing: -0.36 } as const
const title1 = { fontFamily: primaryMedium, fontSize: 32, lineHeight: 38, letterSpacing: -0.32 } as const
const title2 = { fontFamily: primaryMedium, fontSize: 28, lineHeight: 34, letterSpacing: -0.28 } as const
const title3 = { fontFamily: primaryMedium, fontSize: 22, lineHeight: 28, letterSpacing: 0 } as const
const title4 = { fontFamily: primaryMedium, fontSize: 20, lineHeight: 26, letterSpacing: 0 } as const
const reading = { fontFamily: primary, fontSize: 20, lineHeight: 30, letterSpacing: 0 } as const
const readingSmall = { fontFamily: primary, fontSize: 17, lineHeight: 26, letterSpacing: 0 } as const
const voice = { fontFamily: primaryItalic, fontSize: 20, lineHeight: 30, letterSpacing: 0 } as const
const voiceSmall = { fontFamily: primaryItalic, fontSize: 18, lineHeight: 26, letterSpacing: 0 } as const
const moodWord = { fontFamily: primaryItalic, fontSize: 34, lineHeight: 40, letterSpacing: -0.34 } as const
const dayMoodWord = { fontFamily: primaryItalic, fontSize: 24, lineHeight: 30, letterSpacing: 0 } as const
const journeyMoodWord = { fontFamily: primaryItalic, fontSize: 17, lineHeight: 22, letterSpacing: 0 } as const
const body = { fontFamily: secondary, fontSize: 16, lineHeight: 24, letterSpacing: 0 } as const
const bodySmall = { fontFamily: secondary, fontSize: 14, lineHeight: 20, letterSpacing: 0 } as const
const label = { fontFamily: secondary, fontSize: 13, lineHeight: 18, letterSpacing: 0 } as const
const eyebrow = { fontFamily: secondaryMedium, fontSize: 13, lineHeight: 18, letterSpacing: 0 } as const
const eyebrowDate = {
  fontFamily: secondaryMedium,
  fontSize: 13,
  lineHeight: 18,
  letterSpacing: 1.2,
  textTransform: 'uppercase' as const,
  fontVariant: tabularNums,
} as const
const action = { fontFamily: secondaryMedium, fontSize: 15, lineHeight: 20, letterSpacing: 0 } as const
const tabLabel = { fontFamily: secondaryMedium, fontSize: 14, lineHeight: 20, letterSpacing: 0 } as const
const tabLabelActive = { fontFamily: secondarySemiBold, fontSize: 14, lineHeight: 20, letterSpacing: 0 } as const
const fieldInput = { fontFamily: secondary, fontSize: 17, lineHeight: 22, letterSpacing: 0 } as const

const sheetHeadingItalic = {
  fontFamily: primaryItalicLight,
  fontSize: 28,
  lineHeight: 38,
} as const

const roles = {
  display,
  title1,
  title2,
  title3,
  title4,
  reading,
  readingSmall,
  voice,
  voiceSmall,
  moodWord,
  dayMoodWord,
  journeyMoodWord,
  body,
  bodySmall,
  label,
  eyebrow,
  eyebrowDate,
  action,
  tabLabel,
  tabLabelActive,
  fieldInput,
} as const

export const TYPE_ROLES = Object.keys(roles) as ReadonlyArray<keyof typeof roles>

export const typography = {
  ...roles,

  dialWord: {
    fontFamily: primaryItalic,
    fontSize: 40,
    lineHeight: 48,
    letterSpacing: -0.2,
  },
  dialPrompt: {
    fontFamily: primaryItalic,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: 0.255,
  },
  skyNoteCompact: {
    fontFamily: primaryItalic,
    fontSize: 14,
    lineHeight: 19,
  },
  intensityLabel: {
    fontFamily: primaryItalic,
    fontSize: 14,
    lineHeight: 20,
  },
  codeEntry: {
    fontFamily: secondary,
    fontSize: 30,
    lineHeight: 40,
    letterSpacing: 10,
    fontVariant: tabularNums,
  },
  settingsNumeral: {
    fontFamily: secondary,
    fontSize: 34,
    lineHeight: 42,
    fontVariant: tabularNums,
  },
  settingsBigValue: {
    fontFamily: secondary,
    fontSize: 22,
    lineHeight: 30,
    fontVariant: tabularNums,
  },
  cardEllipsis: {
    fontFamily: secondary,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 3.24,
  },
  onbWordmark: {
    fontFamily: primary,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: 1.8,
  },
  onbWordmarkHero: {
    fontFamily: primary,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: 2.4,
  },
  signinBrand: {
    fontFamily: primary,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: 2.4,
  },
  signinPromise: {
    fontFamily: primaryMedium,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.2,
  },
  paywallPromise: sheetHeadingItalic,
  paywallPrice: {
    fontFamily: secondaryMedium,
    fontSize: 17,
    lineHeight: 22,
    fontVariant: tabularNums,
  },
  onbGhost: {
    fontFamily: secondary,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.28,
  },

} as const

export type TypographyToken = keyof typeof typography

export const FONT_FAMILIES = {
  primary,
  primaryMedium,
  primaryItalic,
  primaryItalicLight,
  secondary,
  secondaryMedium,
  secondarySemiBold,
} as const
