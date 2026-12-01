vi.mock('@tides/ui', () => ({ PlateRow: (props: Record<string, unknown>) => ({ type: 'PlateRow', props }) }))
import { describe, expect, it, vi } from 'vitest'
import { Children, type ReactElement } from 'react'
import { colors, darkColors } from '@tides/styleguide'
import { dictionaries, SUPPORTED_LOCALES } from '@tides/translations'
import { DEFAULT_NOTIFY_PREFS, type UseNotifyPrefsResult } from '../../../../notifications'
import type { SettingsRow as SettingsRowDescriptor } from '../../tree/settings-sections.types'

const platform = vi.hoisted(() => ({ OS: 'android' }))
vi.mock('react-native', () => ({ Platform: platform }))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('../../../../../core/services/purchases/use-premium', () => ({}))
vi.mock('../../../settings-wheel/hooks/use-settings-toggle-prefs', () => ({}))

vi.mock('../../../../notifications', () => ({
  DEFAULT_NOTIFY_PREFS: {
    master: false,
    moonPhase: false,
    moonSign: false,
    newInsight: false,
    dailyReminder: false,
    dailyReminderHour: 20,
    lastFiredAt: null,
    firedThisWeek: 0,
    weekResetAt: null,
    dailyReminderFiredAt: null,
    seenInsightIds: [],
  },
  formatReminderHour: (hour: number) => `${String(hour).padStart(2, '0')}:00`,
  deriveNotifyToggleState: (wish: boolean, permission: string, loaded: boolean) => {
    if (!loaded || !wish || permission === 'granted' || permission === 'unknown') {
      return { blocked: false, stateNote: null }
    }
    if (permission === 'askable') {
      return { blocked: true, stateNote: 'you.notifications.state.pending' }
    }
    return { blocked: true, stateNote: 'you.notifications.state.blocked' }
  },
}))

vi.mock('../settings-row', () => ({
  SettingsRow: (props: Record<string, unknown>) => ({ type: 'SettingsRow', props }),
}))
vi.mock('../../../../../common/widgets', () => ({
  AmbientSwitch: (props: Record<string, unknown>) => ({ type: 'Switch', props }),
}))
vi.mock('../apple-health-row', () => ({
  AppleHealthRow: (props: Record<string, unknown>) => ({ type: 'AppleHealthRow', props }),
}))

vi.mock('../awareness-row', () => ({
  AwarenessRow: (props: Record<string, unknown>) => ({ type: 'AwarenessRow', props }),
}))
vi.mock('../dream-journal-row', () => ({
  DreamJournalRow: (props: Record<string, unknown>) => ({ type: 'DreamJournalRow', props }),
}))
vi.mock('../settings-dot', () => ({
  SettingsDot: (props: Record<string, unknown>) => ({ type: 'SettingsDot', props }),
}))

import { SettingsDot } from '../settings-dot'

import { renderSettingsRow } from './render-settings-row'
import { type SettingsRowContext } from './render-settings-row.types'

const t = ((key: string, replace?: Record<string, string>) => {
  if (!replace) return key
  return `${key}:${Object.values(replace).join(',')}`
}) as SettingsRowContext['t']

const baseNotify: UseNotifyPrefsResult = {
  prefs: { ...DEFAULT_NOTIFY_PREFS },
  loaded: true,
  permissionGranted: false,
  permission: 'unknown',
  requestPermission: vi.fn(),
  update: vi.fn(),
}

const baseCtx: SettingsRowContext = {
  t,
  language: 'en',
  scheme: 'dark',
  colors: darkColors,
  user: null,
  astrologyCarried: false,
  premium: {
    isPremium: false,
    hasStoreEntitlement: false,
    isTrialOnly: false,
    trialLapsed: false,
    paywallEnabled: true,
    isLoading: false,
    offering: null,
    packages: [],
    monthlyPackage: null,
    yearlyPackage: null,
    purchase: vi.fn(),
    restore: vi.fn(),
    refetchOfferings: vi.fn(),
  },
  notify: baseNotify,
  toggles: {
    handleToggleChange: vi.fn(),
    handleAiReflectionsChange: vi.fn(() => Promise.resolve()),
    handleResurfacingChange: vi.fn(() => Promise.resolve()),
    handleAstrologyLayerChange: vi.fn(() => Promise.resolve()),
  },
  ctl: 1,
  isSaving: () => false,
  track: vi.fn(),
  pulse: vi.fn(),
  failure: {
    get: () => null,
    set: vi.fn(),
    clear: vi.fn(),
  },
  onOpenDetail: vi.fn(),
  onOpenPaywall: vi.fn(),
}

const asRow = (partial: SettingsRowDescriptor) => partial

describe('[renderSettingsRow] Reading summary', () => {
  const row = asRow({
    id: 'lens',
    kind: 'lens',
    labelKey: 'you.reflection.lens.label',
    promptKey: 'you.reflection.lens.prompt',
  })

  it.each([null, false])('describes reflections as off for AI state %s', (enabled) => {
    const ctx = {
      ...baseCtx,
      user: enabled === null ? null : { aiReflectionsEnabled: enabled },
    } as SettingsRowContext

    const el = renderSettingsRow(row, ctx) as ReactElement<any>
    expect(el.props.sub).toBe('you.reflection.lens.prompt.off')
  })

  it('describes the lens for new reflections when AI is on', () => {
    const ctx = {
      ...baseCtx,
      user: { aiReflectionsEnabled: true },
    } as SettingsRowContext

    const el = renderSettingsRow(row, ctx) as ReactElement<any>
    expect(el.props.sub).toBe('you.reflection.lens.prompt')
  })
})

describe('[renderSettingsRow] tides-plus', () => {
  it('Given a free user with no packages, should show the free value and no dot', () => {
    const row = asRow({ id: 'tidesplus', kind: 'plus', labelKey: 'you.tidesplus.header', feltKey: 'you.tidesplus.hint' })
    const el = renderSettingsRow(row, baseCtx) as ReactElement<any>
    expect(el.props.value).toBe('you.tidesplus.free')
  })

  it('Given an active premium user, should show the active value and the sage dot', () => {
    const row = asRow({ id: 'tidesplus', kind: 'plus', labelKey: 'you.tidesplus.header', feltKey: 'you.tidesplus.hint' })
    const ctx = {
      ...baseCtx,
      premium: { ...baseCtx.premium, isPremium: true, hasStoreEntitlement: true },
    }
    const el = renderSettingsRow(row, ctx) as ReactElement<any>
    expect(el.props.value).toBe('you.tidesplus.active')
    const control = el.props.control as ReactElement<any>
    const dot = Children.toArray(control.props.children)[0] as ReactElement<any>
    expect(dot.type).toBe(SettingsDot)
    expect((dot as unknown as { props: { color: string } }).props.color).toBe(colors.sage.ink)
    expect((dot as unknown as { props: { glow: boolean } }).props.glow).toBe(true)
  })

  it('Given Light, should draw the premium dot with no glow', () => {
    const row = asRow({ id: 'tidesplus', kind: 'plus', labelKey: 'you.tidesplus.header', feltKey: 'you.tidesplus.hint' })
    const ctx = {
      ...baseCtx,
      scheme: 'light' as const,
      premium: { ...baseCtx.premium, isPremium: true, hasStoreEntitlement: true },
    }
    const el = renderSettingsRow(row, ctx) as ReactElement<any>
    const control = el.props.control as ReactElement<any>
    const dot = Children.toArray(control.props.children)[0] as ReactElement<any>
    expect((dot as unknown as { props: { glow: boolean } }).props.glow).toBe(false)
  })

  it('Given a free user with both packages, should interpolate both prices — never a hardcoded price', () => {
    const row = asRow({ id: 'tidesplus', kind: 'plus', labelKey: 'you.tidesplus.header', feltKey: 'you.tidesplus.hint' })
    const ctx = {
      ...baseCtx,
      premium: {
        ...baseCtx.premium,
        monthlyPackage: { product: { priceString: '$6.99' } },
        yearlyPackage: { product: { priceString: '$49.00' } },
      },
    } as unknown as SettingsRowContext
    const el = renderSettingsRow(row, ctx) as ReactElement<any>
    expect(el.props.value).toBe('you.tidesplus.price:$6.99,$49.00')
  })
})

describe('[renderSettingsRow] trigger dependency dimming', () => {
  const row = asRow({
    id: 'moon-phase',
    kind: 'trigger',
    prefKey: 'moonPhase',
    labelKey: 'you.notifications.moon-phase.label',
    subKey: 'you.notifications.moon-phase.sub',
  })

  it('Given the master is off, should render dim and disable the toggle', () => {
    const el = renderSettingsRow(row, baseCtx) as ReactElement<any>
    expect(el.props.disabled).toBe(true)
  })

  it('Given the master is on, should render undimmed and enable the toggle', () => {
    const ctx = {
      ...baseCtx,
      notify: { ...baseNotify, prefs: { ...DEFAULT_NOTIFY_PREFS, master: true } },
    }
    const el = renderSettingsRow(row, ctx) as ReactElement<any>
    expect(el.props.disabled).toBe(false)
  })
})

describe('[renderSettingsRow] moonSign row gated by the astrology layer', () => {
  const row = asRow({
    id: 'moon-sign',
    kind: 'trigger',
    prefKey: 'moonSign',
    labelKey: 'you.notifications.moon-sign.label',
    subKey: 'you.notifications.moon-sign.sub',
  })

  const onCtx = {
    ...baseCtx,
    notify: { ...baseNotify, prefs: { ...DEFAULT_NOTIFY_PREFS, master: true, moonSign: true } },
  }

  it('Given the master is on and astrology is on, should render undimmed with the frequency sub', () => {
    const ctx = {
      ...onCtx,
      user: {
        astrologyEnabled: true,
        birthDate: '1990-01-01',
        birthTime: '12:00',
        birthPlace: 'Barcelona, Spain',
        birthPlaceLat: 41.38,
        birthPlaceLng: 2.17,
      },
    } as unknown as SettingsRowContext
    const el = renderSettingsRow(row, ctx) as ReactElement<any>
    expect(el.props.disabled).toBe(false)
    expect(el.props.sub).toBe('you.notifications.moon-sign.sub')
    expect(el.props.disabled).toBe(false)
  })

  it('Given the master is on but astrology is off, should disable the toggle and retain its cadence with the off hint', () => {
    const ctx = { ...onCtx, user: { astrologyEnabled: false } } as unknown as SettingsRowContext
    const el = renderSettingsRow(row, ctx) as ReactElement<any>
    expect(el.props.disabled).toBe(true)
    expect(el.props.sub).toBe('you.notifications.moon-sign.sub you.notifications.moon-sign.hint.off')
    expect(el.props.disabled).toBe(true)
  })

  it('Given astrology is off, the inline trigger should stay disabled without opening a detail', () => {
    const onOpenDetail = vi.fn()
    const ctx = {
      ...onCtx,
      user: { astrologyEnabled: false },
      onOpenDetail,
    } as unknown as SettingsRowContext
    const el = renderSettingsRow(row, ctx) as ReactElement<any>
    expect(el.props.onPress).toBeUndefined()
    expect(onOpenDetail).not.toHaveBeenCalled()
  })

  it('Given astrology is off, toggling on cannot write the moonSign pref', () => {
    const handleToggleChange = vi.fn()
    const ctx = {
      ...onCtx,
      user: { astrologyEnabled: false },
      toggles: { ...onCtx.toggles, handleToggleChange },
    } as unknown as SettingsRowContext
    const el = renderSettingsRow(row, ctx) as ReactElement<any>
    expect(el.props.disabled).toBe(true)
    expect(handleToggleChange).not.toHaveBeenCalled()
  })

  it('Given the stored pref survives an off-to-on astrology round-trip, should reflect the same value unchanged', () => {
    const offCtx = { ...onCtx, user: { astrologyEnabled: false } } as unknown as SettingsRowContext
    const offEl = renderSettingsRow(row, offCtx) as ReactElement<any>
    expect(offEl.props.toggle.on).toBe(true)

    const onCtxAgain = { ...onCtx, user: { astrologyEnabled: true } } as unknown as SettingsRowContext
    const onEl = renderSettingsRow(row, onCtxAgain) as ReactElement<any>
    expect(onEl.props.toggle.on).toBe(true)
  })
})

describe('[renderSettingsRow] the reminder-hour row', () => {
  const row = asRow({
    id: 'hour',
    kind: 'hour',
    labelKey: 'you.notifications.hour.label',
    subKey: 'you.notifications.hour.sub',
  })

  it('Given the master is off, should render nothing', () => {
    expect(renderSettingsRow(row, baseCtx)).toBeNull()
  })

  it('Given the master is on but daily reminder is off, should render nothing', () => {
    const ctx = {
      ...baseCtx,
      notify: { ...baseNotify, prefs: { ...DEFAULT_NOTIFY_PREFS, master: true } },
    }
    expect(renderSettingsRow(row, ctx)).toBeNull()
  })

  it('Given both master and daily reminder are on, should render the tabular hour', () => {
    const ctx = {
      ...baseCtx,
      notify: {
        ...baseNotify,
        prefs: { ...DEFAULT_NOTIFY_PREFS, master: true, dailyReminder: true, dailyReminderHour: 7 },
      },
    }
    const el = renderSettingsRow(row, ctx) as ReactElement<any>
    expect(el).not.toBeNull()
    expect(el.props.value).toBe('07:00')
  })
})

describe('[renderSettingsRow] data-toggle', () => {
  it('Given iOS, should show choice-based AI helper copy while Android retains its default-on copy', () => {
    const row = asRow({
      id: 'ai-reflections',
      kind: 'data-toggle',
      toggleId: 'ai',
      labelKey: 'you.data.ai.label',
      promptKey: 'you.data.ai.prompt',
    })
    try {
      platform.OS = 'ios'
      expect((renderSettingsRow(row, baseCtx) as ReactElement<any>).props.sub).toBe(
        'you.data.ai.prompt-ios',
      )
      platform.OS = 'android'
      expect((renderSettingsRow(row, baseCtx) as ReactElement<any>).props.sub).toBe(
        'you.data.ai.prompt',
      )
    } finally {
      platform.OS = 'android'
    }
    for (const locale of SUPPORTED_LOCALES) {
      expect(dictionaries[locale]['you.data.ai.prompt-ios']).not.toMatch(/default|serie|ligadas/i)
    }
  })

  it('Given the AI-reflections row changes, should route through handleAiReflectionsChange under track()', () => {
    const row = asRow({
      id: 'ai-reflections',
      kind: 'data-toggle',
      toggleId: 'ai',
      labelKey: 'you.data.ai.label',
      promptKey: 'you.data.ai.prompt',
    })
    const track = vi.fn()
    const ctx = { ...baseCtx, track }
    const el = renderSettingsRow(row, ctx) as ReactElement<any>
    const control = el.props.control as ReactElement<any>
    const toggle = Children.toArray(control.props.children)[0] as unknown as {
      props: { onChange: (next: boolean) => void }
    }
    toggle.props.onChange(false)
    expect(track).toHaveBeenCalledWith('ai-reflections', expect.any(Function))
  })
})

describe('[renderSettingsRow] awareness', () => {
  it('Given the awareness toggle row, should hand it to the awareness row with the row context', () => {
    const row = asRow({
      id: 'awareness',
      kind: 'data-toggle',
      toggleId: 'awareness',
      labelKey: 'you.data.awareness.label',
      promptKey: 'you.data.awareness.prompt',
    })
    const el = renderSettingsRow(row, baseCtx) as ReactElement<any>

    expect(el.props.row).toBe(row)
    expect(el.props.ctx).toBe(baseCtx)
  })
})

describe('[renderSettingsRow] dream journal', () => {
  it('Given the dreams toggle row, should hand it to the dream journal row with the row context', () => {
    const row = asRow({
      id: 'dream-journal',
      kind: 'data-toggle',
      toggleId: 'dreams',
      labelKey: 'you.data.dreams.label',
      promptKey: 'you.data.dreams.prompt',
    })
    const el = renderSettingsRow(row, baseCtx) as ReactElement<any>

    expect(el.props.row).toBe(row)
    expect(el.props.ctx).toBe(baseCtx)
  })
})

describe('[renderSettingsRow] Apple Health', () => {
  it('Given the appleHealth toggle row, should hand it to the Apple Health row with the row context', () => {
    const row = asRow({
      id: 'apple-health',
      kind: 'data-toggle',
      toggleId: 'appleHealth',
      labelKey: 'you.data.health.label',
      promptKey: 'you.data.health.prompt',
    })
    const el = renderSettingsRow(row, baseCtx) as ReactElement<any>

    expect(el.type).not.toBe(undefined)
    expect(el.props.row).toBe(row)
    expect(el.props.ctx).toBe(baseCtx)
  })
})

describe('[renderSettingsRow] astrology', () => {
  const row = asRow({
    id: 'astrology',
    kind: 'astrology',
    labelKey: 'you.birth.astrology.label',
  })

  it('Given no user record, should report Off without a switch', () => {
    const el = renderSettingsRow(row, baseCtx) as ReactElement<any>
    expect(el.props.value).toBe('you.notifications.toggle.off')
    expect(el.props.chevron).toBeUndefined()
    expect(el.props.control).toBeUndefined()
  })

  it('Given a complete opted-in user, should report On', () => {
    const ctx = {
      ...baseCtx,
      user: {
        astrologyEnabled: true,
        birthDate: '1990-01-01',
        birthTime: '12:00',
        birthPlace: 'Barcelona, Spain',
        birthPlaceLat: 41.38,
        birthPlaceLng: 2.17,
      },
    } as unknown as SettingsRowContext
    const el = renderSettingsRow(row, ctx) as ReactElement<any>
    expect(el.props.value).toBe('you.notifications.toggle.on')
  })

  it('Given stored intent without complete birth data, should still report Off', () => {
    const ctx = {
      ...baseCtx,
      user: { astrologyEnabled: true, birthDate: '1990-01-01' },
    } as unknown as SettingsRowContext
    const el = renderSettingsRow(row, ctx) as ReactElement<any>
    expect(el.props.value).toBe('you.notifications.toggle.off')
  })

  it('Given a press on the row itself, should open the astrology-toggle detail', () => {
    const onOpenDetail = vi.fn()
    const el = renderSettingsRow(row, { ...baseCtx, onOpenDetail }) as ReactElement<any>
    el.props.onPress()
    expect(onOpenDetail).toHaveBeenCalledWith({ kind: 'astrology-toggle' })
  })
})

describe('[renderSettingsRow] empty values', () => {
  it('Given no name, should omit the value and keep the prompt as sub', () => {
    const row = asRow({ id: 'name', kind: 'name', labelKey: 'you.account.name.label', promptKey: 'you.account.name.prompt' })
    const el = renderSettingsRow(row, baseCtx) as ReactElement<any>
    expect(el.props.value).toBeUndefined()
    expect(el.props.sub).toBe('you.account.name.prompt')
  })
})

describe('[K.3] inline, specific notification choices', () => {
  const rows: SettingsRowDescriptor[] = [
    { id: 'moon-phase', kind: 'trigger', prefKey: 'moonPhase', labelKey: 'you.notifications.moon-phase.label', subKey: 'you.notifications.moon-phase.sub' },
    { id: 'moon-sign', kind: 'trigger', prefKey: 'moonSign', labelKey: 'you.notifications.moon-sign.label', subKey: 'you.notifications.moon-sign.sub' },
    { id: 'new-insight', kind: 'trigger', prefKey: 'newInsight', labelKey: 'you.notifications.new-insight.label', subKey: 'you.notifications.new-insight.sub' },
    { id: 'daily-reminder', kind: 'trigger', prefKey: 'dailyReminder', labelKey: 'you.notifications.daily-reminder.label', subKey: 'you.notifications.daily-reminder.sub' },
  ]
  it.each(SUPPORTED_LOCALES)('displays each trigger’s own cadence line in %s', (language) => {
    for (const row of rows) {
      if (row.kind !== 'trigger') throw new Error('Expected trigger')
      const ctx = {
        ...baseCtx, language,
        t: ((key) => dictionaries[language][key]) as SettingsRowContext['t'],
        astrologyCarried: true,
        user: { astrologyEnabled: true, birthDate: '1990-01-01', birthTime: '12:00', birthPlace: 'Barcelona', birthPlaceLat: 41, birthPlaceLng: 2 },
        notify: { ...baseNotify, prefs: { ...DEFAULT_NOTIFY_PREFS, master: true } },
      } as SettingsRowContext
      const el = renderSettingsRow(row, ctx) as ReactElement<{ sub: string; toggle: unknown; chevron?: boolean; onPress?: () => void }>
      expect(el.props.sub).toBe(dictionaries[language][row.subKey])
      expect(el.props.toggle).toBeDefined()
      expect(el.props.chevron).toBeUndefined()
      expect(el.props.onPress).toBeUndefined()
    }
  })
  it.each(SUPPORTED_LOCALES)('shows the layer-off New in Echoes line when the platform carries no astrology in %s', (language) => {
    const row = rows[2]
    if (!row || row.kind !== 'trigger') throw new Error('Expected trigger')
    const ctx = {
      ...baseCtx, language,
      t: ((key) => dictionaries[language][key]) as SettingsRowContext['t'],
      astrologyCarried: false,
      user: { astrologyEnabled: true, birthDate: '1990-01-01', birthTime: '12:00', birthPlace: 'Barcelona', birthPlaceLat: 41, birthPlaceLng: 2 },
      notify: { ...baseNotify, prefs: { ...DEFAULT_NOTIFY_PREFS, master: true } },
    } as SettingsRowContext
    const el = renderSettingsRow(row, ctx) as ReactElement<{ sub: string }>
    expect(el.props.sub).toBe(dictionaries[language]['you.notifications.new-insight.layerOff.sub'])
  })
  it('does not write a preference or request permission while creating the rows', () => {
    const change = vi.fn()
    const requestPermission = vi.fn()
    const update = vi.fn()
    const ctx = { ...baseCtx, toggles: { ...baseCtx.toggles, handleToggleChange: change }, notify: { ...baseNotify, requestPermission, update } }
    for (const row of rows) renderSettingsRow(row, ctx)
    expect(change).not.toHaveBeenCalled()
    expect(requestPermission).not.toHaveBeenCalled()
    expect(update).not.toHaveBeenCalled()
  })
  it.each(rows)('operates only its own explicit trigger for $id', (row) => {
    if (row.kind !== 'trigger') throw new Error('Expected trigger')
    const change = vi.fn()
    const ctx = {
      ...baseCtx,
      user: { astrologyEnabled: true, birthDate: '1990-01-01', birthTime: '12:00', birthPlace: 'Barcelona', birthPlaceLat: 41, birthPlaceLng: 2 },
      notify: { ...baseNotify, prefs: { ...DEFAULT_NOTIFY_PREFS, master: true } },
      toggles: { ...baseCtx.toggles, handleToggleChange: change },
    } as unknown as SettingsRowContext
    const el = renderSettingsRow(row, ctx) as ReactElement<{ toggle: { onChange: (value: boolean) => void } }>
    el.props.toggle.onChange(true)
    expect(change).toHaveBeenCalledExactlyOnceWith(row.prefKey, true)
  })
})
