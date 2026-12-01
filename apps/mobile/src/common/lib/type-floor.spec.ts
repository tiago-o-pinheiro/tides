import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

const { FONT_FAMILIES, duration, opacity, sizes, typography } = await import('@tides/styleguide')

const CORMORANT_FLOOR = 17
const DM_SANS_FLOOR = 13

const ROLES = [
  'display',
  'title1',
  'title2',
  'title3',
  'title4',
  'reading',
  'readingSmall',
  'voice',
  'voiceSmall',
  'moodWord',
  'dayMoodWord',
  'journeyMoodWord',
  'body',
  'bodySmall',
  'label',
  'eyebrow',
  'eyebrowDate',
  'action',
  'tabLabel',
  'tabLabelActive',
  'fieldInput',
] as const

const NAMED_EXCEPTIONS = [
  'dialWord',
  'dialPrompt',
  'skyNoteCompact',
  'intensityLabel',
  'codeEntry',
  'settingsNumeral',
  'settingsBigValue',
  'cardEllipsis',
  'onbWordmark',
  'onbWordmarkHero',
  'signinBrand',
  'signinPromise',
  'paywallPromise',
  'paywallPrice',
  'onbGhost',
] as const

const BELOW_FLOOR_OWNERS = {
  skyNoteCompact: 'today',
  intensityLabel: 'check-in',
  paywallPromise: 'dormant',
} as const

const ITALIC_TOKENS = [
  'voice',
  'voiceSmall',
  'moodWord',
  'dayMoodWord',
  'journeyMoodWord',
  'dialWord',
  'dialPrompt',
  'skyNoteCompact',
  'intensityLabel',
  'paywallPromise',
] as const

const ALLOWLISTED: readonly string[] = Object.keys(BELOW_FLOOR_OWNERS)

type TokenShape = {
  fontFamily?: string
  fontSize?: number
  lineHeight?: number
  letterSpacing?: number
}

const tokens: ReadonlyArray<readonly [string, TokenShape]> = Object.entries(typography)

const isCormorant = (token: TokenShape): boolean => token.fontFamily?.startsWith('Cormorant') ?? false
const isDmSans = (token: TokenShape): boolean => token.fontFamily?.startsWith('DMSans') ?? false

const belowFloor = (token: TokenShape): boolean => {
  const size = token.fontSize ?? 0
  if (isCormorant(token)) {
    return size < CORMORANT_FLOOR || token.fontFamily === FONT_FAMILIES.primaryItalicLight
  }
  if (isDmSans(token)) {
    return size < DM_SANS_FLOOR
  }
  return false
}

const offenders = tokens.filter(([, token]) => belowFloor(token)).map(([name]) => name)

describe('[type-floor]', () => {
  it('Given the app fonts, should expose Cormorant 500 as primaryMedium', () => {
    expect(FONT_FAMILIES.primaryMedium).toBe('CormorantGaramond-Medium')
  })

  it.each([
    ['display', 'CormorantGaramond', 36, 44, -0.36],
    ['title1', 'CormorantGaramond-Medium', 32, 38, -0.32],
    ['title2', 'CormorantGaramond-Medium', 28, 34, -0.28],
    ['title3', 'CormorantGaramond-Medium', 22, 28, 0],
    ['title4', 'CormorantGaramond-Medium', 20, 26, 0],
    ['reading', 'CormorantGaramond', 20, 30, 0],
    ['readingSmall', 'CormorantGaramond', 17, 26, 0],
    ['voice', 'CormorantGaramond-Italic', 20, 30, 0],
    ['voiceSmall', 'CormorantGaramond-Italic', 18, 26, 0],
    ['moodWord', 'CormorantGaramond-Italic', 34, 40, -0.34],
    ['dayMoodWord', 'CormorantGaramond-Italic', 24, 30, 0],
    ['journeyMoodWord', 'CormorantGaramond-Italic', 17, 22, 0],
    ['body', 'DMSans', 16, 24, 0],
    ['bodySmall', 'DMSans', 14, 20, 0],
    ['label', 'DMSans', 13, 18, 0],
    ['eyebrow', 'DMSans-Medium', 13, 18, 0],
    ['eyebrowDate', 'DMSans-Medium', 13, 18, 1.2],
    ['action', 'DMSans-Medium', 15, 20, 0],
    ['tabLabel', 'DMSans-Medium', 14, 20, 0],
    ['tabLabelActive', 'DMSans-SemiBold', 14, 20, 0],
    ['fieldInput', 'DMSans', 17, 22, 0],
  ])('Given the v9 table, %s should carry %s %i/%i tracking %d', (name, family, size, lineHeight, tracking) => {
    const token: TokenShape | undefined = Object.fromEntries(tokens)[name]
    expect(token?.fontFamily).toBe(family)
    expect(token?.fontSize).toBe(size)
    expect(token?.lineHeight).toBe(lineHeight)
    expect(token?.letterSpacing ?? 0).toBe(tracking)
  })

  it('Given the v9 table, should expose exactly the roles and the named exceptions', () => {
    expect(Object.keys(typography).sort()).toEqual([...ROLES, ...NAMED_EXCEPTIONS].sort())
  })

  it('Given the v9 table, should draw italic only in the two voices and the listed instruments', () => {
    const italic = tokens
      .filter(([, token]) => token.fontFamily?.includes('Italic'))
      .map(([name]) => name)
      .sort()
    expect(italic).toEqual([...ITALIC_TOKENS].sort())
  })

  it('Given the v9 table, only the date should carry textTransform', () => {
    const transformed = tokens
      .filter(([, token]) => 'textTransform' in token)
      .map(([name]) => name)
    expect(transformed).toEqual(['eyebrowDate'])
  })

  it('Given the v9 table, title tokens should render upright', () => {
    const titles = [typography.title1, typography.title2, typography.title3, typography.title4]
    titles.forEach((title) => {
      expect(title.fontFamily).not.toContain('Italic')
    })
  })

  it('Given the S2 tokens, should pin the falloff, unfold, clamp and kit sizes', () => {
    expect(opacity.wordsFalloff).toEqual([1, 1, 0.55, 0.2])
    expect(duration.unfold).toBe(260)
    expect(sizes.dayPage.wordsLines.clamp).toBe(4)
    expect(sizes.openMark).toEqual({ diameter: 32, glyph: 16 })
    expect(sizes.explainRow).toEqual({ box: 40, radius: 12, glyph: 20 })
    expect(sizes.labelChip.glyph).toBe(14)
    expect(sizes.miniLabel).toEqual({ glyph: 12, gap: 12 })
    expect(sizes.signature).toEqual({ markWidth: 22, markHeight: 10 })
  })

  it('Given the button size tokens, should expose the 44 compact height', () => {
    expect(sizes.button.compactHeight).toBe(44)
  })

  it('Given any typography token, should keep Cormorant at 17 or more and off weight 300, and DM Sans at 13 or more, outside the owned allowlist', () => {
    const unlisted = offenders.filter((name) => !ALLOWLISTED.includes(name))
    expect(unlisted).toEqual([])
  })

  it('Given the owned allowlist, should hold exactly the 3 tokens with a named reason', () => {
    expect(ALLOWLISTED).toHaveLength(3)
    expect(Object.values(BELOW_FLOOR_OWNERS).every((owner) => owner.length > 0)).toBe(true)
  })

  it('Given the owned allowlist, should list only tokens still below the floor', () => {
    const stale = ALLOWLISTED.filter((name) => !offenders.includes(name))
    expect(stale).toEqual([])
  })
})
