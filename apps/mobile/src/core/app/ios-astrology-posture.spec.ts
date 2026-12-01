import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { dictionaries } from '@tides/translations'
import type { Models } from '@tides/models'

const platform = vi.hoisted(() => ({ OS: 'ios' as string }))
const scheduling = vi.hoisted(() => ({
  nextMoonSignTransitions: vi.fn(async () => [{ sign: 'Aries', at: new Date('2026-05-16T09:00:00Z') }]),
  scheduleNotificationAsync: vi.fn<(request: { identifier: string }) => Promise<string>>(async () => 'id'),
  getAllScheduledNotificationsAsync: vi.fn<() => Promise<{ identifier: string }[]>>(async () => []),
}))
const constants = vi.hoisted(() => ({
  default: { executionEnvironment: 'bare', expoConfig: { version: '1.0.0' } },
  ExecutionEnvironment: { StoreClient: 'storeClient' },
}))

vi.mock('react-native', () => ({ Platform: platform }))
vi.mock('expo-constants', () => constants)
vi.mock('expo-notifications', () => ({
  setNotificationChannelAsync: vi.fn(async () => {}),
  getAllScheduledNotificationsAsync: scheduling.getAllScheduledNotificationsAsync,
  cancelScheduledNotificationAsync: vi.fn(async () => {}),
  scheduleNotificationAsync: scheduling.scheduleNotificationAsync,
  cancelAllScheduledNotificationsAsync: vi.fn(async () => {}),
  getPermissionsAsync: vi.fn(async () => ({ granted: true, canAskAgain: true })),
  requestPermissionsAsync: vi.fn(async () => ({ granted: true })),
  getLastNotificationResponseAsync: vi.fn(async () => null),
  addNotificationReceivedListener: vi.fn(),
  setNotificationHandler: vi.fn(),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { TIME_INTERVAL: 'timeInterval' },
}))
vi.mock('../../modules/notifications/notify-prefs', () => ({
  getNotifyPrefs: vi.fn(async () => ({ lastFiredAt: null, dailyReminderFiredAt: null })),
  updateNotifyPrefs: vi.fn(async () => ({})),
}))
vi.mock('../../modules/tides/hooks/use-today-entry-cache', () => ({
  readTodayEntryCache: vi.fn(() => null),
}))
vi.mock('../../modules/notifications/next-moon-phase-transitions', () => ({
  nextMoonPhaseTransitions: vi.fn(async () => []),
}))
vi.mock('../../modules/notifications/next-moon-sign-transitions', () => ({
  nextMoonSignTransitions: scheduling.nextMoonSignTransitions,
}))

import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { astrologyOn } from '../../modules/tides/lib/astrology-on'
import { isAstrologyItem } from '../../modules/tides/lib/is-astrology-item'
import { filterSettingsSections } from '../../modules/tides/settings-list/tree/filter-settings-sections'
import { SETTINGS_SECTIONS } from '../../modules/tides/settings-list/tree/settings-sections'
import { buildAnticipationSkyNote, buildDailySkyNote } from '../../modules/tides/hooks/daily-sky-note.lib'
import { skyFromEntry } from '../../modules/tides/hooks/journey-sky'
import { legalNoticeBlocksFor } from '../../common/components/legal-notice-modal/legal-notice-blocks'
import { readCapabilityHeaders } from '../services/auth/capability-headers'
import { resolveAvatarTarget } from './resolve-avatar-target'
import { dailyReminderBody } from '../../modules/notifications/notify-scheduler/copy'

const LOCALES = ['en', 'es', 'pt-br'] as const

const ZODIAC_SIGN_NAMES =
  'aries|áries|taurus|tauro|touro|gemini|géminis|gêmeos|cancer|cáncer|câncer|leo|leão|virgo|virgem|libra|scorpio|escorpio|escorpião|sagittarius|sagitario|sagitário|capricorn|capricornio|capricórnio|aquarius|acuario|aquário|pisces|piscis|peixes'
const ASTROLOGY_VOCABULARY = new RegExp(
  `astrolog|horoscop|horóscop|zodiac|zodíac|\\bnatal\\b|birth chart|carta natal|mapa natal|\\bsigns?\\b(?!(?:\\s+|-)(?:in|out|up)s?\\b)|\\bsignos?\\b|ascendant|ascendente|(?<![\\p{L}])(${ZODIAC_SIGN_NAMES})(?![\\p{L}])`,
  'iu',
)

const astrologyOnUser = {
  id: 'u1',
  name: 'Mara',
  astrologyEnabled: true,
  birthDate: '1990-01-01',
  birthTime: '12:00',
  birthPlace: 'Barcelona, Spain',
  birthPlaceLat: 41.38,
  birthPlaceLng: 2.17,
  locationLat: 41.38,
  locationLng: 2.17,
  onboardedAt: '2026-01-01T00:00:00.000Z',
} as unknown as Models.User

const NEXT_60_DAYS = Array.from({ length: 60 }, (_, index) => {
  const day = new Date(Date.UTC(2026, 0, 1 + index))
  return day.toISOString().slice(0, 10)
})

const noteTexts = (language: 'en' | 'es' | 'pt-br', astrologyEnabled: boolean): string[] =>
  NEXT_60_DAYS.flatMap((dayKey) => [
    buildDailySkyNote(dayKey, 'UTC', language, astrologyEnabled)?.text,
    buildAnticipationSkyNote(dayKey, 'UTC', language, astrologyEnabled)?.text,
  ]).filter((text): text is string => typeof text === 'string')

const translateIn = (language: (typeof LOCALES)[number]) => (id: string) =>
  (dictionaries[language] as Record<string, string>)[id] ?? id

const platformCarriesAstrology = (): boolean => usePlatformFeature('astrology')
const layerOn = (): boolean => astrologyOn(astrologyOnUser, platformCarriesAstrology())

beforeEach(() => {
  platform.OS = 'ios'
})

describe('[iOS astrology posture] real matrix, astrology-ON user with full birth data', () => {
  it('Given iOS, should resolve every composed layer gate to off', () => {
    expect(platformCarriesAstrology()).toBe(false)
    expect(layerOn()).toBe(false)
  })

  it('Given iOS, should declare the capability header without astrology', () => {
    const features = readCapabilityHeaders()['X-Tides-Features']!.split(',')

    expect(features).not.toContain('astrology')
    expect(features).toEqual(expect.arrayContaining(['dreams', 'essays', 'appleHealth']))
  })

  it.each(LOCALES)('Given iOS, Today (%s) should name no sign in the sky note or the anticipation', (language) => {
    const texts = noteTexts(language, layerOn())

    expect(texts.length).toBeGreaterThan(0)
    expect(texts.filter((text) => ASTROLOGY_VOCABULARY.test(text))).toEqual([])
  })

  it.each(LOCALES)('Given iOS, Journey (%s) should carry the phase and no moon-in-sign', (language) => {
    const entry = {
      moonPhase: { phase: 'waxingGibbous', illumination: 0.8, age: 10 },
      moonSign: 'Scorpio',
    } as unknown as Models.MoodEntry

    const sky = skyFromEntry(entry, translateIn(language) as never, layerOn())

    expect(sky.phaseLabel).toBeTypeOf('string')
    expect(sky.moonInSign).toBeUndefined()
  })

  it('Given iOS, Echoes should keep no astrology card, whatever the server sends', () => {
    const served = [
      'inner-planet-mercury-in-gemini',
      'transit-aspect-saturn-square-sun',
      'mercury-retrograde-station',
      'lunar-event-new-moon-on-natal',
      'seasonal-sun-aries',
      'current-moon-mood-full',
      'pattern-moon-sign',
      'pattern-natal-moon',
    ].map((templateId) => ({ contextJson: { templateId } }))

    expect(served.every((item) => isAstrologyItem(item))).toBe(true)
    expect(layerOn()).toBe(false)
  })

  it('Given iOS, You should open no natal door and send an unchecked-in avatar tap to Settings', () => {
    expect(resolveAvatarTarget(astrologyOnUser, layerOn(), false)).toBe('settings')
  })

  it('Given iOS, Settings should hold no Birth section, no astrology row and no moon-sign trigger', () => {
    const sections = filterSettingsSections({
      sections: SETTINGS_SECTIONS,
      paywallEnabled: true,
      astrologyCarried: platformCarriesAstrology(),
    })
    const rows = sections.flatMap((section) => section.rows)

    expect(sections.map((section) => section.id)).not.toContain('birth')
    expect(rows.some((row) => row.kind === 'astrology')).toBe(false)
    expect(rows.some((row) => row.kind === 'trigger' && row.prefKey === 'moonSign')).toBe(false)
  })

  it.each(['sign in', 'signs out', 'sign up', 'sign-in', 'sign-ups'])(
    'Given the account phrase "%s", should not read it as astrology',
    (phrase) => {
      expect(ASTROLOGY_VOCABULARY.test(`Count the ${phrase} each day.`)).toBe(false)
    },
  )

  it.each(['your sign', 'the signs', 'a sign-off from the sky', 'signo', 'Leo'])(
    'Given "%s", should read it as astrology',
    (phrase) => {
      expect(ASTROLOGY_VOCABULARY.test(`Today ${phrase} speaks.`)).toBe(true)
    },
  )

  it.each(LOCALES)('Given iOS, the legal notice (%s) should hold no astrology vocabulary', (language) => {
    const t = translateIn(language)

    for (const holdsBirthData of [true, false]) {
      const blocks = legalNoticeBlocksFor({
        astrologyCarried: platformCarriesAstrology(),
        holdsBirthData,
      })
      const offenders = blocks.filter((block) => ASTROLOGY_VOCABULARY.test(t(block.id)))

      expect(offenders.map((block) => block.id)).toEqual([])
    }
  })

  it.each(LOCALES)('Given iOS, the daily reminder body (%s) should name no sign', (language) => {
    const t = translateIn(language) as never

    const bodies = NEXT_60_DAYS.map((dayKey) => {
      const at = new Date(`${dayKey}T09:00:00Z`)
      return dailyReminderBody(at, at, t, 'UTC', language)
    })

    expect(bodies.filter((body) => ASTROLOGY_VOCABULARY.test(body))).toEqual([])
  })
})

describe('[iOS astrology posture] notification scheduler', () => {
  const storedPrefs = { moonPhase: false, moonSign: true, dailyReminder: false }
  const t = ((key: string) => key) as never
  const now = new Date('2026-05-15T18:41:00Z')

  beforeEach(async () => {
    vi.resetModules()
    vi.clearAllMocks()
    const { authStore } = await import('../services/auth/auth-store')
    authStore.setAuthed(astrologyOnUser as never)
  })

  afterEach(() => {
    platform.OS = 'ios'
  })

  it('Given iOS and a stored moonSign pref of true, should schedule no moon-sign notification', async () => {
    platform.OS = 'ios'
    const { scheduleAllNotifications } = await import('../../modules/notifications/notify-scheduler')

    await scheduleAllNotifications(t, { ...storedPrefs }, now)

    const identifiers = scheduling.scheduleNotificationAsync.mock.calls.map(([request]) => request.identifier)
    expect(scheduling.nextMoonSignTransitions).not.toHaveBeenCalled()
    expect(identifiers.some((id) => id.startsWith('tides-moon-sign-'))).toBe(false)
  })

  it('Given Android and the same user, should still schedule the moon-sign notification', async () => {
    platform.OS = 'android'
    const { scheduleAllNotifications } = await import('../../modules/notifications/notify-scheduler')

    await scheduleAllNotifications(t, { ...storedPrefs }, now)

    const identifiers = scheduling.scheduleNotificationAsync.mock.calls.map(([request]) => request.identifier)
    expect(identifiers.some((id) => id.startsWith('tides-moon-sign-'))).toBe(true)
  })
})

describe('[Android astrology posture] sanity: the same user keeps astrology', () => {
  beforeEach(() => {
    platform.OS = 'android'
  })

  it('Given Android, should resolve the layer gate on and declare astrology', () => {
    expect(platformCarriesAstrology()).toBe(true)
    expect(layerOn()).toBe(true)
    expect(readCapabilityHeaders()['X-Tides-Features']!.split(',')).toContain('astrology')
  })

  it('Given Android, Today should name a sign somewhere in the season', () => {
    expect(noteTexts('en', layerOn()).some((text) => ASTROLOGY_VOCABULARY.test(text))).toBe(true)
  })

  it('Given Android, Journey should carry the moon-in-sign', () => {
    const entry = {
      moonPhase: { phase: 'waxingGibbous', illumination: 0.8, age: 10 },
      moonSign: 'Scorpio',
    } as unknown as Models.MoodEntry

    expect(skyFromEntry(entry, translateIn('en') as never, layerOn()).moonInSign).toBeTypeOf('string')
  })

  it('Given Android, Settings should keep the Birth section, the astrology row and the moon-sign trigger', () => {
    const sections = filterSettingsSections({
      sections: SETTINGS_SECTIONS,
      paywallEnabled: true,
      astrologyCarried: platformCarriesAstrology(),
    })
    const rows = sections.flatMap((section) => section.rows)

    expect(sections.map((section) => section.id)).toContain('birth')
    expect(rows.some((row) => row.kind === 'astrology')).toBe(true)
    expect(rows.some((row) => row.kind === 'trigger' && row.prefKey === 'moonSign')).toBe(true)
  })

  it('Given Android, You should open the natal door path for an unchecked-in avatar tap', () => {
    expect(resolveAvatarTarget(astrologyOnUser, layerOn(), false)).toBe('you')
  })

  it('Given Android, the legal notice should keep the astrology clauses', () => {
    const blocks = legalNoticeBlocksFor({ astrologyCarried: true, holdsBirthData: true })

    expect(blocks.map((block) => block.id)).toContain('legal.notice.privacy.astrology-choice')
  })
})
