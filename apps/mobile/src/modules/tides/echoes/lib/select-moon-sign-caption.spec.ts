import { describe, expect, it, vi } from 'vitest'
import { getMoonSign } from '@tides/astro'
import { getInsightTemplate } from '@tides/insights'
import type { CurrentMoonMoodTemplate } from '@tides/insights'
import { selectMoonSignCaption } from './select-moon-sign-caption'

const FIXED_NOW = new Date('2026-03-01T12:00:00.000Z')

vi.mock('@tides/astro', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tides/astro')>()
  return { ...actual, getMoonSign: vi.fn(actual.getMoonSign) }
})

vi.mock('@tides/insights', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tides/insights')>()
  return { ...actual, getInsightTemplate: vi.fn(actual.getInsightTemplate) }
})

const buildTemplate = (
  overrides: Partial<Pick<CurrentMoonMoodTemplate, 'captionLine' | 'composerOpener'>>,
): CurrentMoonMoodTemplate => ({
  id: 'current-moon-mood-leo',
  type: 'current-moon-mood',
  windowClass: 'lunar',
  weight: 0.3,
  cooldownDays: 14,
  sign: 'leo',
  copy: {},
  ...overrides,
})

describe('[selectMoonSignCaption]', () => {
  it('Given a known instant, should resolve the composer opener for the moon current sign, with a period appended', () => {
    const sign = getMoonSign(FIXED_NOW)
    expect(sign).toBeDefined()
    const template = getInsightTemplate(`current-moon-mood-${(sign as string).toLowerCase()}`)
    expect(template?.type).toBe('current-moon-mood')

    const caption = selectMoonSignCaption(FIXED_NOW, 'en')
    expect(caption).not.toBeNull()
    expect(caption?.endsWith('.')).toBe(true)
    expect(caption?.endsWith('..')).toBe(false)
  })

  it('Given an invalid date, should return null rather than throw', () => {
    expect(selectMoonSignCaption(new Date('not-a-date'), 'en')).toBeNull()
  })

  it('Given a sign with an authored captionLine, should prefer it over composerOpener', () => {
    vi.mocked(getMoonSign).mockReturnValueOnce('Cancer')
    const caption = selectMoonSignCaption(FIXED_NOW, 'en')
    expect(caption).toBe(
      'Today a memory may bring up a feeling before you know why.',
    )
  })

  it('Given a sign with no captionLine, should fall back to composerOpener with a period appended', () => {
    vi.mocked(getMoonSign).mockReturnValueOnce('Aries')
    const caption = selectMoonSignCaption(FIXED_NOW, 'en')
    expect(caption).toBe(
      "With the Moon in Aries, you may feel ready to act before you've thought things through.",
    )
  })

  it('Given a captionLine cell with only an English key, should fall back to the requested locale composerOpener rather than leak English', () => {
    vi.mocked(getMoonSign).mockReturnValueOnce('Leo')
    vi.mocked(getInsightTemplate).mockReturnValueOnce(
      buildTemplate({
        captionLine: { en: 'English caption only.' },
        composerOpener: { en: 'English opener', 'pt-br': 'Abertura em português' },
      }),
    )

    const caption = selectMoonSignCaption(FIXED_NOW, 'pt-br')
    expect(caption).toBe('Abertura em português.')
  })

  it('Given a captionLine cell complete for the requested locale, should return that locale cell', () => {
    vi.mocked(getMoonSign).mockReturnValueOnce('Leo')
    vi.mocked(getInsightTemplate).mockReturnValueOnce(
      buildTemplate({
        captionLine: { en: 'English caption.', 'pt-br': 'Legenda em português.' },
        composerOpener: { en: 'English opener', 'pt-br': 'Abertura em português' },
      }),
    )

    const caption = selectMoonSignCaption(FIXED_NOW, 'pt-br')
    expect(caption).toBe('Legenda em português.')
  })

  it('Given no captionLine at all, should fall back to the requested locale composerOpener', () => {
    vi.mocked(getMoonSign).mockReturnValueOnce('Leo')
    vi.mocked(getInsightTemplate).mockReturnValueOnce(
      buildTemplate({
        composerOpener: { en: 'English opener', 'pt-br': 'Abertura em português' },
      }),
    )

    const caption = selectMoonSignCaption(FIXED_NOW, 'pt-br')
    expect(caption).toBe('Abertura em português.')
  })
})
