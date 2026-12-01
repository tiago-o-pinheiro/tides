import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { localDayKeyOf } from '@tides/astro'
import { type SupportedLocale } from '@tides/translations'
import { type WidgetPayload } from '../../../modules/widget/payload.types'

const mocks = vi.hoisted(() => ({
  buildWidgetPayload: vi.fn(),
  readWidgetPayload: vi.fn(),
  writeWidgetPayload: vi.fn(),
  clearWidgetPayload: vi.fn(async () => {}),
  requestSkyWidgetUpdate: vi.fn(async () => {}),
  requestTodayWidgetUpdate: vi.fn(async () => {}),
  hasAnyWidgetInstance: vi.fn(async () => true),
  readSouthernHemisphere: vi.fn(async (): Promise<boolean | undefined> => undefined),
  deviceTimeZone: vi.fn(() => 'UTC'),
  active: true,
  language: 'en' as SupportedLocale,
  interactiveQueue: [] as Array<() => void>,
  captureException: vi.fn(),
  platformOS: 'android' as 'android' | 'ios',
}))

vi.mock('react-native', () => ({
  Platform: {
    get OS() {
      return mocks.platformOS
    },
  },
}))

vi.mock('../../../modules/widget', () => ({
  buildWidgetPayload: mocks.buildWidgetPayload,
  readWidgetPayload: mocks.readWidgetPayload,
  writeWidgetPayload: mocks.writeWidgetPayload,
  clearWidgetPayload: mocks.clearWidgetPayload,
  requestSkyWidgetUpdate: mocks.requestSkyWidgetUpdate,
  requestTodayWidgetUpdate: mocks.requestTodayWidgetUpdate,
  hasAnyWidgetInstance: mocks.hasAnyWidgetInstance,
  readSouthernHemisphere: mocks.readSouthernHemisphere,
}))

vi.mock('../../../modules/tides/hooks/daily-sky-note.lib', () => ({
  deviceTimeZone: mocks.deviceTimeZone,
}))

vi.mock('../../../common/components/ambient-motion/hooks/use-app-active', () => ({
  useAppActive: () => mocks.active,
}))

vi.mock('../../../modules/language/language-context', () => ({
  useLanguageContext: () => ({ language: mocks.language, setLanguage: vi.fn() }),
}))

vi.mock('../wait-for-app-interactive', () => ({
  waitForAppInteractive: () =>
    new Promise<void>((resolve) => {
      mocks.interactiveQueue.push(resolve)
    }),
}))

vi.mock('@sentry/react-native', () => ({
  captureException: mocks.captureException,
}))

const { useGuestWidgetSync } = await import('./use-guest-widget-sync')

const flushMicrotasks = async (turns = 6): Promise<void> => {
  for (let i = 0; i < turns; i += 1) {
    await Promise.resolve()
  }
}

const flushInteractive = async (): Promise<void> => {
  const queued = mocks.interactiveQueue.splice(0)
  queued.forEach((resolve) => resolve())
  await flushMicrotasks()
}

type HarnessProps = {
  enabled: boolean
}

const Harness = ({ enabled }: HarnessProps) => {
  useGuestWidgetSync(enabled)
  return null
}

describe('[useGuestWidgetSync]', () => {
  let renderer: TestRenderer.ReactTestRenderer | null
  let store: WidgetPayload | null

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.active = true
    mocks.language = 'en'
    mocks.interactiveQueue = []
    mocks.platformOS = 'android'
    store = null
    renderer = null

    mocks.hasAnyWidgetInstance.mockImplementation(async () => true)
    mocks.readWidgetPayload.mockImplementation(async () => store)
    mocks.writeWidgetPayload.mockImplementation(async (payload: WidgetPayload) => {
      store = payload
    })
    mocks.clearWidgetPayload.mockImplementation(async () => {
      store = null
    })
    mocks.buildWidgetPayload.mockImplementation(
      (args: { now: Date; timeZone: string; locale: SupportedLocale; today: WidgetPayload['today'] }) => ({
        version: 1,
        locale: args.locale,
        timeZone: args.timeZone,
        days: [
          {
            dayKey: localDayKeyOf(args.now, args.timeZone),
            skyNoteText: null,
            anticipationText: null,
            phaseName: null,
            moonSignName: null,
            illumination: null,
            waxing: null,
          },
        ],
        today: args.today,
      }),
    )
  })

  afterEach(() => {
    renderer?.unmount()
    renderer = null
  })

  const mount = async (props: HarnessProps): Promise<void> => {
    await act(async () => {
      renderer = TestRenderer.create(createElement(Harness, props))
      await flushMicrotasks()
    })
  }

  const update = async (props: HarnessProps): Promise<void> => {
    await act(async () => {
      renderer!.update(createElement(Harness, props))
      await flushMicrotasks()
    })
  }

  it('Given the app is unauthenticated, should write a payload with today null in the resolved locale', async () => {
    mocks.language = 'es'
    await mount({ enabled: true })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(1)
    expect(mocks.writeWidgetPayload).toHaveBeenLastCalledWith(
      expect.objectContaining({ locale: 'es', today: null }),
    )
    expect(mocks.buildWidgetPayload).toHaveBeenCalledWith(
      expect.objectContaining({ astrologyEnabled: false, today: null }),
    )
  })

  it('Given iOS, where v1.0 ships no widget target and no App Group, should not even ask whether a widget is placed — every write would land in a suite the app cannot open, so the multi-day astro build must never be paid for on foreground', async () => {
    mocks.platformOS = 'ios'

    await mount({ enabled: true })
    await act(async () => {
      await flushInteractive()
      await flushMicrotasks()
    })

    expect(mocks.hasAnyWidgetInstance).not.toHaveBeenCalled()
    expect(mocks.clearWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.readWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.buildWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.writeWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.requestSkyWidgetUpdate).not.toHaveBeenCalled()
    expect(mocks.requestTodayWidgetUpdate).not.toHaveBeenCalled()
  })

  it('Given the app foregrounds, should defer the build rather than running it synchronously on that render', async () => {
    await mount({ enabled: true })

    expect(mocks.buildWidgetPayload).not.toHaveBeenCalled()

    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.buildWidgetPayload).toHaveBeenCalledTimes(1)
  })

  it('Given no widget is placed on the home screen, should never read, build, or write — the existence check alone stops it', async () => {
    mocks.hasAnyWidgetInstance.mockImplementation(async () => false)

    await mount({ enabled: true })
    await act(async () => {
      await flushInteractive()
      await flushMicrotasks()
    })

    expect(mocks.readWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.buildWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.writeWidgetPayload).not.toHaveBeenCalled()
  })

  it('Given the guest sync is disabled because the authed app owns the widget, should never write', async () => {
    await mount({ enabled: false })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.readWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.writeWidgetPayload).not.toHaveBeenCalled()
  })

  it('Given onboarding finishes and the authed app takes over, should stop syncing on the next foreground', async () => {
    await mount({ enabled: true })
    await act(async () => {
      await flushInteractive()
    })
    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(1)

    await update({ enabled: false })
    mocks.active = false
    await update({ enabled: false })
    mocks.active = true
    await update({ enabled: false })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(1)
  })

  it('Given a sign-out transition (disabled to enabled), should clear before checking for a widget and before writing the fresh guest payload, and the final payload carries no mood', async () => {
    store = {
      version: 1,
      locale: 'en',
      timeZone: 'UTC',
      days: [
        {
          dayKey: localDayKeyOf(new Date(), 'UTC'),
          skyNoteText: null,
          anticipationText: null,
          phaseName: null,
          moonSignName: null,
          illumination: null,
          waxing: null,
        },
      ],
      today: { dayKey: localDayKeyOf(new Date(), 'UTC'), moodIdx: 3 },
    }

    await mount({ enabled: false })
    await update({ enabled: true })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.clearWidgetPayload).toHaveBeenCalledTimes(1)
    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(1)
    const [clearOrder] = mocks.clearWidgetPayload.mock.invocationCallOrder
    const [writeOrder] = mocks.writeWidgetPayload.mock.invocationCallOrder
    if (clearOrder === undefined || writeOrder === undefined) {
      throw new Error('expected both clearWidgetPayload and writeWidgetPayload to have recorded an invocation order')
    }
    expect(clearOrder).toBeLessThan(writeOrder)
    expect(store).not.toBeNull()
    expect(store?.today).toBeNull()
  })

  it('Given the app mounts already signed out (never authed), should not perform the defensive clear', async () => {
    await mount({ enabled: true })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.clearWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(1)
  })

  it('Given the app mounts already backgrounded, should never attempt a sync', async () => {
    mocks.active = false
    await mount({ enabled: true })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.readWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.buildWidgetPayload).not.toHaveBeenCalled()
  })

  it('Given the resolved language changes after first paint, should rewrite exactly once more, not loop', async () => {
    await mount({ enabled: true })
    await act(async () => {
      await flushInteractive()
    })
    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(1)
    expect(mocks.buildWidgetPayload).toHaveBeenLastCalledWith(
      expect.objectContaining({ locale: 'en' }),
    )

    mocks.language = 'es'
    await update({ enabled: true })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.buildWidgetPayload).toHaveBeenCalledTimes(2)
    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(2)
    expect(mocks.buildWidgetPayload).toHaveBeenLastCalledWith(
      expect.objectContaining({ locale: 'es' }),
    )

    await update({ enabled: true })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.buildWidgetPayload).toHaveBeenCalledTimes(2)
    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(2)
  })

  it('Given a later foreground with nothing changed since the last completed sync, should skip the write and the widget update entirely', async () => {
    await mount({ enabled: true })
    await act(async () => {
      await flushInteractive()
    })
    expect(mocks.buildWidgetPayload).toHaveBeenCalledTimes(1)
    expect(mocks.requestSkyWidgetUpdate).toHaveBeenCalledTimes(1)

    mocks.active = false
    await update({ enabled: true })
    mocks.active = true
    await update({ enabled: true })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.buildWidgetPayload).toHaveBeenCalledTimes(1)
    expect(mocks.requestSkyWidgetUpdate).toHaveBeenCalledTimes(1)
  })

  it('Given a signed-out sync completes, should redraw both widgets so a Today widget cannot keep showing a signed-in user’s word', async () => {
    await mount({ enabled: true })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.requestTodayWidgetUpdate).toHaveBeenCalledTimes(1)
  })

  it('Given buildWidgetPayload throws, should report to Sentry and leave the hook able to sync again afterward', async () => {
    mocks.buildWidgetPayload.mockImplementationOnce(() => {
      throw new Error('ephemeris exploded')
    })
    await mount({ enabled: true })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.captureException).toHaveBeenCalledTimes(1)
    expect(mocks.writeWidgetPayload).not.toHaveBeenCalled()

    mocks.active = false
    await update({ enabled: true })
    mocks.active = true
    await update({ enabled: true })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(1)
  })
})
