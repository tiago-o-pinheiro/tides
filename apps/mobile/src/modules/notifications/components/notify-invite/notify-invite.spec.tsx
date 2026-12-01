import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { palettes } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  markChoice: vi.fn(async () => {}),
  visible: { current: true },
  markSeen: vi.fn(),
  updatePrefs: vi.fn(),
  requestPermission: vi.fn(),
  getPermissionState: vi.fn(),
  schedule: vi.fn(),
}))

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Pressable: primitive('Pressable'),
    StyleSheet: { create: <T,>(styles: T) => styles },
  }
})
vi.mock('react-native-reanimated', () => {
  const builder = { duration: () => builder, easing: () => builder }
  return {
    default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, (props as { children?: unknown }).children as never) },
    FadeIn: builder,
    FadeOut: builder,
    Easing: { bezier: () => (progress: number) => progress },
  }
})
vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))
vi.mock('expo-constants', () => ({
  default: { executionEnvironment: 'bare' },
  ExecutionEnvironment: { StoreClient: 'storeClient' },
}))
vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  Plate: (props: Record<string, unknown>) => createElement('Plate', props, (props as { children?: unknown }).children as never),
  Switch: (props: Record<string, unknown>) => createElement('Switch', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))
vi.mock('@tides/ui/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
  byScheme:
    <T,>(build: (colors: unknown, scheme: string) => T) =>
    (scheme: 'dark' | 'light') =>
      build(palettes[scheme], scheme),
}))
vi.mock('../../../language', () => ({
  useLanguage: () => ({ language: 'en' }),
  useTranslate: () => (key: string, vars?: Record<string, unknown>) => (vars ? `${key}|${JSON.stringify(vars)}` : key),
}))
vi.mock('../../../../core/services/prefs/notify-invite', () => ({
  markNotifyChoiceMade: mocks.markChoice,
}))
vi.mock('./hooks/use-notify-invite-visibility', () => ({
  useNotifyInviteVisibility: () => ({ visible: mocks.visible.current, markSeen: mocks.markSeen }),
}))
vi.mock('../../notify-prefs', () => ({
  DEFAULT_DAILY_REMINDER_HOUR: 20,
  updateNotifyPrefs: mocks.updatePrefs,
}))
vi.mock('../../index', () => ({
  getPermissionState: mocks.getPermissionState,
  requestPermissionIfNeeded: mocks.requestPermission,
  scheduleAllNotifications: mocks.schedule,
  updateNotifyPrefs: mocks.updatePrefs,
}))

import { NotifyInvite } from './notify-invite'

let renderer!: TestRenderer.ReactTestRenderer

const render = async () => {
  await act(async () => {
    renderer = TestRenderer.create(createElement(NotifyInvite, { userId: 'user-1' }))
  })
}

const byType = (type: string) => renderer.root.findAll((node) => String(node.type) === type)
const switchStates = () => byType('Switch').map((node) => node.props.on)
const press = async (type: string) => {
  const node = byType(type)[0]
  await act(async () => {
    await (node?.props.onPress as () => unknown)()
  })
}

type Prefs = Record<string, unknown>
const BASELINE: Prefs = { master: false, moonPhase: false, moonSign: false, newInsight: false, dailyReminder: false }

const appliedPrefs = (): Prefs => {
  const updater = mocks.updatePrefs.mock.calls[0]?.[0] as (prev: Prefs) => Prefs
  return updater(BASELINE)
}

describe('[NotifyInvite]', () => {
  beforeEach(() => {
    mocks.visible.current = true
    mocks.markSeen.mockClear()
    mocks.markChoice.mockClear()
    mocks.updatePrefs.mockReset().mockResolvedValue(undefined)
    mocks.requestPermission.mockReset()
    mocks.getPermissionState.mockReset().mockResolvedValue(null)
    mocks.schedule.mockReset().mockResolvedValue(undefined)
  })

  it('Given a visible invitation, should show three rows with published keys and own cadence lines, only the daily row on', async () => {
    await render()

    const texts = byType('Text').map((node) => node.props.children)
    expect(texts).toEqual(expect.arrayContaining([
      'onboarding.ritual.title',
      'onboarding.ritual.sub',
      'onboarding.ritual.row.daily',
      'onboarding.ritual.row.insight',
      'onboarding.ritual.row.phase',
      'onboarding.ritual.new-insight-cadence',
      'onboarding.ritual.moon-phase-cadence',
    ]))
    expect(texts.some((text) => String(text).startsWith('onboarding.ritual.daily-reminder-cadence'))).toBe(true)
    expect(switchStates()).toEqual([true, false, false])
  })

  it('Given a hidden invitation, should render nothing', async () => {
    mocks.visible.current = false
    await render()
    expect(renderer.toJSON()).toBeNull()
  })

  it('Given «Ahora no», should mark seen, write no prefs and ask no permission', async () => {
    await render()

    await press('QuietAction')

    expect(mocks.markSeen).toHaveBeenCalledTimes(1)
    expect(mocks.updatePrefs).not.toHaveBeenCalled()
    expect(mocks.markChoice).not.toHaveBeenCalled()
    expect(mocks.requestPermission).not.toHaveBeenCalled()
    expect(renderer.toJSON()).toBeNull()
  })

  it('Given Save and the OS granting, should write the chosen rows with master true and mark seen', async () => {
    mocks.requestPermission.mockResolvedValue('granted')
    await render()

    await press('Button')

    expect(appliedPrefs()).toMatchObject({ master: true, dailyReminder: true, newInsight: false, moonPhase: false })
    expect(mocks.markChoice).toHaveBeenCalledTimes(1)
    expect(mocks.markSeen).toHaveBeenCalledTimes(1)
  })

  it('Given Save and the OS denying for good, should write master false and never a true', async () => {
    mocks.requestPermission.mockResolvedValue('denied')
    mocks.getPermissionState.mockResolvedValue({ canAskAgain: false })
    await render()

    await press('Button')

    expect(mocks.updatePrefs).toHaveBeenCalledTimes(1)
    const written = appliedPrefs()
    expect(written.master).toBe(false)
    expect(written.dailyReminder).toBe(false)
    expect(mocks.markSeen).toHaveBeenCalledTimes(1)
  })
})
