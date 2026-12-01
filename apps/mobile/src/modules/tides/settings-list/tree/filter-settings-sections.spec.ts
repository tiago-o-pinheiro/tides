import { describe, expect, it } from 'vitest'
import { filterSettingsSections } from './filter-settings-sections'
import { SETTINGS_SECTIONS } from './settings-sections'

const rowIds = (sections: ReturnType<typeof filterSettingsSections>) =>
  sections.flatMap((section) => section.rows.map((row) => row.id))

describe('[filterSettingsSections]', () => {
  it('Given a platform that carries astrology and the paywall on, should keep every section', () => {
    const result = filterSettingsSections({
      sections: SETTINGS_SECTIONS,
      paywallEnabled: true,
      astrologyCarried: true,
    })
    expect(result).toEqual(SETTINGS_SECTIONS)
  })

  it('Given the paywall off, should drop only the tides-plus section', () => {
    const result = filterSettingsSections({
      sections: SETTINGS_SECTIONS,
      paywallEnabled: false,
      astrologyCarried: true,
    })
    expect(result.map((s) => s.id)).toEqual(
      SETTINGS_SECTIONS.map((s) => s.id).filter((id) => id !== 'tides-plus'),
    )
  })

  it('Given a platform without astrology, should drop the whole birth section', () => {
    const result = filterSettingsSections({
      sections: SETTINGS_SECTIONS,
      paywallEnabled: true,
      astrologyCarried: false,
    })
    expect(result.map((s) => s.id)).not.toContain('birth')
    expect(rowIds(result)).not.toContain('astrology')
  })

  it('Given a platform without astrology, should remove the moon-sign trigger but keep the other triggers', () => {
    const result = filterSettingsSections({
      sections: SETTINGS_SECTIONS,
      paywallEnabled: true,
      astrologyCarried: false,
    })
    const notifications = result.find((s) => s.id === 'notifications')
    expect(notifications?.rows.map((r) => r.id)).toEqual([
      'master',
      'moon-phase',
      'new-insight',
      'daily-reminder',
      'hour',
    ])
  })

  it('Given a platform without astrology, should leave every other section untouched', () => {
    const result = filterSettingsSections({
      sections: SETTINGS_SECTIONS,
      paywallEnabled: true,
      astrologyCarried: false,
    })
    const untouched = SETTINGS_SECTIONS.filter(
      (s) => s.id !== 'birth' && s.id !== 'notifications',
    )
    expect(result.filter((s) => s.id !== 'notifications')).toEqual(untouched)
  })
})
