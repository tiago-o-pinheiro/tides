import { describe, expect, it } from 'vitest'
import { SUPPORTED_LOCALES, dictionaries } from '@tides/translations'
import { LEGAL_NOTICE_BLOCKS, legalNoticeBlocksFor } from './legal-notice-blocks'

const ASTROLOGY_VOCABULARY =
  /astrolog|zodiac|zod[ií]aco|zod[ií]ac|natal|nascimento do|horoscop|hor[oó]scop|birth chart|carta natal|mapa astral|birth data|datos de nacimiento|dados de nascimento/i

const BIRTH_DETAILS_IOS = 'legal.notice.privacy.birth-details-ios'

const idsOf = (blocks: ReturnType<typeof legalNoticeBlocksFor>) => blocks.map((block) => block.id)

describe('[legalNoticeBlocksFor]', () => {
  it('Given Android, should retain astrology clauses and omit iOS release clauses', () => {
    for (const holdsBirthData of [true, false]) {
      const ids = idsOf(legalNoticeBlocksFor({ astrologyCarried: true, holdsBirthData }))
      expect(ids).toContain('legal.notice.privacy.astrology-choice')
      expect(ids).toContain('legal.notice.privacy.astrology-switch')
      expect(ids).not.toContain('legal.notice.privacy.ios-journal')
      expect(ids).not.toContain('legal.notice.privacy.ai-choice')
      expect(ids).not.toContain('legal.notice.privacy.dreams-essays-health')
      expect(ids).not.toContain('legal.notice.privacy.us-hosting')
    }
  })

  it('Given iOS, should include the release clauses and omit Android astrology clauses', () => {
    const ids = idsOf(legalNoticeBlocksFor({ astrologyCarried: false, holdsBirthData: false }))

    for (const id of [
      'legal.notice.privacy.ios-journal',
      'legal.notice.privacy.ai-choice',
      'legal.notice.privacy.dreams-essays-health',
      'legal.notice.privacy.us-hosting',
    ]) expect(ids).toContain(id)
    expect(ids).not.toContain('legal.notice.privacy.astrology-choice')
    expect(ids).not.toContain('legal.notice.privacy.astrology-switch')
  })

  it('Given a platform without astrology, should drop the share, astrology and age clauses', () => {
    const ids = idsOf(legalNoticeBlocksFor({ astrologyCarried: false, holdsBirthData: false }))

    for (const hidden of [
      'legal.notice.privacy.share',
      'legal.notice.privacy.astrology-choice',
      'legal.notice.privacy.astrology-switch',
      'legal.notice.privacy.birth-removal',
      'legal.notice.privacy.age',
      'legal.notice.privacy.room-sky-limits',
    ]) {
      expect(ids).not.toContain(hidden)
    }
    expect(ids).toContain('legal.notice.privacy.room-sky-limits-ios')
  })

  it('Given a platform without astrology, should swap in the iOS notifications and location clauses', () => {
    const ids = idsOf(legalNoticeBlocksFor({ astrologyCarried: false, holdsBirthData: false }))

    expect(ids).toContain('legal.notice.privacy.notifications-ios')
    expect(ids).toContain('legal.notice.privacy.location-ios')
    expect(ids).not.toContain('legal.notice.privacy.notifications')
    expect(ids).not.toContain('legal.notice.privacy.location')
  })

  it('Given a platform carrying astrology, should keep the current notifications and location clauses', () => {
    const ids = idsOf(legalNoticeBlocksFor({ astrologyCarried: true, holdsBirthData: false }))

    expect(ids).toContain('legal.notice.privacy.notifications')
    expect(ids).toContain('legal.notice.privacy.location')
    expect(ids).not.toContain('legal.notice.privacy.notifications-ios')
    expect(ids).not.toContain('legal.notice.privacy.location-ios')
  })

  it('Given the iOS list, should never say four toggles or that Tides is coming to iPhone', () => {
    expect(dictionaries.en['legal.notice.privacy.notifications-ios']).not.toMatch(/four/i)
    expect(dictionaries.en['legal.notice.privacy.location-ios']).not.toMatch(/coming/i)
  })

  it('Given an account without birth data, should omit the iOS-only clause', () => {
    const ids = idsOf(legalNoticeBlocksFor({ astrologyCarried: false, holdsBirthData: false }))

    expect(ids).not.toContain(BIRTH_DETAILS_IOS)
  })

  it('Given an account holding birth data, should show the iOS-only clause once, where the astrology clauses sat', () => {
    const ids = idsOf(legalNoticeBlocksFor({ astrologyCarried: false, holdsBirthData: true }))

    expect(ids.filter((id) => id === BIRTH_DETAILS_IOS)).toHaveLength(1)
    expect(ids.indexOf(BIRTH_DETAILS_IOS)).toBe(ids.indexOf('legal.notice.privacy.sentry') + 2)
  })

  it.each(SUPPORTED_LOCALES)(
    'Given %s and an account without birth data, should render no astrology vocabulary',
    (locale) => {
      const ids = idsOf(legalNoticeBlocksFor({ astrologyCarried: false, holdsBirthData: false }))

      for (const id of ids) {
        expect(dictionaries[locale][id], id).not.toMatch(ASTROLOGY_VOCABULARY)
      }
    },
  )

  it.each(SUPPORTED_LOCALES)(
    'Given %s, the conditional clause should carry no astrology word',
    (locale) => {
      expect(dictionaries[locale][BIRTH_DETAILS_IOS]).not.toMatch(
        /astrolog|zodiac|zod[ií]aco|natal|horoscop|hor[oó]scop|birth chart|carta natal|mapa astral/i,
      )
    },
  )

  it.each(SUPPORTED_LOCALES)(
    'Given %s and an account holding birth data, should render no astrology vocabulary outside the one conditional clause',
    (locale) => {
      const ids = idsOf(legalNoticeBlocksFor({ astrologyCarried: false, holdsBirthData: true }))

      for (const id of ids.filter((blockId) => blockId !== BIRTH_DETAILS_IOS)) {
        expect(dictionaries[locale][id], id).not.toMatch(ASTROLOGY_VOCABULARY)
      }
    },
  )
})
