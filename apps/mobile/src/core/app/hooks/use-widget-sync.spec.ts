import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { localDayKeyOf } from '@tides/astro'
import { type Models } from '@tides/models'
import { type SupportedLocale } from '@tides/translations'
import { type WidgetPayload, type WidgetToday } from '../../../modules/widget/payload.types'

const mocks = vi.hoisted(() => ({
  buildWidgetPayload: vi.fn(),
  readWidgetPayload: vi.fn(),
  writeWidgetPayload: vi.fn(),
  requestSkyWidgetUpdate: vi.fn(async () => {}),
  requestTodayWidgetUpdate: vi.fn(async () => {}),
  hasAnyWidgetInstance: vi.fn(async () => true),
  moodIdxFromEntry: vi.fn((entry: { descriptor: string } | null) =>
    entry && entry.descriptor === 'held' ? 2 : null,
  ),
  moodSlotFromEntry: vi.fn((entry: { descriptor: string } | null) =>
    entry && entry.descriptor === 'held' ? 2 : null,
  ),
  readSouthernHemisphere: vi.fn(async (): Promise<boolean | undefined> => undefined),
  deviceTimeZone: vi.fn(() => 'UTC'),
  active: true,
  language: 'en' as SupportedLocale,
  interactiveQueue: [] as Array<() => void>,
  captureException: vi.fn(),
  platformOS: 'android' as 'android' | 'ios',
  astrologyEnabled: true,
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
  requestSkyWidgetUpdate: mocks.requestSkyWidgetUpdate,
  requestTodayWidgetUpdate: mocks.requestTodayWidgetUpdate,
  hasAnyWidgetInstance: mocks.hasAnyWidgetInstance,
  moodIdxFromEntry: mocks.moodIdxFromEntry,
  moodSlotFromEntry: mocks.moodSlotFromEntry,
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

vi.mock('../../services/auth', () => ({
  useAuth: () => ({
    user: {
      astrologyEnabled: mocks.astrologyEnabled,
      birthDate: '1990-01-01',
      birthTime: '12:00',
      birthPlace: 'Barcelona, Spain',
      birthPlaceLat: 41.38,
      birthPlaceLng: 2.17,
    },
  }),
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

const { useWidgetSync } = await import('./use-widget-sync')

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

const heldEntry = {
  descriptor: 'held',
  intensity: 4,
  capturedAt: new Date().toISOString(),
} as unknown as Models.MoodEntry

type HarnessProps = {
  todayEntry: Models.MoodEntry | null
  held: boolean
}

const Harness = ({ todayEntry, held }: HarnessProps) => {
  useWidgetSync({ todayEntry, held })
  return null
}

describe('[useWidgetSync]', () => {
  let renderer: TestRenderer.ReactTestRenderer | null
  let store: WidgetPayload | null

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.active = true
    mocks.language = 'en'
    mocks.interactiveQueue = []
    mocks.platformOS = 'android'
    mocks.astrologyEnabled = true
    store = null
    renderer = null

    mocks.hasAnyWidgetInstance.mockImplementation(async () => true)
    mocks.readWidgetPayload.mockImplementation(async () => store)
    mocks.writeWidgetPayload.mockImplementation(async (payload: WidgetPayload) => {
      store = payload
    })
    mocks.buildWidgetPayload.mockImplementation(
      (args: { now: Date; timeZone: string; locale: SupportedLocale; today: WidgetToday }) => ({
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

  it('Given the app foregrounds, should defer the build rather than running it synchronously on that render', async () => {
    await mount({ todayEntry: null, held: false })

    expect(mocks.buildWidgetPayload).not.toHaveBeenCalled()

    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.buildWidgetPayload).toHaveBeenCalledTimes(1)
  })

  it('Given no Tides widget of either kind is placed on the home screen, should never read, build, or write — the existence check alone stops it', async () => {
    mocks.hasAnyWidgetInstance.mockImplementation(async () => false)

    await mount({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
      await flushMicrotasks()
    })

    expect(mocks.readWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.buildWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.writeWidgetPayload).not.toHaveBeenCalled()
  })

  it('Given the app mounts already backgrounded, should never attempt a sync', async () => {
    mocks.active = false
    await mount({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.readWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.buildWidgetPayload).not.toHaveBeenCalled()
  })

  it('Given iOS, where v1.0 ships no widget target and no App Group, should not even ask whether a widget is placed — every write would land in a suite the app cannot open, so the multi-day astro build must never be paid for on foreground', async () => {
    mocks.platformOS = 'ios'

    await mount({ todayEntry: heldEntry, held: true })
    await act(async () => {
      await flushInteractive()
      await flushMicrotasks()
    })

    expect(mocks.hasAnyWidgetInstance).not.toHaveBeenCalled()
    expect(mocks.readWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.buildWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.writeWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.requestSkyWidgetUpdate).not.toHaveBeenCalled()
    expect(mocks.requestTodayWidgetUpdate).not.toHaveBeenCalled()
  })

  it('Given two foregrounds in quick succession while the first build is still in flight, should produce one build, not two', async () => {
    await mount({ todayEntry: null, held: false })

    mocks.active = false
    await act(async () => {
      renderer!.update(createElement(Harness, { todayEntry: null, held: false }))
    })
    mocks.active = true
    await act(async () => {
      renderer!.update(createElement(Harness, { todayEntry: null, held: false }))
    })

    await act(async () => {
      await flushInteractive()
      await flushMicrotasks()
    })

    expect(mocks.buildWidgetPayload).toHaveBeenCalledTimes(1)
    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(1)
  })

  it('Given todayEntry changes while the first build is still parked on the interactive gate, should reach writeWidgetPayload a second time carrying the new mood, rather than dropping the change the trailing re-run exists to catch', async () => {
    await mount({ todayEntry: null, held: false })

    await update({ todayEntry: heldEntry, held: true })

    await act(async () => {
      await flushInteractive()
      await flushInteractive()
      await flushInteractive()
    })

    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(2)
    expect(mocks.writeWidgetPayload).toHaveBeenLastCalledWith(
      expect.objectContaining({ today: expect.objectContaining({ moodIdx: 2 }) }),
    )
  })

  it('Given a rerun is requested while a build is in flight, should hand buildWidgetPayload a shouldContinue that goes false, and once buildWidgetPayload honors it by returning null, should skip the write and retry with a fresh build that does write', async () => {
    const capturedShouldContinue: Array<() => boolean> = []
    let resolveFirstBuild: ((value: WidgetPayload | null) => void) | undefined
    let buildCallCount = 0

    mocks.buildWidgetPayload.mockImplementation(
      (args: {
        now: Date
        timeZone: string
        locale: SupportedLocale
        today: WidgetToday
        shouldContinue?: () => boolean
      }) => {
        buildCallCount += 1
        if (buildCallCount === 1) {
          capturedShouldContinue.push(args.shouldContinue!)
          return new Promise<WidgetPayload | null>((resolve) => {
            resolveFirstBuild = resolve
          })
        }
        return {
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
        }
      },
    )

    await mount({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
      await flushMicrotasks()
    })

    expect(capturedShouldContinue[0]).toBeDefined()
    expect(capturedShouldContinue[0]!()).toBe(true)

    await update({ todayEntry: heldEntry, held: true })

    expect(capturedShouldContinue[0]!()).toBe(false)

    await act(async () => {
      resolveFirstBuild!(null)
      await flushMicrotasks()
    })
    await act(async () => {
      await flushInteractive()
      await flushInteractive()
    })

    expect(buildCallCount).toBe(2)
    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(1)
    expect(mocks.writeWidgetPayload).toHaveBeenLastCalledWith(
      expect.objectContaining({ today: expect.objectContaining({ moodIdx: 2 }) }),
    )
  })

  it('Given a later foreground with nothing changed since the last completed sync, should skip the write and the widget update entirely', async () => {
    await mount({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
    })
    expect(mocks.buildWidgetPayload).toHaveBeenCalledTimes(1)
    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(1)
    expect(mocks.requestSkyWidgetUpdate).toHaveBeenCalledTimes(1)

    mocks.active = false
    await update({ todayEntry: null, held: false })
    mocks.active = true
    await update({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.buildWidgetPayload).toHaveBeenCalledTimes(1)
    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(1)
    expect(mocks.requestSkyWidgetUpdate).toHaveBeenCalledTimes(1)
  })

  it('Given a completed sync, should redraw both widgets — a Today widget left un-updated is the whole reason the gate was widened', async () => {
    await mount({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.requestSkyWidgetUpdate).toHaveBeenCalledTimes(1)
    expect(mocks.requestTodayWidgetUpdate).toHaveBeenCalledTimes(1)
  })

  it('Given an entry committed for today, should carry its word slot and intensity into the build — without them the Today widget can draw the orb but never the word', async () => {
    await mount({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
    })

    await update({ todayEntry: heldEntry, held: true })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.buildWidgetPayload).toHaveBeenLastCalledWith(
      expect.objectContaining({
        today: expect.objectContaining({ moodIdx: 2, moodSlot: 2, intensity: 4 }),
      }),
    )
  })

  it('Given the language changes, should rebuild with the new locale reaching buildWidgetPayload', async () => {
    await mount({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
    })
    expect(mocks.buildWidgetPayload).toHaveBeenLastCalledWith(
      expect.objectContaining({ locale: 'en' }),
    )

    mocks.language = 'es'
    await update({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.buildWidgetPayload).toHaveBeenCalledTimes(2)
    expect(mocks.buildWidgetPayload).toHaveBeenLastCalledWith(
      expect.objectContaining({ locale: 'es' }),
    )
  })

  it('Given the astrology layer toggles off (and the settings toggle already cleared the stored payload), should rebuild with astrologyEnabled: false reaching buildWidgetPayload', async () => {
    await mount({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
    })
    expect(mocks.buildWidgetPayload).toHaveBeenLastCalledWith(
      expect.objectContaining({ astrologyEnabled: true }),
    )

    // resetAstrologyLayerData() nulls the stored widget payload on
    // toggle-off (apps/mobile/src/modules/tides/you-edits/reset-astrology-layer-data.ts)
    // before this hook ever re-runs — simulated here directly.
    store = null
    mocks.astrologyEnabled = false
    await update({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.buildWidgetPayload).toHaveBeenCalledTimes(2)
    expect(mocks.buildWidgetPayload).toHaveBeenLastCalledWith(
      expect.objectContaining({ astrologyEnabled: false }),
    )
  })

  it('Given an entry is committed for today, should carry its moodIdx into the build, and given it is cleared, the next build should carry today as null', async () => {
    await mount({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
    })
    expect(mocks.buildWidgetPayload).toHaveBeenLastCalledWith(
      expect.objectContaining({ today: null }),
    )

    await update({ todayEntry: heldEntry, held: true })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.buildWidgetPayload).toHaveBeenLastCalledWith(
      expect.objectContaining({ today: expect.objectContaining({ moodIdx: 2 }) }),
    )

    await update({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.buildWidgetPayload).toHaveBeenLastCalledWith(
      expect.objectContaining({ today: null }),
    )
  })

  it('Given buildWidgetPayload throws, should report to Sentry and leave the hook able to sync again afterward', async () => {
    mocks.buildWidgetPayload.mockImplementationOnce(() => {
      throw new Error('ephemeris exploded')
    })
    await mount({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.captureException).toHaveBeenCalledTimes(1)
    expect(mocks.writeWidgetPayload).not.toHaveBeenCalled()

    mocks.active = false
    await update({ todayEntry: null, held: false })
    mocks.active = true
    await update({ todayEntry: null, held: false })
    await act(async () => {
      await flushInteractive()
    })

    expect(mocks.writeWidgetPayload).toHaveBeenCalledTimes(1)
  })

  it('Given an entry held just before midnight, should null out today when the actual write executes after the day rolls over, rather than carrying the render-time held flag into the new dayKey', async () => {
    const RealDate = globalThis.Date
    class InjectedClockDate extends RealDate {
      static injectedIso = '2026-08-07T23:59:59.000Z'
      constructor(...args: unknown[]) {
        if (args.length === 0) {
          super(InjectedClockDate.injectedIso)
        } else {
          // @ts-expect-error forwarding varargs to the native Date constructor overloads
          super(...args)
        }
      }
    }

    vi.stubGlobal('Date', InjectedClockDate)
    try {
      await mount({ todayEntry: null, held: false })
      await act(async () => {
        await flushInteractive()
      })

      const heldBeforeMidnight = {
        descriptor: 'held',
        capturedAt: '2026-08-07T23:59:59.000Z',
      } as unknown as Models.MoodEntry

      await update({ todayEntry: heldBeforeMidnight, held: true })

      mocks.active = false
      await act(async () => {
        renderer!.update(createElement(Harness, { todayEntry: heldBeforeMidnight, held: true }))
      })
      mocks.active = true
      await act(async () => {
        renderer!.update(createElement(Harness, { todayEntry: heldBeforeMidnight, held: true }))
      })

      InjectedClockDate.injectedIso = '2026-08-08T00:00:01.000Z'

      await act(async () => {
        await flushInteractive()
        await flushInteractive()
        await flushInteractive()
      })

      expect(mocks.buildWidgetPayload).toHaveBeenLastCalledWith(
        expect.objectContaining({ today: null }),
      )
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
